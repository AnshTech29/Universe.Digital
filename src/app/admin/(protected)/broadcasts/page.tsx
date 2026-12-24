"use client";

import React, { useEffect, useState } from "react";
import { Mail, MessageCircle, Paperclip, Send, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface Campaign {
  id: string;
  name: string;
  channel: "EMAIL" | "WHATSAPP";
  subject: string | null;
  message: string;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  targetSegment: string;
  status: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  sentAt: string | null;
  recipients: Array<{
    id: string;
    recipientName: string;
    recipientContact: string;
    deliveryStatus: string;
    providerMessageId: string | null;
  }>;
}

export default function AdminBroadcastsPage() {
  const { notify } = useStore();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [optedInCounts, setOptedInCounts] = useState({ email: 0, whatsapp: 0 });
  const [providerStatus, setProviderStatus] = useState({ emailLive: false, whatsappLive: false });

  const [name, setName] = useState("New Gaming Laptops Available");
  const [channel, setChannel] = useState<"EMAIL" | "WHATSAPP">("EMAIL");
  const [subject, setSubject] = useState("New Gaming Laptops Available at Universe.Digital");
  const [templateName, setTemplateName] = useState("");
  const [targetSegment, setTargetSegment] = useState("all_opted_in");
  const [message, setMessage] = useState(
    "Exciting news {{name}}! Our latest ASUS ROG & TUF gaming laptop collection has arrived at Bhayandar West. Explore powerful RTX 40-series performance and great offers. Call +91 97697 77115 for availability."
  );
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentType, setAttachmentType] = useState<"IMAGE" | "PDF" | null>(null);
  const [sending, setSending] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/broadcasts", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setCampaigns(data.campaigns ?? []);
      setOptedInCounts(data.optedInCounts ?? { email: 0, whatsapp: 0 });
      setProviderStatus(data.providerStatus ?? { emailLive: false, whatsappLive: false });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setAttachmentUrl(data.url);
      setAttachmentName(data.name);
      setAttachmentType(data.type);
      notify(`Attached ${data.name}`);
    } else {
      notify(data.error || "Attachment upload failed", "error");
    }
  };

  const handleCreateAndSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);

    const createRes = await fetch("/api/admin/broadcasts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        channel,
        subject,
        templateName,
        targetSegment,
        message,
        attachmentUrl,
        attachmentName,
        attachmentType,
      }),
    });
    const createData = await createRes.json();
    if (!createRes.ok) {
      setSending(false);
      notify(createData.error || "Failed to create campaign", "error");
      return;
    }

    const sendRes = await fetch(`/api/admin/broadcasts/${createData.campaign.id}/send`, {
      method: "POST",
    });
    const sendData = await sendRes.json();
    setSending(false);

    if (!sendRes.ok) {
      notify(sendData.error || "Failed to send campaign", "error");
      load();
      return;
    }

    notify(
      sendData.isSandbox
        ? `Campaign processed in Sandbox Mode (${sendData.campaign.sentCount} recipients logged)`
        : `Campaign sent via live provider (${sendData.campaign.sentCount} sent)`
    );
    load();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">WhatsApp & Email Broadcast Center</h1>
          <p className="text-xs text-zinc-400">
            Consent-verified campaigns · {optedInCounts.email} Email opted-in · {optedInCounts.whatsapp} WhatsApp opted-in
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span
            className={`rounded-full px-3 py-1 font-medium ${
              providerStatus.emailLive ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-300"
            }`}
          >
            Email: {providerStatus.emailLive ? "Resend Live" : "Sandbox Mode"}
          </span>
          <span
            className={`rounded-full px-3 py-1 font-medium ${
              providerStatus.whatsappLive ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-300"
            }`}
          >
            WhatsApp: {providerStatus.whatsappLive ? "Cloud API Live" : "Sandbox Mode"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Composer */}
        <form
          onSubmit={handleCreateAndSend}
          className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4"
        >
          <h2 className="font-bold text-lg">Create & Send Broadcast</h2>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setChannel("EMAIL")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold ${
                channel === "EMAIL"
                  ? "border-[#FF9933] bg-[#FF9933]/15 text-white"
                  : "border-zinc-800 text-zinc-400"
              }`}
            >
              <Mail className="h-4 w-4" /> Email Broadcast
            </button>
            <button
              type="button"
              onClick={() => setChannel("WHATSAPP")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold ${
                channel === "WHATSAPP"
                  ? "border-emerald-500 bg-emerald-500/15 text-white"
                  : "border-zinc-800 text-zinc-400"
              }`}
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Broadcast
            </button>
          </div>

          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Campaign Name"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm outline-none"
          />

          {channel === "EMAIL" ? (
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email Subject Line"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm outline-none"
            />
          ) : (
            <input
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Approved WhatsApp Template Name (optional in sandbox)"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm outline-none"
            />
          )}

          <select
            value={targetSegment}
            onChange={(e) => setTargetSegment(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="all_opted_in">All Opted-In Customers</option>
            <option value="gaming">Gaming Laptop Customers</option>
            <option value="business">Business Laptop Customers</option>
            <option value="creator">Creator Customers</option>
            <option value="student">Student Customers</option>
            <option value="previous_customers">Previous Buyers</option>
          </select>

          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs hover:border-[#FF9933]">
              <Paperclip className="h-3.5 w-3.5 text-[#FF9933]" />
              <span>{attachmentName || "Attach Image or PDF Catalog"}</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleAttachment} className="hidden" />
            </label>

            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Strict Opt-In Filter Enforced
            </span>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF9933] py-3 text-sm font-semibold text-white hover:bg-[#E67E00] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending Campaign..." : "Send Broadcast Campaign"}
          </button>
        </form>

        {/* Live Preview */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
          <h2 className="font-bold text-lg">Live Message Preview</h2>
          <div className="rounded-2xl border border-zinc-800 bg-[#090909] p-5 space-y-3 text-sm">
            {channel === "EMAIL" && (
              <div className="border-b border-zinc-800 pb-2 text-xs text-zinc-400">
                Subject: <strong className="text-white">{subject}</strong>
              </div>
            )}
            <p className="whitespace-pre-wrap text-zinc-200 leading-relaxed">
              {message.replace(/\{\{name\}\}/gi, "Aarav")}
            </p>
            {attachmentUrl && attachmentType === "IMAGE" && (
              <img src={attachmentUrl} alt="Attachment" className="max-h-44 rounded-xl object-cover" />
            )}
            {attachmentUrl && attachmentType === "PDF" && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-[#FFC15E]">
                PDF Attached: {attachmentName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Campaign History & Delivery Logs */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <h2 className="font-bold text-lg">Campaign Delivery Reports</h2>
        {campaigns.length === 0 ? (
          <p className="text-xs text-zinc-500">No campaigns sent yet.</p>
        ) : (
          <div className="space-y-4">
            {campaigns.map((c) => (
              <div key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="text-sm text-white">{c.name}</strong>
                    <span className="ml-2 rounded-full bg-zinc-800 px-2 py-0.5">{c.channel}</span>
                  </div>
                  <div className="space-x-2">
                    <span className="text-emerald-400 font-semibold">{c.sentCount} sent</span>
                    <span className="text-red-400">{c.failedCount} failed</span>
                    <span className="rounded-full bg-[#FF9933]/20 px-2.5 py-0.5 text-[#FFC15E]">{c.status}</span>
                  </div>
                </div>
                {c.recipients.length > 0 && (
                  <div className="pt-2 border-t border-zinc-800/80 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {c.recipients.map((r) => (
                      <div key={r.id} className="flex justify-between text-zinc-400">
                        <span>
                          {r.recipientName} ({r.recipientContact})
                        </span>
                        <span className="text-zinc-200">{r.deliveryStatus}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
