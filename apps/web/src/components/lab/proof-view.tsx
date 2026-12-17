"use client";

import { ChevronLeft, ChevronRight, CircleCheck, CircleX, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useEffect, useState } from "react";

import { getProof, short, verifyProof, type Tree } from "@/lib/merkle";
import { cn } from "@/lib/utils";

import { Btn, HashText, Segmented } from "./ui";

type Props = {
  tree: Tree;
  baseTree: Tree | null;
  items: string[];
  baseline: string[] | null;
  selected: number;
  onSelect: (index: number) => void;
};

export function ProofView({ tree, baseTree, items, baseline, selected, onSelect }: Props) {
  return (
    <div className="flex h-full">
      <div className="w-60 shrink-0 overflow-y-auto border-r p-3">
        <div className="px-1 pb-2 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
          Pick an item to prove
        </div>
        {items.map((item, i) => {
          const tampered = baseline && baseline[i] !== item;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              className={cn(
                "flex h-8 w-full items-center gap-2 rounded-md px-2 text-left",
                selected === i ? "bg-accent text-white" : "hover:bg-foreground/[0.05]",
              )}
            >
              <span className={cn("w-5 font-mono text-[11px]", selected === i ? "text-white/70" : "text-muted-foreground")}>
                L{i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{item || "∅"}</span>
              {tampered && <span className="size-1.5 shrink-0 rounded-full bg-danger" title="Changed since baseline" />}
            </button>
          );
        })}
      </div>

      <ProofPanel
        key={`${selected}:${items[selected]}:${tree.root}`}
        tree={tree}
        baseTree={baseTree}
        item={items[selected] ?? ""}
        index={selected}
        total={items.length}
      />
    </div>
  );
}

