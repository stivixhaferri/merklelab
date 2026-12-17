"use client";

import { Copy, Download, FileText, Link2, Moon, ScanSearch, Sun, Trash2, Upload, Vote } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useState } from "react";
import { toast } from "sonner";

import type { CaseRow } from "@/lib/cases";
import { presets, type Preset } from "@/lib/presets";
import { cn } from "@/lib/utils";

import { Btn, SectionLabel } from "./ui";

const presetIcons: Record<string, React.ReactNode> = {
  blockchain: <Link2 />,
  vote: <Vote />,
  tampered: <ScanSearch />,
};

type Props = {
  activeId: string;
  saved: CaseRow[];
  onPreset: (preset: Preset) => void;
  onOpen: (row: CaseRow) => void;
  onDuplicate: (row: CaseRow) => void;
  onExport: (row: CaseRow) => void;
  onDelete: (row: CaseRow) => void;
  onImport: (text: string) => void;
};

function formatDate(ms: number) {
  return new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function Sidebar({ activeId, saved, onPreset, onOpen, onDuplicate, onExport, onDelete, onImport }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { resolvedTheme, setTheme } = useTheme();

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 512 * 1024) return toast.error("That file is too large to be a case file");
    try {
      onImport(await file.text());
    } catch {
      toast.error("Could not read that file");
    }
  }

  const row = (active: boolean) =>
    cn(
      "group flex h-8 w-full items-center gap-2 rounded-md px-2 text-left transition-colors [&>svg]:size-4 [&>svg]:shrink-0",
      active ? "bg-accent text-white [&>svg]:text-white" : "hover:bg-foreground/[0.05] [&>svg]:text-accent",
    );

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r bg-sidebar">
      <div className="flex h-12 items-center gap-2 border-b px-4">
        <div className="grid size-6 place-items-center rounded-md bg-accent text-[11px] font-bold text-white">M</div>
        <div className="leading-tight">
          <div className="text-[13px] font-semibold">MerkleLab</div>
          <div className="text-[10.5px] text-muted-foreground">Tamper Detective</div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        <SectionLabel>Scenarios</SectionLabel>
        {presets.map((preset) => {
          const active = activeId === `preset:${preset.id}`;
          return (
            <button key={preset.id} type="button" onClick={() => onPreset(preset)} className={cn(row(active), "h-10")}>
              {presetIcons[preset.id]}
              <div className="min-w-0 leading-tight">
                <div className="truncate font-medium">{preset.name}</div>
                <div className={cn("truncate text-[11px]", active ? "text-white/75" : "text-muted-foreground")}>
                  {preset.description}
                </div>
              </div>
            </button>
          );
        })}

        <div className="flex items-center justify-between pr-1">
          <SectionLabel>Case Files</SectionLabel>
          <Btn variant="ghost" icon title="Import case (.json)" className="mt-3" onClick={() => fileInput.current?.click()}>
            <Upload />
          </Btn>
        </div>

        {saved.length === 0 && (
          <p className="px-2 py-1 text-[12px] leading-relaxed text-muted-foreground">
            No saved cases yet. Edit a scenario and press Save.
          </p>
        )}

        {saved.map((item) => {
          const active = activeId === `case:${item.id}`;
          const confirming = confirmId === item.id;
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onOpen(item)}
              onKeyDown={(e) => e.key === "Enter" && onOpen(item)}
              onMouseLeave={() => confirming && setConfirmId(null)}
              className={cn(row(active), "h-10")}
            >
              <FileText />
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate font-medium">{item.name}</div>
                <div className={cn("truncate text-[11px]", active ? "text-white/75" : "text-muted-foreground")}>
                  {item.items.length} items · {formatDate(item.updatedAt)}
                </div>
              </div>
              <div
                className={cn("hidden items-center group-hover:flex", confirming && "flex")}
                onClick={(e) => e.stopPropagation()}
              >
                {confirming ? (
                  <button
                    type="button"
                    className="rounded bg-danger px-1.5 py-0.5 text-[11px] font-medium text-white"
                    onClick={() => {
                      setConfirmId(null);
                      onDelete(item);
                    }}
                  >
                    Delete
                  </button>
                ) : (
                  <>
                    <Btn variant="ghost" icon title="Duplicate" className={cn(active && "text-white")} onClick={() => onDuplicate(item)}>
                      <Copy />
                    </Btn>
                    <Btn variant="ghost" icon title="Export" className={cn(active && "text-white")} onClick={() => onExport(item)}>
                      <Download />
                    </Btn>
                    <Btn variant="ghost" icon title="Delete" className={cn(active && "text-white")} onClick={() => setConfirmId(item.id)}>
                      <Trash2 />
                    </Btn>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t px-3 py-2 text-[11px] text-muted-foreground">
        <span>SHA-256 · v1.0</span>
        <Btn
          variant="ghost"
          icon
          title="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="dark:hidden" />
          <Moon className="hidden dark:block" />
        </Btn>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </aside>
  );
}
