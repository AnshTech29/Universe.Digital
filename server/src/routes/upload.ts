import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { isSupabaseStorageConfigured, uploadToSupabaseStorage } from "../lib/supabase.js";

const router = Router();

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_BYTES },
});

router.post("/", upload.single("file"), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    if (!ALLOWED_TYPES.has(file.mimetype)) {
      res.status(400).json({ error: "Only JPG, PNG, WEBP, GIF, and PDF files are allowed." });
      return;
    }

    const ext = path.extname(file.originalname) || (file.mimetype === "application/pdf" ? ".pdf" : ".jpg");
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;
    const fileType = file.mimetype === "application/pdf" ? "PDF" : "IMAGE";

    // 1. Prefer Supabase Storage bucket when configured
    if (isSupabaseStorageConfigured()) {
      const publicUrl = await uploadToSupabaseStorage(file.buffer, safeName, file.mimetype);
      if (publicUrl) {
        res.json({
          url: publicUrl,
          name: file.originalname,
          type: fileType,
          size: file.size,
          storage: "supabase",
        });
        return;
      }
    }

    // 2. Local server/uploads fallback for local dev or VPS
    const uploadDir = path.resolve(process.cwd(), "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, safeName), file.buffer);

    res.json({
      url: `/uploads/${safeName}`,
      name: file.originalname,
      type: fileType,
      size: file.size,
      storage: "local",
    });
  } catch (err) {
    next(err);
  }
});

export default router;
