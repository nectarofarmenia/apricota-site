# apricota.am

- Read `NOTES.md` in the private repo `nectarofarmenia/my-apri-work` first: it is the shared log and task list for every Claude chat. After you finish, add a short entry there and push.
- Always reply to Armen in Armenian.
- This repo is public and Hostinger serves every file in it: never commit secrets.
- Fetch and start from the newest `origin/main` before editing.
- **Accessibility is mandatory (WCAG 2.2 AA)** on every site/page you build or change: shared `a11y.js` (♿ button + ☰ menu item), Accessibility Statement, alt texts, contrast, keyboard, axe-core check before done. Full rule: `NOTES.md` → Rules, item 6. Remind Armen of it when a new site is planned.
- **Site code is in `js/*.js`** (moved out of index.html 2026-12-22 for speed: app.js = main app, i18n.js = translations, family.js, and small named parts). index.html keeps the markup + CSS. After editing any `js/*.js` file run `python3 tools/jsv.py` (updates the `?v=` hashes in index.html) before committing; `python3 tools/jsv.py --check` reports stale ones.