function ProofPanel({
  tree,
  baseTree,
  item,
  index,
  total,
}: {
  tree: Tree;
  baseTree: Tree | null;
  item: string;
  index: number;
  total: number;
}) {
  const [claimed, setClaimed] = useState(item);
  const [target, setTarget] = useState<"current" | "baseline">(baseTree ? "baseline" : "current");
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(false);

  const proof = getProof(tree, index);
  const hashes = verifyProof(claimed, proof);
  const computed = hashes[hashes.length - 1]!;
  const expected = target === "baseline" && baseTree ? baseTree.root : tree.root;
  const lastStep = proof.length + 2;
  const done = step >= lastStep;
  const pass = computed === expected;

  useEffect(() => {
    if (!playing) return;
    if (step >= lastStep) return setPlaying(false);
    const timer = setTimeout(() => setStep((s) => s + 1), 650);
    return () => clearTimeout(timer);
  }, [playing, step, lastStep]);

  return (
    <div className="min-w-0 flex-1 overflow-y-auto p-6">
      <div className="mx-auto max-w-2xl space-y-4">
        <div>
          <h2 className="text-[15px] font-semibold">Inclusion proof for L{index + 1}</h2>
          <p className="text-[12px] text-muted-foreground">
            {proof.length} sibling hash{proof.length === 1 ? "" : "es"} prove that 1 of {total} items is in the tree.
            You don't need the other items.
          </p>
        </div>

        <div className="grid grid-cols-[110px_1fr] items-center gap-x-3 gap-y-2.5 rounded-lg border bg-card p-4">
          <label className="text-[12px] text-muted-foreground">Claimed data</label>
          <div className="flex items-center gap-2">
            <input
              value={claimed}
              maxLength={200}
              spellCheck={false}
              onChange={(e) => {
                setClaimed(e.target.value);
                setStep(lastStep);
              }}
              className={cn(
                "h-7 min-w-0 flex-1 rounded-md border bg-background px-2 text-[13px] outline-none focus:border-accent",
                claimed !== item && "border-warning text-warning",
              )}
            />
            {claimed !== item && (
              <Btn variant="ghost" onClick={() => setClaimed(item)}>
                Undo forgery
              </Btn>
            )}
          </div>
          <label className="text-[12px] text-muted-foreground">Check against</label>
          <div>
            <Segmented
              value={target}
              onChange={setTarget}
              options={[
                { value: "current", label: "Current root" },
                { value: "baseline", label: "Trusted baseline", disabled: !baseTree },
              ]}
            />
          </div>
        </div>

        <ol className="space-y-1.5">
          <StepRow n="Leaf" visible={step >= 1} current={step === 1}>
            <span className="text-muted-foreground">SHA-256("leaf:" + data)</span>
            <Arrow />
            <HashText value={hashes[0]!} n={12} />
          </StepRow>

          {proof.map((p, i) => (
            <StepRow key={i} n={`Step ${i + 1}`} visible={step >= i + 2} current={step === i + 2}>
              <span className="text-muted-foreground">H(</span>
              {p.side === "left" ? (
                <>
                  <Chip sibling value={p.sibling} />
                  <span className="text-muted-foreground">‖</span>
                  <Chip value={hashes[i]!} />
                </>
              ) : (
                <>
                  <Chip value={hashes[i]!} />
                  <span className="text-muted-foreground">‖</span>
                  <Chip sibling value={p.sibling} />
                </>
              )}
              <span className="text-muted-foreground">)</span>
              <Arrow />
              <HashText value={hashes[i + 1]!} n={12} />
            </StepRow>
          ))}

          {step < lastStep && (
            <li className="px-3 py-1 text-[12px] text-muted-foreground">
              {lastStep - step} more step{lastStep - step > 1 ? "s" : ""}…
            </li>
          )}
        </ol>

        {done && (
          <div
            className={cn(
              "flex items-center gap-3 rounded-lg border px-4 py-3 animate-in fade-in zoom-in-95",
              pass ? "border-success/40 bg-success-soft" : "border-danger/40 bg-danger-soft",
            )}
          >
            {pass ? <CircleCheck className="size-6 text-success" /> : <CircleX className="size-6 text-danger" />}
            <div className="min-w-0 flex-1">
              <div className={cn("text-[14px] font-semibold", pass ? "text-success" : "text-danger")}>
                {pass ? "PASS: item is in the tree" : "FAIL: proof does not match"}
              </div>
              <div className="font-mono text-[11px] text-muted-foreground">
                computed {short(computed, 12)}… {pass ? "=" : "≠"} {target} root {short(expected, 12)}…
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <Btn onClick={() => { setPlaying(false); setStep(1); }}>
            <RotateCcw /> Reset
          </Btn>
          <Btn icon className="size-7" disabled={step <= 1} onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft />
          </Btn>
          <Btn icon className="size-7" disabled={done} onClick={() => setStep((s) => s + 1)}>
            <ChevronRight />
          </Btn>
          <Btn
            variant="primary"
            onClick={() => {
              if (done) setStep(1);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Play"}
          </Btn>
          <Btn variant="ghost" disabled={done} onClick={() => setStep(lastStep)}>
            <SkipForward /> Show result
          </Btn>
        </div>
      </div>
    </div>
  );
}

function StepRow({
  n,
  visible,
  current,
  children,
}: {
  n: string;
  visible: boolean;
  current: boolean;
  children: React.ReactNode;
}) {
  if (!visible) return null;
  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-lg border bg-card px-3 py-2 text-[12px] animate-in fade-in slide-in-from-top-1",
        current && "border-accent/60 ring-2 ring-accent/15",
      )}
    >
      <span className="mr-1 w-12 text-[11px] font-semibold text-muted-foreground">{n}</span>
      {children}
    </li>
  );
}

function Chip({ value, sibling }: { value: string; sibling?: boolean }) {
  return (
    <span
      title={sibling ? `Sibling hash from proof\n${value}` : value}
      className={cn(
        "rounded border px-1 font-mono text-[11px]",
        sibling ? "border-warning/60 bg-warning-soft" : "bg-muted",
      )}
    >
      {short(value, 8)}
    </span>
  );
}

function Arrow() {
  return <span className="px-0.5 text-muted-foreground">→</span>;
}
