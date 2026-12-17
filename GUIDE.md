# MerkleLab User Guide

**Merkle Tree & Tamper Detective.** Explore SHA-256 hashing, Merkle trees, inclusion proofs and tamper detection, and save your experiments on your PC.

![MerkleLab](docs/screenshots/01-tree.png)

---

## Contents

1. [Install](#1-install)
2. [The window](#2-the-window)
3. [Load a scenario](#3-load-a-scenario)
4. [Edit the data](#4-edit-the-data-data-tab)
5. [Read the tree](#5-read-the-tree-tree-tab)
6. [Catch tampering](#6-catch-tampering-lock-baseline)
7. [Verify a proof](#7-verify-a-proof-proof-tab)
8. [Save, share and reopen](#8-save-share-and-reopen-case-files)
9. [2-minute demo](#9-2-minute-demo)
10. [How it works](#10-how-it-works)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Install

| Option | Steps |
| --- | --- |
| **Installer (recommended)** | Run `release/MerkleLab_1.0.0_x64-setup.exe`, then open **MerkleLab** from the Start menu. |
| **MSI** | Run `release/MerkleLab_1.0.0_x64_en-US.msi`. |
| **Portable** | Run `release/MerkleLab-portable.exe`. Nothing needs to be installed. |

> If Windows shows a **SmartScreen** warning, click **More info → Run anyway**. It appears because the app is not code-signed.

---

## 2. The window

| Area | What it does |
| --- | --- |
| **Sidebar** (left) | Sample scenarios, your saved **Case Files**, and ☀/🌙 to switch light and dark mode |
| **Top bar** | Case name (click to rename), **Save**, the **Data · Tree · Proof** tabs, and **Lock baseline** |
| **Root bar** | The current **Merkle root**, the baseline root, and a status badge |

Status badge:

- ⚪ **No baseline locked**
- 🟢 **✓ Root matches baseline**: nothing has changed
- 🔴 **✗ Tampering detected**: something changed

> 💡 Click any hash to copy the full 64-character value.

---

## 3. Load a scenario

Click a scenario in the sidebar:

| Scenario | What it shows |
| --- | --- |
| **Blockchain Txs** | 5 transactions: an odd count, so a node is duplicated |
| **Class Vote** | 4 ballots: a perfectly balanced tree |
| **Tampered Ledger** | A puzzle: one entry was secretly changed. Can you find it? |

---

## 4. Edit the data (Data tab)

![Data tab](docs/screenshots/02-data.png)

- **Type** in any row and the hashes and tree update as you type.
- **+ Add item** adds a row (up to 16).
- **Hover** over a row to see **↑ ↓** (reorder) and **✕** (delete).
- The grey code on the right of each row is that item's **leaf hash**.

> Order matters: swapping two items changes the root.

---

## 5. Read the tree (Tree tab)

![Tree tab](docs/screenshots/01-tree.png)

- **Bottom:** the leaves (`L1`, `L2`, …) with each item's text below.
- **Top:** the **Root**.
- **Middle:** the intermediate nodes (`N1.1`, `N2.1`, …).

| Look | Meaning |
| --- | --- |
| 🔵 Blue outline | The **proof path** of the selected item |
| 🟡 Yellow | The **sibling hashes** needed for its proof |
| 🔴 Red | Hashes that **changed** since the baseline |
| ⬚ Dashed "DUP" | A **duplicate** that pairs an odd node |

- Click any node to see its full hash in the bottom bar.
- Click a leaf to select it for the Proof tab.

---

## 6. Catch tampering (Lock baseline)

1. Click **Lock baseline** to save the current items as the trusted version.
2. On the **Data** tab, change **one character**, for example `1.20` → `9.20`. The row turns red and is marked **EDITED**.

   ![Tampered data](docs/screenshots/03-tamper-data.png)

3. Open the **Tree** tab. A **red path** runs from the changed leaf up to the root. Every other hash is unchanged, which pinpoints the change.

   ![Tampered tree](docs/screenshots/04-tamper-tree.png)

4. **Reset** restores the baseline items. **Unlock** removes the baseline.

---

## 7. Verify a proof (Proof tab)

![Proof steps](docs/screenshots/05-proof-steps.png)

1. **Pick an item** on the left. A red dot means it changed since the baseline.
2. Under **Check against**, choose **Current root** or **Trusted baseline**.
3. Step through the check:

   | Button | Action |
   | --- | --- |
   | **›** / **‹** | Next / previous step |
   | **Play** | Run the steps automatically |
   | **Show result** | Jump to the end |
   | **Reset** | Start over |

   Each step hashes the current value with one sibling. The sibling's side (left or right) decides the order.

4. Read the result:

   | PASS | FAIL |
   | --- | --- |
   | ![Pass](docs/screenshots/06-proof-pass.png) | ![Fail](docs/screenshots/07-proof-fail.png) |
   | An honest item, checked against the current root | A changed item, checked against the trusted baseline |

> 🕵️ **Try a forgery:** edit the **Claimed data** box. The proof fails right away. **Undo forgery** restores the real value.

---

## 8. Save, share and reopen (Case Files)

![Case files](docs/screenshots/09-cases.png)

| Action | How |
| --- | --- |
| **Save** | Name the case in the top bar, then click **Save** or press **Ctrl+S** (⌘+S on Mac). Saving an open case updates it. |
| **Open** | Click a case in the sidebar |
| **Duplicate** | Hover over a case → copy icon |
| **Export** | Hover over a case → download icon. This saves a `.merkle.json` file. |
| **Delete** | Hover over a case → trash icon → **Delete** to confirm |
| **Import** | Click **⇪** next to "Case Files" and pick a `.merkle.json` file |

Cases are stored offline in:

```
%APPDATA%\com.merklelab.desktop\merklelab.db
```

---

## 9. 2-minute demo

1. **Blockchain Txs → Tree.** Point out the dashed **DUP** node (odd count).
2. **Lock baseline**, then change one character on the **Data** tab.
3. **Tree.** Follow the red path to the changed item.
4. **Proof.** Pick the changed item, select **Trusted baseline** and press **Play**. The result is ❌ **FAIL**.
5. Pick an unchanged item, select **Current root** and press **Play**. The result is ✅ **PASS**.
6. **Tampered Ledger.** Ask the audience to find the forged entry.

   ![Tampered ledger](docs/screenshots/08-ledger.png)

   *Answer: the Refund entry, where `+$40` became `+$400`.*

---

## 10. How it works

| Concept | Rule |
| --- | --- |
| **Leaf** | `SHA-256("leaf:" + item)` |
| **Node** | `SHA-256(left ‖ right)` |
| **Odd level** | The last node is duplicated |
| **Root** | One hash that represents every item, in order |
| **Proof size** | About log₂(n) sibling hashes (3 for 5 items) |

Change one character in one item and its leaf hash changes. Every parent above it changes too, all the way to the root. That is why one trusted root is enough to protect the whole dataset.

---

## 11. Troubleshooting

| Message | Fix |
| --- | --- |
| *Give the case a name* | Type a name in the top bar before saving |
| *A case can hold at most 16 items* | Delete an item first |
| *A tree needs at least one item* | You can't delete the last item |
| *That file is not valid JSON* | The import file is damaged or isn't JSON |
| *This file was not exported from MerkleLab* | Import only `.merkle.json` files exported from the app |
| *Saving needs the desktop app* | You're running the browser version (`npm run dev:web`); use the desktop app instead |
