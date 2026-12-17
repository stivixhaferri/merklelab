import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

export type TreeNode = { hash: string; dup: boolean };
export type Tree = { levels: TreeNode[][]; root: string };
export type ProofStep = { sibling: string; side: "left" | "right" };

export const hash = (text: string) => bytesToHex(sha256(utf8ToBytes(text)));
export const leafHash = (item: string) => hash(`leaf:${item}`);
export const nodeHash = (left: string, right: string) => hash(left + right);
export const short = (h: string, n = 8) => h.slice(0, n);

export function buildTree(items: string[]): Tree | null {
  if (items.length === 0) return null;

  const levels: TreeNode[][] = [];
  let level: TreeNode[] = items.map((item) => ({ hash: leafHash(item), dup: false }));

  while (level.length > 1) {
    if (level.length % 2 === 1) {
      level.push({ hash: level[level.length - 1]!.hash, dup: true });
    }
    levels.push(level);

    const parents: TreeNode[] = [];
    for (let i = 0; i < level.length; i += 2) {
      parents.push({ hash: nodeHash(level[i]!.hash, level[i + 1]!.hash), dup: false });
    }
    level = parents;
  }

  levels.push(level);
  return { levels, root: level[0]!.hash };
}

export function getProof(tree: Tree, index: number): ProofStep[] {
  const steps: ProofStep[] = [];
  for (const level of tree.levels.slice(0, -1)) {
    const isRight = index % 2 === 1;
    const sibling = level[isRight ? index - 1 : index + 1]!;
    steps.push({ sibling: sibling.hash, side: isRight ? "left" : "right" });
    index = Math.floor(index / 2);
  }
  return steps;
}

export function verifyProof(item: string, proof: ProofStep[]): string[] {
  const hashes = [leafHash(item)];
  for (const step of proof) {
    const current = hashes[hashes.length - 1]!;
    hashes.push(step.side === "left" ? nodeHash(step.sibling, current) : nodeHash(current, step.sibling));
  }
  return hashes;
}

export function changedNodes(tree: Tree | null, baseline: Tree | null): Set<string> {
  const changed = new Set<string>();
  if (!tree || !baseline) return changed;
  tree.levels.forEach((level, l) =>
    level.forEach((node, i) => {
      if (baseline.levels[l]?.[i]?.hash !== node.hash) changed.add(`${l}:${i}`);
    }),
  );
  return changed;
}
