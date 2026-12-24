import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";

let supabaseClient: SupabaseClient | null = null;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseStorageConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseClient;
}

export async function uploadToSupabaseStorage(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string | null> {
  const client = getSupabaseAdmin();
  if (!client) return null;

  const objectPath = `uploads/${fileName}`;
  const { error } = await client.storage.from(env.supabaseBucket).upload(objectPath, buffer, {
    contentType: mimeType,
    upsert: false,
  });

  if (error) {
    console.error("Supabase Storage upload error:", error.message);
    return null;
  }

  const { data } = client.storage.from(env.supabaseBucket).getPublicUrl(objectPath);
  return data.publicUrl;
}
