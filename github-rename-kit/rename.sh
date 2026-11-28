#!/data/data/com.termux/files/usr/bin/bash
# QuantEdge AI — auto-sort helper for Android/Termux
# Put this script in the SAME folder that contains your downloaded files, then run:
#   bash rename.sh
# It creates the folder structure and MOVES each file to its correct path.

set -e
cd "$(dirname "$0")"

mkdir -p backend src src/config src/lib src/utils src/data src/hooks src/mock \
         src/services/api src/context src/components src/components/layout src/pages tools

move() {
  src="$1"; dst="$2"
  if [ -f "$src" ]; then
    mv -- "$src" "$dst" && echo "OK   $src -> $dst"
  else
    echo "SKIP $src (not found — check the name)"
  fi
}

# --- repo root (already correct, no move needed) ---
# .env.example tsconfig.json package.json package-lock.json vite.config.ts index.html README.md

# --- backend (Cloudflare Worker) ---
move index.js       backend/index.js
move schema.sql     backend/schema.sql
move wrangler.toml  backend/wrangler.toml

# --- src/ ---
move main.tsx       src/main.tsx
move App.tsx        src/App.tsx
move index.css      src/index.css
move vite-env.d.ts  src/vite-env.d.ts
move types.ts       src/types.ts

move config.ts      src/config/config.ts
move format.ts      src/lib/format.ts
move nav.ts         src/lib/nav.ts
move errors.ts      src/lib/errors.ts
move cn.ts          src/utils/cn.ts

move plans.ts       src/data/plans.ts
move publicDemo.ts  src/data/publicDemo.ts

move useApi.ts      src/hooks/useApi.ts
move useLocal.ts    src/hooks/useLocal.ts

move mockServer.ts       src/mock/mockServer.ts
move mockServerFlags.ts  src/mock/mockServerFlags.ts
move demoVault.ts        src/mock/demoVault.ts

move api.ts          src/services/api/api.ts
move apiClient.ts    src/services/api/apiClient.ts

move AuthProvider.tsx      src/context/AuthProvider.tsx
move AccessProvider.tsx    src/context/AccessProvider.tsx
move MarketProvider.tsx    src/context/MarketProvider.tsx
move WorkspaceProvider.tsx src/context/WorkspaceProvider.tsx

move index.tsx       src/components/index.tsx
move primitives.tsx  src/components/primitives.tsx
move blocks.tsx      src/components/blocks.tsx
move Icon.tsx        src/components/Icon.tsx
move SignalCard.tsx  src/components/SignalCard.tsx

move AppShell.tsx          src/components/layout/AppShell.tsx
move Background.tsx        src/components/layout/Background.tsx
move CommandPalette.tsx    src/components/layout/CommandPalette.tsx
move NotificationDrawer.tsx src/components/layout/NotificationDrawer.tsx
move UpgradeModal.tsx      src/components/layout/UpgradeModal.tsx
move ToastHost.tsx         src/components/layout/ToastHost.tsx

move Dashboard.tsx     src/pages/Dashboard.tsx
move Signals.tsx       src/pages/Signals.tsx
move SignalDetail.tsx  src/pages/SignalDetail.tsx
move Analysis.tsx      src/pages/Analysis.tsx
move Performance.tsx   src/pages/Performance.tsx
move Profile.tsx       src/pages/Profile.tsx
move Auth.tsx          src/pages/Auth.tsx
move Admin.tsx         src/pages/Admin.tsx
move Watchlist.tsx     src/pages/Watchlist.tsx
move Support.tsx       src/pages/Support.tsx
move Subscription.tsx  src/pages/Subscription.tsx
move Settings.tsx      src/pages/Settings.tsx
move History.tsx       src/pages/History.tsx

move smoke.mjs tools/smoke.mjs

echo ""
echo "Create a .gitignore so GitHub never gets node_modules:"
printf 'node_modules\ndist\n.env\n.DS_Store\n' > .gitignore

echo ""
echo "Done. Folder structure now matches the project layout."
echo "Now run the git commands from README.txt."
