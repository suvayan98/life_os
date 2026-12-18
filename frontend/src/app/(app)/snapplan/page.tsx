"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, KeyRound, RefreshCw, ScanLine, Upload, X } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import {
  extractEventFromImage,
  getSavedGeminiKey,
  saveGeminiKey,
} from "@/lib/gemini-client";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

export default function SnapPlanPage() {
  const { state, addEvent, notify } = useLifeOS();
  const fileRef = useRef<HTMLInputElement>(null);

  const [lastFile, setLastFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState(false);
  const [extractionSource, setExtractionSource] = useState<"backend" | "gemini-direct" | "none">("none");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Optional browser-local Gemini API key for static Cloudflare hosting
  const [keyInput, setKeyInput] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);

  // Editable form fields — missing fields remain intentionally blank (never fabricated)
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"Work" | "Personal" | "Health" | "Travel" | "Finance">("Work");
  const [confidence, setConfidence] = useState<number>(0);

  useEffect(() => {
    const existing = getSavedGeminiKey();
    setHasKey(Boolean(existing));
    setKeyInput(existing);
  }, []);

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      notify("Please upload a PNG, JPEG, or WebP screenshot.");
      return;
    }

    setLastFile(file);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setExtracting(true);
    setExtracted(false);
    setErrorMsg(null);

    const { result, source, error } = await extractEventFromImage(file);
    setExtractionSource(source);

    if (result) {
      setTitle(result.title || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "));
      setDate(result.date || "");
      setStartTime(result.start_time || "");
      setEndTime(result.end_time || "");
      setLocation(result.location || "");
      setDescription(result.description || "");
      setConfidence(result.confidence || 0);
      notify(
        source === "backend"
          ? "Event extracted via LifeOS backend (Gemini Vision)."
          : "Event extracted via Gemini Vision."
      );
    } else {
      setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "));
      setDate("");
      setStartTime("");
      setEndTime("");
      setLocation("");
      setDescription(
        error ||
          "No live OCR connection found. Add your Gemini API key above (saved only in this browser) or start the FastAPI backend to extract dates, titles, and locations automatically."
      );
      setConfidence(0);
      if (error) setErrorMsg(error);
      if (source === "none") setShowKeyBox(true);
    }

    setExtracting(false);
    setExtracted(true);
  };

  const handleSaveKey = () => {
    saveGeminiKey(keyInput);
    const saved = Boolean(keyInput.trim());
    setHasKey(saved);
    setShowKeyBox(false);
    notify(saved ? "Gemini key saved locally in this browser." : "Gemini key cleared.");
    if (saved && lastFile) {
      void processFile(lastFile);
    }
  };

  const missingFields = [
    !date && "date",
    !startTime && "start time",
    !endTime && "end time",
    !location && "location",
  ].filter(Boolean) as string[];

  const conflict = date && startTime
    ? state.events.find((e) => e.date === date && e.startTime === startTime)
    : undefined;

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !startTime || !endTime) {
      notify("Please fill in title, date, start time, and end time before approving.");
      return;
    }
    addEvent({
      title: title.trim(),
      date,
      startTime,
      endTime,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      category,
      source: "snapplan",
      confidence,
    });
    setPreviewUrl(null);
    setExtracted(false);
    setFileName(null);
    setLastFile(null);
  };

  const handleReject = () => {
    setPreviewUrl(null);
    setExtracted(false);
    setFileName(null);
    setLastFile(null);
    setErrorMsg(null);
    notify("Draft event discarded.");
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">SnapPlan — Screenshot to Calendar</h2>
          <p className="text-xs text-muted-foreground">
            Upload event posters, tickets, or schedules. LifeOS reads visible dates &amp; venues via Gemini Vision and never invents missing times.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowKeyBox((v) => !v)}
          className="shrink-0"
        >
          <KeyRound className="h-3.5 w-3.5" />
          {hasKey ? "Gemini Key: Connected" : "Connect Gemini Key"}
        </Button>
      </div>

      {showKeyBox && (
        <Card className="border-border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">
                Browser-local Gemini API Key (optional)
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Stored only in this browser&apos;s <code className="text-foreground">localStorage</code> — never uploaded to GitHub or shared with anyone else.
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <Input
                type="password"
                placeholder="Paste GEMINI_API_KEY…"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="sm:w-64"
              />
              <Button size="sm" onClick={handleSaveKey}>
                Save
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload & Preview */}
        <Card className="flex flex-col justify-between">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
              }}
            />
            {!previewUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) void processFile(file);
                }}
                onClick={() => fileRef.current?.click()}
                className="flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 p-8 text-center transition-colors hover:border-accent"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-foreground">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-semibold">Drop a screenshot or click to upload</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Supports PNG, JPG, WebP — tickets, invitations, flights, posters
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-border bg-background">
                  <img
                    src={previewUrl}
                    alt={fileName || "Uploaded screenshot"}
                    className="max-h-[320px] w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-medium">{fileName}</span>
                  <div className="flex items-center gap-1.5">
                    {lastFile && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void processFile(lastFile)}
                        disabled={extracting}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Re-scan
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
                      Replace image
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {extracting && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3 text-xs text-foreground">
              <ScanLine className="h-4 w-4 animate-pulse" />
              Reading image with Gemini Vision &amp; checking conflicts…
            </div>
          )}
        </Card>

        {/* Extracted Structured Event Form */}
        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold">Structured Event Preview</h3>
              {extracted && extractionSource !== "none" && (
                <Badge variant="neutral">
                  {extractionSource === "backend" ? "Backend AI" : "Gemini Vision"}
                </Badge>
              )}
            </div>
            {extracted && (
              <Badge variant={confidence >= 0.8 ? "success" : "warning"}>
                {Math.round(confidence * 100)}% confidence
              </Badge>
            )}
          </div>

          {!extracted ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center text-xs text-muted-foreground">
              <ScanLine className="mb-2 h-6 w-6 opacity-40" />
              Upload an image on the left to review extracted event details here.
            </div>
          ) : (
            <form onSubmit={handleApprove} className="space-y-3">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {missingFields.length > 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Missing or uncertain fields: <strong>{missingFields.join(", ")}</strong>. LifeOS never invents dates or times — please confirm below.
                  </span>
                </div>
              )}

              {conflict && (
                <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Schedule conflict detected with <strong>{conflict.title}</strong> ({conflict.startTime}).
                  </span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium">Event title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium">Date *</label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Start *</label>
                  <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">End *</label>
                  <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium">Location</label>
                  <Input placeholder="Optional" value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Category</label>
                  <Select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Health">Health</option>
                    <option value="Travel">Travel</option>
                    <option value="Finance">Finance</option>
                  </Select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Notes</label>
                <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" className="flex-1">
                  <Check className="h-4 w-4" /> Approve &amp; add to Calendar
                </Button>
                <Button type="button" variant="outline" onClick={handleReject}>
                  <X className="h-4 w-4" /> Reject
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
