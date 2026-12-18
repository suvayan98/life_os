"use client";

import { useState } from "react";
import { Link2, Pin, Plus, Search, Trash2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

export default function NotesPage() {
  const { state, addNote, updateNote, deleteNote } = useLifeOS();
  const [selectedId, setSelectedId] = useState<string>(state.notes[0]?.id || "");
  const [query, setQuery] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  const filtered = state.notes.filter((n) => {
    const q = query.toLowerCase();
    return !q || n.title.toLowerCase().includes(q) || n.contentMd.toLowerCase().includes(q);
  });

  const activeNote = state.notes.find((n) => n.id === selectedId) || filtered[0];

  const handleNewNote = () => {
    const created = addNote({
      title: "Untitled Note",
      contentMd: "# Untitled Note\n\nStart writing in Markdown…",
      folder: "Inbox",
      tags: [],
      linkedNoteIds: [],
      isPinned: false,
    });
    setSelectedId(created.id);
    setPreviewMode(false);
  };

  return (
    <div className="grid min-h-[600px] gap-4 lg:grid-cols-[290px_1fr] animate-fade-in-up">
      {/* Left Note List */}
      <div className="surface-card flex flex-col p-3">
        <div className="mb-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              className="pl-8 text-xs"
              placeholder="Search notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button size="icon" onClick={handleNewNote} aria-label="New note">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto">
          {filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              className={`w-full rounded-lg border p-3 text-left transition-colors ${
                activeNote?.id === n.id
                  ? "border-accent bg-accent/[0.06]"
                  : "border-transparent hover:bg-muted/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-foreground">{n.title}</p>
                {n.isPinned && <Pin className="h-3 w-3 shrink-0 text-accent" />}
              </div>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {n.folder} · {n.updatedAt}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Right Markdown Editor */}
      <div className="surface-card flex flex-col p-5">
        {activeNote ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <input
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                className="flex-1 bg-transparent text-lg font-semibold text-foreground focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateNote(activeNote.id, { isPinned: !activeNote.isPinned })}
                >
                  <Pin className={`h-3.5 w-3.5 ${activeNote.isPinned ? "text-accent" : ""}`} />
                </Button>
                <Button
                  size="sm"
                  variant={previewMode ? "primary" : "outline"}
                  onClick={() => setPreviewMode((v) => !v)}
                >
                  {previewMode ? "Edit" : "Preview"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    deleteNote(activeNote.id);
                    setSelectedId("");
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 text-danger" />
                </Button>
              </div>
            </div>

            {previewMode ? (
              <div className="flex-1 space-y-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {activeNote.contentMd.split("\n").map((line, i) => {
                  if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-semibold">{line.slice(2)}</h1>;
                  if (line.startsWith("## ")) return <h2 key={i} className="mt-3 text-base font-semibold">{line.slice(3)}</h2>;
                  if (line.startsWith("- ")) return <p key={i} className="pl-3 text-muted-foreground">• {line.slice(2)}</p>;
                  return <p key={i} className="text-muted-foreground">{line}</p>;
                })}
              </div>
            ) : (
              <Textarea
                className="min-h-[380px] flex-1 resize-none border-0 bg-transparent p-0 font-mono text-xs leading-relaxed focus:ring-0"
                value={activeNote.contentMd}
                onChange={(e) => updateNote(activeNote.id, { contentMd: e.target.value })}
              />
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {activeNote.tags.map((t) => (
                  <Badge key={t}>#{t}</Badge>
                ))}
              </div>
              {activeNote.linkedNoteIds.length > 0 && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Linked:</span>
                  {activeNote.linkedNoteIds.map((id) => {
                    const target = state.notes.find((n) => n.id === id);
                    return target ? (
                      <button
                        key={id}
                        onClick={() => setSelectedId(id)}
                        className="font-medium text-accent hover:underline"
                      >
                        {target.title}
                      </button>
                    ) : null;
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-xs text-muted-foreground">
            Select or create a note to start writing.
          </div>
        )}
      </div>
    </div>
  );
}
