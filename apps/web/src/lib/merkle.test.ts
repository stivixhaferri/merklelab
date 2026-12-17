import { describe, expect, it } from "vitest";

import { buildTree, changedNodes, getProof, hash, leafHash, nodeHash, verifyProof } from "./merkle";

describe("merkle", () => {
  it("hashes with SHA-256", () => {
    expect(hash("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("uses the leaf hash as root for one item", () => {
    expect(buildTree(["a"])!.root).toBe(leafHash("a"));
  });

  it("duplicates the last node on odd levels", () => {
    const tree = buildTree(["a", "b", "c"])!;
    expect(tree.levels[0]).toHaveLength(4);
    expect(tree.levels[0]![3]!.dup).toBe(true);
    const ab = nodeHash(leafHash("a"), leafHash("b"));
    const cc = nodeHash(leafHash("c"), leafHash("c"));
    expect(tree.root).toBe(nodeHash(ab, cc));
  });

  it("verifies proofs for every item and rejects forgeries", () => {
    const items = ["a", "b", "c", "d", "e"];
    const tree = buildTree(items)!;
    items.forEach((item, i) => {
      expect(verifyProof(item, getProof(tree, i)).at(-1)).toBe(tree.root);
      expect(verifyProof(item + "!", getProof(tree, i)).at(-1)).not.toBe(tree.root);
    });
  });

  it("marks only the changed path", () => {
    const base = buildTree(["a", "b", "c", "d"]);
    const edited = buildTree(["a", "b", "X", "d"]);
    expect([...changedNodes(edited, base)].sort()).toEqual(["0:2", "1:1", "2:0"]);
  });
});
