# GitHub Workflows & Deployment Record — Feral Pig Hunt

This directory maintains the automation and deployment configuration records for **Feral Pig Hunt**.

---

## 1. Automated Build & Release Workflow (`.github/workflows/deploy.yml`)
- **Trigger**: Automatically triggers on `push` to **`Stable`**, `pull_request` targeting **`Stable`**, and `workflow_dispatch`.
- **Runtime Environment**: Ubuntu Latest running Node.js 22.
- **Build Sequence**:
  1. Checkout code (`actions/checkout@v4`).
  2. Setup Node.js 22 (`actions/setup-node@v4`).
  3. Install dependencies (`npm ci` / `npm install --no-audit --no-fund`).
  4. Run TypeScript type check (`npm run lint`).
  5. Build predictable standalone game bundle (`npm run build`).
  6. Verify `BUILD_VERSION`, `BUILD_DATE`, `Public/Feral_Pig_Hunt/build-manifest.json`, and `Public/Feral_Pig_Hunt/SW.js` cache tag consistency.
  7. Sync updated `Public/Feral_Pig_Hunt` bundle on `Stable` pushes (`[skip ci]`) so cPanel always pulls a matching bundle.
  8. Package release zip (`Feral_Pig_Hunt_Bundle.zip`) from `Public/Feral_Pig_Hunt/`.
  9. Publish GitHub Release with automated version tag (`v<version>-b<run_number>`) when pushed to `Stable`.

---

## 2. cPanel Deployment Configuration (`.cpanel.yml`)
- Located at project root: `/.cpanel.yml`
- **Server Repository Path**: `/home/fairiesd/repositories/Feral-Pig-Hunt`
- **Target Web Deployment Path**: `/home/fairiesd/public_html/Arcade/Feral_Pig_Hunt`
- **Deployment Tasks**:
  1. Sets `DEPLOYPATH` environment variable without trailing slash ambiguity.
  2. Creates deployment target directory if missing.
  3. Cleans old files in deployment target.
  4. Copies compiled production bundle from `Public/Feral_Pig_Hunt/.` to `"$DEPLOYPATH"/`.
