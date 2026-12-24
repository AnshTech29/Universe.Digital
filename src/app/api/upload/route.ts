import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Only JPG, PNG, WEBP, GIF, and PDF files are allowed." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "File size must be under 10MB." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. If Vercel Blob token is configured, upload directly to Vercel Blob
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const ext = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".jpg");
      const safeName = `uploads/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;
      const blobRes = await fetch(`https://blob.vercel-storage.com/${safeName}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          "content-type": file.type,
        },
        body: buffer,
      });
      if (blobRes.ok) {
        const blobData = (await blobRes.json()) as { url: string };
        return NextResponse.json({
          url: blobData.url,
          name: file.name,
          type: file.type === "application/pdf" ? "PDF" : "IMAGE",
          size: file.size,
        });
      }
    }

    // 2. Local filesystem write (works in local dev/self-hosted Node; falls back to data URL on read-only serverless like Vercel)
    try {
      const ext = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".jpg");
      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, safeName), buffer);

      return NextResponse.json({
        url: `/uploads/${safeName}`,
        name: file.name,
        type: file.type === "application/pdf" ? "PDF" : "IMAGE",
        size: file.size,
      });
    } catch {
      if (file.size <= 2 * 1024 * 1024) {
        const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
        return NextResponse.json({
          url: dataUrl,
          name: file.name,
          type: file.type === "application/pdf" ? "PDF" : "IMAGE",
          size: file.size,
        });
      }
      return NextResponse.json(
        { error: "Serverless storage requires BLOB_READ_WRITE_TOKEN for files over 2MB." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "File upload failed" }, { status: 500 });
  }
}
