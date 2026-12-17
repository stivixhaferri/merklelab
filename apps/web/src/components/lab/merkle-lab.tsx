"use client";

import { GitBranch, KeyRound, List, Lock, LockOpen, RotateCcw, Save } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  deleteCase,
  duplicateCase,
  exportCase,
  importCase,
  inDesktop,
  listCases,
  MAX_ITEMS,
  run,
  saveCase,
  type CaseInput,
  type CaseRow,
} from "@/lib/cases";
import { buildTree, changedNodes } from "@/lib/merkle";
import { presets, type Preset } from "@/lib/presets";
import { cn } from "@/lib/utils";

import { DataView } from "./data-view";
import { ProofView } from "./proof-view";
import { Sidebar } from "./sidebar";
import { TreeView } from "./tree-view";
import { Btn, HashText, Segmented } from "./ui";

type Tab = "data" | "tree" | "proof";

const first = presets[0]!;

export default function MerkleLab() {
  const [items, setItems] = useState<string[]>(first.items);
  const [baseline, setBaseline] = useState<string[] | null>(first.baseline);
  const [name, setName] = useState(first.name);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState(`preset:${first.id}`);
  const [tab, setTab] = useState<Tab>("tree");
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState<CaseRow[]>([]);

  const tree = useMemo(() => buildTree(items), [items]);
  const baseTree = useMemo(() => (baseline ? buildTree(baseline) : null), [baseline]);
  const changed = useMemo(() => changedNodes(tree, baseTree), [tree, baseTree]);
  const leaf = Math.min(selected, items.length - 1);

  const refresh = useCallback(async () => {
    const result = await run(listCases);
    if (result.ok) setSaved(result.value);
    else if (inDesktop()) toast.error(result.error);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function load(input: CaseInput, id: string | null, active: string) {
    setItems(input.items);
    setBaseline(input.baseline);
    setName(input.name);
    setCaseId(id);
    setActiveId(active);
    setSelected(0);
  }

  async function handleSave() {
    const result = await run(saveCase({ name, items, baseline }, caseId));
    if (!result.ok) return toast.error(result.error);
    setCaseId(result.value);
    setActiveId(`case:${result.value}`);
    toast.success(`Saved “${name.trim()}”`);
    void refresh();
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function handleImport(text: string) {
    const result = await run(importCase(text));
    if (!result.ok) return toast.error(result.error);
    const input = result.value;

    if (!inDesktop()) {
      load(input, null, "");
      return toast.success(`Opened “${input.name}”`);
    }
    const savedResult = await run(saveCase(input));
    if (!savedResult.ok) return toast.error(savedResult.error);
    load(input, savedResult.value, `case:${savedResult.value}`);
    toast.success(`Imported “${input.name}”`);
    void refresh();
  }

  async function handleDuplicate(row: CaseRow) {
    const result = await run(duplicateCase(row));
    if (!result.ok) return toast.error(result.error);
    toast.success(`Duplicated “${row.name}”`);
    void refresh();
  }

  async function handleDelete(row: CaseRow) {
    const result = await run(deleteCase(row.id));
    if (!result.ok) return toast.error(result.error);
    if (caseId === row.id) {
      setCaseId(null);
      setActiveId("");
    }
    toast.success(`Deleted “${row.name}”`);
    void refresh();
  }

  async function handleExport(row: CaseRow) {
    const result = await run(exportCase(row));
    if (!result.ok) return toast.error(result.error);
    if (result.value) toast.success(`Exported “${row.name}”`);
  }

  function updateItem(index: number, value: string) {
    setItems((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addItem() {
    if (items.length >= MAX_ITEMS) return toast.error(`A case can hold at most ${MAX_ITEMS} items`);
    setItems((prev) => [...prev, `Item ${prev.length + 1}`]);
  }

  function removeItem(index: number) {
    if (items.length === 1) return toast.error("A tree needs at least one item");
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function moveItem(index: number, direction: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      [next[index], next[index + direction]] = [next[index + direction]!, next[index]!];
      return next;
    });
  }

  const changedLeaves = baseline
    ? items.filter((item, i) => baseline[i] !== item).length + Math.max(0, baseline.length - items.length)
    : 0;
  const matches = !!baseTree && !!tree && baseTree.root === tree.root;

  return (
    <div className="flex h-svh">
      <Sidebar
        activeId={activeId}
        saved={saved}
        onPreset={(p: Preset) => load(p, null, `preset:${p.id}`)}
        onOpen={(row) => load(row, row.id, `case:${row.id}`)}
        onDuplicate={handleDuplicate}
        onExport={handleExport}
        onDelete={handleDelete}
        onImport={handleImport}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="grid h-12 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            <input
              value={name}
              maxLength={60}
              spellCheck={false}
              placeholder="Untitled case"
              onChange={(e) => setName(e.target.value)}
              className="h-7 w-full max-w-52 min-w-0 rounded-md px-1.5 text-[13px] font-semibold outline-none hover:bg-muted focus:bg-muted"
            />
            <Btn onClick={handleSave} title="Save (Ctrl/⌘ + S)">
              <Save /> Save
            </Btn>
          </div>

          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "data", label: <><List /> Data</> },
              { value: "tree", label: <><GitBranch /> Tree</> },
              { value: "proof", label: <><KeyRound /> Proof</> },
            ]}
          />

          <div className="flex items-center justify-end gap-1.5">
            {baseline ? (
              <>
                <Btn variant="ghost" onClick={() => setItems([...baseline])} disabled={matches} title="Restore baseline items">
                  <RotateCcw /> Reset
                </Btn>
                <Btn onClick={() => setBaseline(null)} title="Remove the trusted baseline">
                  <LockOpen /> Unlock
                </Btn>
              </>
            ) : (
              <Btn
                variant="primary"
                onClick={() => {
                  setBaseline([...items]);
                  toast.success("Baseline locked. Now change a single character.");
                }}
              >
                <Lock /> Lock baseline
              </Btn>
            )}
          </div>
        </header>

        {tree && (
          <div className="flex h-9 shrink-0 items-center gap-2 border-b bg-sidebar/60 px-4 text-[12px]">
            <span className="text-muted-foreground">Merkle root</span>
            <HashText value={tree.root} n={16} className="font-medium" />
            {baseTree && (
              <>
                <span className="ml-3 text-muted-foreground">Baseline</span>
                <HashText value={baseTree.root} n={16} />
              </>
            )}
            <span
              className={cn(
                "ml-auto rounded-full px-2.5 py-0.5 text-[11.5px] font-medium",
                !baseTree && "bg-muted text-muted-foreground",
                baseTree && matches && "bg-success-soft text-success",
                baseTree && !matches && "bg-danger-soft text-danger",
              )}
            >
              {!baseTree
                ? "No baseline locked"
                : matches
                  ? "✓ Root matches baseline"
                  : `✗ Tampering detected · ${changedLeaves} item${changedLeaves === 1 ? "" : "s"} changed`}
            </span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-auto">
          {tab === "data" && (
            <DataView
              items={items}
              baseline={baseline}
              onChange={updateItem}
              onAdd={addItem}
              onRemove={removeItem}
              onMove={moveItem}
            />
          )}
          {tab === "tree" && tree && (
            <TreeView tree={tree} items={items} changed={changed} selected={leaf} onSelectLeaf={setSelected} />
          )}
          {tab === "proof" && tree && (
            <ProofView
              tree={tree}
              baseTree={baseTree}
              items={items}
              baseline={baseline}
              selected={leaf}
              onSelect={setSelected}
            />
          )}
        </div>
      </main>
    </div>
  );
}
