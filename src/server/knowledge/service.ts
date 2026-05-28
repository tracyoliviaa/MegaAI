import "server-only";
import OpenAI from "openai";
import { PDFParse } from "pdf-parse";
import { ApiError } from "@/server/api/errors";
import { env } from "@/server/config/env";
import { one, query } from "@/server/db/pool";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const CHUNK_WORDS = 400;
const OVERLAP_WORDS = 50;

export type DocumentRecord = {
  id: string;
  filename: string;
  size_bytes: number;
  status: "processing" | "ready" | "error";
  chunk_count: number;
  created_at: Date;
};

export async function listDocuments(userId: string) {
  return query<DocumentRecord>(
    `select id, filename, size_bytes, status, chunk_count, created_at
       from documents
      where user_id = $1
      order by created_at desc`,
    [userId]
  );
}

export async function deleteDocument(userId: string, documentId: string) {
  await query("delete from documents where id = $1 and user_id = $2", [documentId, userId]);
}

export async function getDocumentStatus(userId: string, documentId: string) {
  const document = await one<DocumentRecord>(
    `select id, filename, size_bytes, status, chunk_count, created_at
       from documents
      where id = $1 and user_id = $2`,
    [documentId, userId]
  );

  if (!document) {
    throw new ApiError("Document not found.", 404, "DOCUMENT_NOT_FOUND");
  }

  return document;
}

export async function ingestPdf(userId: string, file: File) {
  if (file.type !== "application/pdf") {
    throw new ApiError("Only PDF files are supported.", 415, "UNSUPPORTED_FILE_TYPE");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new ApiError("PDF must be 20 MB or smaller.", 413, "FILE_TOO_LARGE");
  }

  const document = await one<DocumentRecord>(
    `insert into documents (user_id, filename, size_bytes, status)
     values ($1, $2, $3, 'processing')
     returning id, filename, size_bytes, status, chunk_count, created_at`,
    [userId, file.name, file.size]
  );

  if (!document) {
    throw new ApiError("Could not create document record.", 500, "DOCUMENT_CREATE_FAILED");
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    await parser.destroy();
    const chunks = chunkText(parsed.text);

    if (openai && chunks.length > 0) {
      for (const [index, chunk] of chunks.entries()) {
        const embedding = await embedText(chunk);
        await query(
          `insert into document_chunks (document_id, user_id, content, embedding, chunk_index)
           values ($1, $2, $3, $4::vector, $5)`,
          [document.id, userId, chunk, vectorLiteral(embedding), index]
        );
      }
    }

    await query("update documents set status = 'ready', chunk_count = $1 where id = $2", [
      chunks.length,
      document.id
    ]);

    return getDocumentStatus(userId, document.id);
  } catch (error) {
    console.error(error);
    await query("update documents set status = 'error' where id = $1", [document.id]);
    throw new ApiError("PDF processing failed.", 500, "PDF_PROCESSING_FAILED");
  }
}

export async function searchKnowledgeContext(userId: string, queryText: string) {
  if (!openai || queryText.trim().length < 3) {
    return "";
  }

  const embedding = await embedText(queryText);
  const chunks = await query<{ content: string; similarity: number }>(
    `select content, 1 - (embedding <=> $2::vector) as similarity
       from document_chunks
      where user_id = $1
      order by embedding <=> $2::vector
      limit 4`,
    [userId, vectorLiteral(embedding)]
  );

  return chunks.map((chunk, index) => `[${index + 1}] ${chunk.content}`).join("\n\n");
}

function chunkText(text: string) {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const chunks: string[] = [];

  for (let start = 0; start < words.length; start += CHUNK_WORDS - OVERLAP_WORDS) {
    const chunk = words.slice(start, start + CHUNK_WORDS).join(" ");
    if (chunk.length > 80) {
      chunks.push(chunk);
    }
  }

  return chunks;
}

async function embedText(input: string) {
  if (!openai) {
    throw new ApiError("OpenAI is not configured.", 503, "OPENAI_NOT_CONFIGURED");
  }

  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input
  });

  return response.data[0].embedding;
}

function vectorLiteral(values: number[]) {
  return `[${values.join(",")}]`;
}
