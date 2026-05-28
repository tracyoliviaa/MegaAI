"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FileUp, Lock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type DocumentRecord = {
  id: string;
  filename: string;
  size_bytes: number;
  status: "processing" | "ready" | "error";
  chunk_count: number;
};

export function KnowledgeUpload({ isPro }: { isPro: boolean }) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [message, setMessage] = useState("");
  const [isUploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isPro) return;
    void loadDocuments();
  }, [isPro]);

  async function loadDocuments() {
    const response = await fetch("/api/knowledge/documents");
    if (response.ok) {
      const body = await response.json();
      setDocuments(body.documents);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setUploading(true);

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/knowledge/upload", {
      method: "POST",
      body: form
    });
    const body = await response.json().catch(() => null);
    setMessage(response.ok ? "Document uploaded." : body?.error ?? "Upload failed.");
    setUploading(false);
    event.currentTarget.reset();
    await loadDocuments();
  }

  async function onDelete(id: string) {
    await fetch(`/api/knowledge/documents/${id}`, { method: "DELETE" });
    await loadDocuments();
  }

  if (!isPro) {
    return (
      <section className="rounded-md border border-white/10 bg-slate-950/55 p-6">
        <Lock className="text-indigo-200" size={24} />
        <h2 className="mt-4 text-xl font-semibold">Pro knowledge base</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Upload PDFs, create embeddings, and let coaching responses use your own material.
        </p>
        <a href="/pricing" className="mt-5 inline-flex">
          <Button>View Pro plans</Button>
        </a>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <form className="rounded-md border border-white/10 bg-slate-950/55 p-5" onSubmit={onSubmit}>
        <label className="block text-sm font-medium text-slate-200" htmlFor="file">
          PDF document
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            id="file"
            name="file"
            type="file"
            accept="application/pdf"
            required
            className="block w-full max-w-md rounded-md border border-white/10 bg-slate-950/70 p-2 text-sm text-slate-300"
          />
          <Button disabled={isUploading}>
            <FileUp size={17} />
            {isUploading ? "Uploading..." : "Upload"}
          </Button>
        </div>
        {message ? <p className="mt-3 text-sm text-slate-300">{message}</p> : null}
      </form>

      <div className="rounded-md border border-white/10 bg-slate-950/55">
        {documents.length === 0 ? (
          <p className="p-5 text-sm text-slate-400">No documents uploaded yet.</p>
        ) : (
          documents.map((document) => (
            <div
              key={document.id}
              className="flex items-center justify-between gap-4 border-b border-white/10 p-4 last:border-b-0"
            >
              <div>
                <p className="font-medium">{document.filename}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {document.status} | {document.chunk_count} chunks
                </p>
              </div>
              <button
                className="rounded-md p-2 text-slate-400 transition hover:bg-white/8 hover:text-white"
                onClick={() => void onDelete(document.id)}
                title="Delete document"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
