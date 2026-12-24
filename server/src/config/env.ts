import dotenv from "dotenv";

dotenv.config();

function validatePostgresUrl(url: string | undefined): { valid: boolean; isPlaceholder: boolean; reason?: string } {
  if (!url || !url.trim()) {
    return { valid: false, isPlaceholder: false, reason: "DATABASE_URL is not set." };
  }
  const trimmed = url.trim();
  if (!trimmed.startsWith("postgresql://") && !trimmed.startsWith("postgres://")) {
    return {
      valid: false,
      isPlaceholder: false,
      reason: `DATABASE_URL must start with postgresql:// or postgres:// (received protocol "${trimmed.split(":")[0]}"). SQLite file: URLs are not supported with Supabase PostgreSQL.`,
    };
  }
  if (trimmed.includes("PROJECT_REF") || trimmed.includes("YOUR_DB_PASSWORD")) {
    return {
      valid: false,
      isPlaceholder: true,
      reason: "DATABASE_URL still contains Supabase placeholder credentials (PROJECT_REF / YOUR_DB_PASSWORD).",
    };
  }
  return { valid: true, isPlaceholder: false };
}

const dbCheck = validatePostgresUrl(process.env.DATABASE_URL);

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL || "",
  dbStatus: dbCheck,
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  supabaseBucket: process.env.SUPABASE_STORAGE_BUCKET || "universe-uploads",
  sessionSecret: process.env.SESSION_SECRET || "",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  whatsappApiVersion: process.env.WHATSAPP_API_VERSION || "v21.0",
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
  resendApiKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.EMAIL_FROM || "Universe.Digital <noreply@universe-digital.in>",
};

export function assertDatabaseReady() {
  if (!env.dbStatus.valid) {
    throw new Error(
      `Supabase PostgreSQL is not configured: ${env.dbStatus.reason} Update server/.env with your Supabase Connection String.`
    );
  }
}
