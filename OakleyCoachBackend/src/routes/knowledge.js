import { Router } from "express";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

export const knowledgeRouter = Router();

knowledgeRouter.get("/documents", (_request, response) => {
  response.json({
    documents: [],
    note: "Database-backed PDF storage is the next step after PostgreSQL and OpenAI keys are configured."
  });
});

knowledgeRouter.post("/upload", upload.single("file"), (request, response) => {
  if (!request.file) {
    return response.status(400).json({ error: "PDF file is required.", code: "FILE_REQUIRED" });
  }

  return response.status(202).json({
    message: "Upload accepted in starter mode.",
    document: {
      filename: request.file.originalname,
      sizeBytes: request.file.size,
      status: "pending_database_setup"
    }
  });
});
