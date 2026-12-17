"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";

import { MAX_ITEMS } from "@/lib/cases";
import { leafHash } from "@/lib/merkle";
import { cn } from "@/lib/utils";

import { Btn, HashText } from "./ui";

type Props = {
  items: string[];
  baseline: string[] | null;
  onChange: (index: number, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
};

export function DataView({ items, baseline, onChange, onAdd, onRemove, onMove }: Props) {
  const removed = baseline ? Math.max(0, baseline.length - items.length) : 0;

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-[15px] font-semibold">Items</h2>
          <p className="text-[12px] text-muted-foreground">
            Each item becomes a leaf: <span className="font-mono">SHA-256("leaf:" + item)</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-muted-foreground tabular-nums">
            {items.length} / {MAX_ITEMS}
          </span>
          <Btn onClick={onAdd} disabled={items.length >= MAX_ITEMS}>
            <Plus /> Add item
          </Btn>
        </div>
      </div>

      <div className="divide-y overflow-hidden rounded-lg border bg-card">
        {items.map((item, i) => {
          const status = !baseline ? null : i >= baseline.length ? "new" : baseline[i] !== item ? "edited" : null;
          return (
            <div key={i} className={cn("group flex h-10 items-center gap-2 px-3", status && "bg-danger-soft")}>
              <span className="w-5 text-right font-mono text-[11px] text-muted-foreground">{i + 1}</span>
              <input
                value={item}
                maxLength={200}
                spellCheck={false}
                placeholder="Empty item"
                onChange={(e) => onChange(i, e.target.value)}
                className={cn(
                  "h-7 min-w-0 flex-1 rounded px-1.5 text-[13px] outline-none focus:bg-muted",
                  status && "text-danger",
                )}
              />
              {status && (
                <span className="rounded bg-danger px-1.5 py-px text-[10px] font-semibold text-white uppercase">
                  {status}
                </span>
              )}
              <HashText value={leafHash(item)} className="text-muted-foreground" />
              <div className="flex opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                <Btn variant="ghost" icon title="Move up" disabled={i === 0} onClick={() => onMove(i, -1)}>
                  <ArrowUp />
                </Btn>
                <Btn variant="ghost" icon title="Move down" disabled={i === items.length - 1} onClick={() => onMove(i, 1)}>
                  <ArrowDown />
                </Btn>
                <Btn variant="ghost" icon title="Delete" onClick={() => onRemove(i)}>
                  <X />
                </Btn>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 space-y-1 text-[12px] text-muted-foreground">
        {removed > 0 && (
          <p className="text-danger">
            {removed} item{removed > 1 ? "s" : ""} removed since the baseline was locked.
          </p>
        )}
        {items.length > 1 && items.length % 2 === 1 && (
          <p>Odd number of items: the last leaf is duplicated so every node has a pair.</p>
        )}
        <p>Tip: reordering items changes the root too, because the order of the leaves matters.</p>
      </div>
    </div>
  );
}
