import type { CaseInput } from "./cases";

export type Preset = CaseInput & { id: string; description: string };

const ledger = [
  "Dec 01 · Rent · -$1200",
  "Dec 03 · Salary · +$3400",
  "Dec 07 · Groceries · -$86",
  "Dec 12 · Refund · +$40",
  "Dec 15 · Coffee · -$4",
  "Dec 16 · Savings · -$500",
];

export const presets: Preset[] = [
  {
    id: "blockchain",
    name: "Blockchain Txs",
    description: "5 transactions · odd count",
    items: [
      "Alice → Bob : 2.50 BTC",
      "Bob → Carol : 0.80 BTC",
      "Carol → Dave : 1.20 BTC",
      "Dave → Erin : 0.30 BTC",
      "Erin → Alice : 0.05 BTC",
    ],
    baseline: null,
  },
  {
    id: "vote",
    name: "Class Vote",
    description: "4 ballots · perfect tree",
    items: ["Ballot #1 : Option A", "Ballot #2 : Option B", "Ballot #3 : Option A", "Ballot #4 : Option C"],
    baseline: null,
  },
  {
    id: "tampered",
    name: "Tampered Ledger",
    description: "Find the forged entry",
    items: ledger.map((row) => (row.includes("Refund") ? "Dec 12 · Refund · +$400" : row)),
    baseline: ledger,
  },
];
