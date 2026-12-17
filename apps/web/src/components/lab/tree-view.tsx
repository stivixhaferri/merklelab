"use client";

import { useState } from "react";

import type { Tree, TreeNode } from "@/lib/merkle";
import { cn } from "@/lib/utils";

import { HashText } from "./ui";

type Props = {
  tree: Tree;
  items: string[];
  changed: Set<string>;
  selected: number;
  onSelectLeaf: (index: number) => void;
};

type Picked = { level: number; index: number };

export function TreeView({ tree, items, changed, selected, onSelectLeaf }: Props) {
  const top = tree.levels.length - 1;
  const columns = 2 ** top;
  const [picked, setPicked] = useState<Picked>({ level: top, index: 0 });
  const dupCount = tree.levels.flat().filter((n) => n.dup).length;

  const current = tree.levels[picked.level]?.[picked.index] ?? tree.levels[top]![0]!;
  const pickedLevel = tree.levels[picked.level] ? picked.level : top;

  const cells: React.ReactNode[] = [];

  tree.levels.forEach((level, l) => {
    const span = 2 ** l;
    const row = (top - l) * 2 + 1;

    level.forEach((node, i) => {
      const col = `${i * span + 1} / span ${span}`;
      const onPath = (selected >> l) === i;
      const isSibling = l < top && (selected >> l) === (i ^ 1);
      const isChanged = changed.has(`${l}:${i}`);

      cells.push(
        <div key={`n${l}:${i}`} style={{ gridColumn: col, gridRow: row }} className="flex justify-center px-0.5">
          <NodeChip
            node={node}
            label={l === top ? "Root" : l === 0 ? `L${i + 1}` : `N${l}.${i + 1}`}
            root={l === top}
            changed={isChanged}
            onPath={onPath}
            sibling={isSibling}
            active={pickedLevel === l && picked.index === i}
            onClick={() => {
              setPicked({ level: l, index: i });
              if (l === 0 && !node.dup) onSelectLeaf(i);
            }}
          />
        </div>,
      );

      if (l > 0 && !node.dup) {
        cells.push(
          <div key={`c${l}:${i}`} style={{ gridColumn: col, gridRow: row + 1 }} aria-hidden>
            <div className={cn("mx-auto h-2 w-px", isChanged ? "bg-danger" : onPath ? "bg-accent" : "bg-border")} />
            <div
              className={cn(
                "mx-[25%] h-2.5 rounded-t-sm border-x border-t",
                isChanged ? "border-danger" : onPath ? "border-accent" : "border-foreground/15",
              )}
            />
          </div>,
        );
      }
    });
  });

  tree.levels[0]!.forEach((node, i) => {
    cells.push(
      <div
        key={`d${i}`}
        style={{ gridColumn: `${i + 1} / span 1`, gridRow: top * 2 + 2 }}
        className="flex justify-center px-0.5 pt-1.5"
      >
        <div
          title={node.dup ? "Duplicate of the last leaf" : items[i]}
          className={cn(
            "max-w-full truncate rounded bg-muted px-1.5 py-0.5 text-[10.5px]",
            node.dup ? "italic text-muted-foreground" : changed.has(`0:${i}`) ? "text-danger" : "text-foreground/80",
          )}
        >
          {node.dup ? `copy of L${i}` : items[i] || "∅"}
        </div>
      </div>,
    );
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 pt-5 pb-3 text-[11.5px] text-muted-foreground">
        <span className="font-medium text-foreground">
          {items.length} leaves · {tree.levels.length} levels
          {dupCount > 0 && ` · ${dupCount} duplicated`}
        </span>
        <Legend className="ring-2 ring-accent/60">Proof path</Legend>
        <Legend className="border-warning/70 bg-warning-soft">Sibling</Legend>
        <Legend className="border-danger bg-danger-soft">Changed</Legend>
        <Legend className="border-dashed opacity-60">Duplicated</Legend>
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-6">
        <div className="rounded-lg border bg-card p-6">
          <div
            className="grid"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, minWidth: columns * 78 }}
          >
            {cells}
          </div>
        </div>
      </div>

      <div className="m-6 mt-3 flex items-center gap-3 rounded-lg border bg-card px-4 py-2.5">
        <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold">
          {pickedLevel === top ? "Root" : pickedLevel === 0 ? `Leaf ${picked.index + 1}` : `Level ${pickedLevel}`}
        </span>
        <span className="text-[12px] text-muted-foreground">
          {current.dup
            ? "Duplicated to pair an odd node"
            : pickedLevel === 0
              ? `SHA-256("leaf:" + "${(items[picked.index] ?? "").slice(0, 30)}")`
              : "SHA-256(left ‖ right)"}
        </span>
        <span className="ml-auto min-w-0 truncate font-mono text-[11.5px] select-text">{current.hash}</span>
        <HashText value={current.hash} n={4} className="shrink-0 text-muted-foreground" />
      </div>
    </div>
  );
}

function NodeChip({
  node,
  label,
  root,
  changed,
  onPath,
  sibling,
  active,
  onClick,
}: {
  node: TreeNode;
  label: string;
  root: boolean;
  changed: boolean;
  onPath: boolean;
  sibling: boolean;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={node.hash}
      className={cn(
        "flex min-w-0 flex-col items-center rounded-md border px-1.5 py-1 leading-none transition-all hover:-translate-y-px",
        root
          ? changed
            ? "border-danger bg-danger text-white"
            : "border-accent bg-accent text-white"
          : changed
            ? "border-danger bg-danger-soft text-danger"
            : sibling
              ? "border-warning/70 bg-warning-soft"
              : "bg-card hover:border-accent/50",
        node.dup && "border-dashed opacity-60",
        onPath && !root && "ring-2 ring-accent/60",
        active && "outline-2 outline-offset-2 outline-foreground/40",
      )}
    >
      <span className={cn("text-[9px] font-semibold tracking-wide uppercase", root ? "text-white/80" : "opacity-55")}>
        {node.dup ? "dup" : label}
      </span>
      <span className="mt-0.5 font-mono text-[10.5px]">{node.hash.slice(0, 6)}</span>
    </button>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded-sm border bg-card", className)} />
      {children}
    </span>
  );
}
