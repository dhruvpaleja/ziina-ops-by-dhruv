# ziina-ops-by-dhruv
A working ops-console demo for Ziina's Internal Tools team, by Dhruv Paleja: merchant onboarding review with plain-language risk flags, role-based permissions (ops agent vs compliance lead), two-person sign-off on large cash-outs, and an append-only audit log with CSV export. All data is made up. Unsolicited concept, not affiliated with Ziina.
Live: https://dhruvpaleja.github.io/ziina-ops-by-dhruv/
- `src/ops.js`: demo data, the risk rules and the one `can()` permission check.
- `src/Console.jsx`: the console UI (React + Tailwind), state saved in localStorage.
- `npm run build` (vite + SSR prerender); `dist` is deployed to the gh-pages branch.
