QuantEdge AI — upload your downloaded files to GitHub (Android)
================================================================

NOTE: This kit REORGANIZES the files that are already in your Downloads
folder. It does not contain the app itself. If you want a complete,
tested copy of the app I built instead, ask for it and it will be provided
as a separate zip.

IMPORTANT: GitHub does NOT extract zip files. Do the steps in this order.


STEP 1 — Install Termux
  Get "Termux" from F-Droid or the Google Play Store (the Play Store build
  is old but fine, or use F-Droid).


STEP 2 — Give Termux access to your files
  Open Termux and run:
    termux-setup-storage
  Tap "Allow" in the popup.


STEP 3 — Install git and the unzip tool
    pkg update -y
    pkg install -y git unzip


STEP 4 — Go to your Downloads folder
    cd ~/storage/downloads

  Check your files are here:
    ls
  You should see AppShell.tsx, Dashboard.tsx, package.json, etc.


STEP 5 — Unzip this kit INSIDE Downloads
    unzip -o github-rename-kit.zip


STEP 6 — Sort all files into the right folders automatically
    bash rename.sh
  You will see a list of "OK file -> folder" lines.
  If any line says SKIP, the file name is different from what was expected —
  rename it in your phone's file manager to match, then run bash rename.sh again.


STEP 7 — Create the GitHub repository
  Open github.com in your browser → "+" → New repository →
  give it a name (e.g. quantedge-ai) → Create repository.
  Copy the HTTPS URL, e.g. https://github.com/YOUR_NAME/quantedge-ai.git

  You also need a Personal Access Token (PAT) to push:
  GitHub → your avatar → Settings → Developer settings →
  Personal access tokens → Tokens (classic) → Generate new token →
  tick "repo" → Generate → COPY the token (you won't see it again).


STEP 8 — Push everything in one go
    git init -b main
    git config user.email "you@example.com"
    git config user.name "Your Name"
    git add .
    git commit -m "Initial commit"
    git remote add origin https://github.com/YOUR_NAME/quantedge-ai.git
    git push -u origin main

  When git asks for a password, paste the PAT token (NOT your GitHub password).


STEP 9 — Check
  Refresh your repo on github.com. You should see folders like
  src/, backend/, tools/ instead of one flat list of files.

  Optional check on a computer or here in this chat:
    npm install && npm run build


IF SOMETHING BREAKS
  - "SKIP" lines in step 6 are just name mismatches; fix the name, rerun.
  - Build errors like "module not found" mean a file is in the wrong folder.
    The correct folder is written in the import at the top of that file,
    e.g. `import x from '@/lib/format'`  ->  src/lib/format.ts
  - @/lib/config.ts vs src/config.ts: if your code imports '@/config', move
    src/config/config.ts to src/config.ts (or edit the import).

DISCLAMER
  The rename map is inferred from file names only, not from the file contents.
  If a file fails to build after this, move it to the path stated in its
  import statement — that is always the source of truth.
