"use client";

import { useRef, useState } from "react";
import { Calendar, FileText, Folder, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input, Modal } from "@/components/ui/primitives";
import { formatBytes } from "@/lib/utils";
import type { DocumentItem } from "@/lib/types";

export default function DocumentsPage() {
  const { state, addDocument, deleteDocument, notify } = useLifeOS();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("All");
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const folders = ["All", ...Array.from(new Set(state.documents.map((d) => d.folder)))];

  const filtered = state.documents.filter((d) => {
    const matchFolder = folder === "All" || d.folder === folder;
    const q = query.toLowerCase();
    const matchQuery =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.tags.some((t) => t.toLowerCase().includes(q));
    return matchFolder && matchQuery;
  });

  const handleUpload = (file: File) => {
    if (file.size > 15 * 1024 * 1024) {
      notify("File exceeds 15 MB limit.");
      return;
    }
    addDocument({
      title: file.name.replace(/\.[^/.]+$/, ""),
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      folder: folder === "All" ? "General" : folder,
      tags: ["uploaded"],
      summary:
        "File metadata indexed locally. Connect backend storage and AI API key for automatic OCR and summarization.",
      uploadedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Documents</h2>
          <p className="text-xs text-muted-foreground">Secure storage for PDFs, receipts, IDs, and contracts with AI summaries.</p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
          <Button size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="h-3.5 w-3.5" /> Upload document
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                folder === f ? "border-accent bg-accent/10 text-accent" : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <Folder className="h-3.5 w-3.5" /> {f}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search title or tag…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {/* Document Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((doc) => (
          <Card key={doc.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                  <FileText className="h-4 w-4" />
                </div>
                <button
                  onClick={() => deleteDocument(doc.id)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-danger"
                  aria-label={`Delete ${doc.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <h3 className="mt-3 text-sm font-semibold">{doc.title}</h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {doc.folder} · {formatBytes(doc.sizeBytes)} · Uploaded {doc.uploadedAt}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {doc.tags.map((tag) => (
                  <Badge key={tag}>#{tag}</Badge>
                ))}
              </div>
              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {doc.summary}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              {doc.expiryDate ? (
                <span className="flex items-center gap-1 text-[11px] text-warning tabular-nums">
                  <Calendar className="h-3 w-3" /> Exp: {doc.expiryDate}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">No expiry</span>
              )}
              <Button size="sm" variant="outline" onClick={() => setPreviewDoc(doc)}>
                Preview
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || "Document Preview"}
        description={previewDoc ? `${previewDoc.filename} · ${formatBytes(previewDoc.sizeBytes)}` : undefined}
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="rounded-xl border border-accent/25 bg-accent/[0.04] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                <Sparkles className="h-3.5 w-3.5" /> AI Summary
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground">{previewDoc.summary}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border p-3">
                <p className="text-muted-foreground">Folder</p>
                <p className="mt-0.5 font-medium">{previewDoc.folder}</p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <p className="text-muted-foreground">MIME Type</p>
                <p className="mt-0.5 font-medium">{previewDoc.mimeType}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setPreviewDoc(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
