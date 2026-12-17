# MerkleLab: Download

**Merkle Tree & Tamper Detective.** A desktop app for exploring SHA-256, Merkle trees, inclusion proofs and tamper detection.

## Windows

| File | Use |
| --- | --- |
| `MerkleLab_1.0.0_x64-setup.exe` | Installer (recommended). Double-click and follow the steps. |
| `MerkleLab_1.0.0_x64_en-US.msi` | MSI installer, for managed or IT installs. |

Windows may show a SmartScreen warning because the app is not code-signed. Click **More info → Run anyway**.

Your saved cases are stored locally in `%APPDATA%\com.merklelab.desktop\merklelab.db`.

## macOS / Linux

Installers must be built on that OS:

```bash
npm install
npm run desktop:build
# macOS → apps/web/src-tauri/target/release/bundle/dmg/*.dmg
# Linux → apps/web/src-tauri/target/release/bundle/{deb,appimage}/
```

Requires Node 20+ and Rust (https://rustup.rs).

## Quick demo (2 minutes)

1. **Blockchain Txs** → *Tree* tab: 5 leaves, and the last one is duplicated (dashed) to make a pair.
2. **Lock baseline**, then go to *Data* and change one character → the changed path turns red and the root badge shows *Tampering detected*.
3. **Proof** tab → pick a leaf → **Play**. Each step combines the current hash with one sibling hash, and the result is PASS or FAIL.
4. Edit *Claimed data* to forge an item → FAIL.
5. **Tampered Ledger** → find the forged entry using only the tree.
6. Press **Save** (Ctrl/⌘+S), then duplicate, export or import cases from the sidebar.
