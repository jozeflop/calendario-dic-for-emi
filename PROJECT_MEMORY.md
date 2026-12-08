# Project memory: Calendario de Adviento para Emi

Updated 2026-12-08 (America/Lima).

## Canonical project destinations

- Published ChatGPT Site: https://calendario-dic-for-emi.valentinalozano.chatgpt.site
- Site project ID: `appgprj_6b124283e1088191b2847d6212b55fa6`
- GitHub source/history: https://github.com/jozeflop/calendario-dic-for-emi.git
- GitHub branch: `main`
- Published version: Site version 12, source commit `2ce3e0ee69aa75d099c32defbe772a9439ee0ff0`.
- Version 12 was built from the fresh version 11 Site source, commit `867c8b7c3341387dd0a1780dcc8c0baf7884d803`, preserving its newer changes while adding the approved Day 8 experience.

## Day 8 experience and approved details

- Keep the existing four-pair photo matching game.
- Once all four pairs are matched, show the extra couple photo (`assets/memories/memory-27.jpg`) and a reveal button for the final question.
- Ask: `¿Cuál es nuestra gaseosa favorita?`
- The visitor types the answer. Only `big cola` is accepted; case and repeated/outer whitespace are ignored. Do not show alternative answers.
- After a correct answer, reveal both real gift photos: `assets/products/crocs-emi.png` (pink Crocs for Emi) and `assets/products/crocs-aaron.png` (grey Crocs for Aarón). The gift is framed as a present from the couple to themselves.
- The initial testing request was local. The user later explicitly approved publishing the final version to the Site. Version 12 is now public.

## Calendar and release rules

- Preserve all 24 gifts and normal midnight unlocks for Lima time.
- Production has no `#tester` support or date bypass. Do not add one unless explicitly requested, and never unlock additional days as a side effect of testing Day 8.
- Build with `npm run build`; run `npm test` before publishing. These passed for the version 12 source before release.
- The `dist/` folder is the static deploy output. It excludes `assets/new-photos` while those newly provided photos remain unassigned. Only the Day 8 couple memory and the two Crocs images were added to this published feature.
- GitHub is the durable source/history requested by the user, but pushing to GitHub does not publish the Site. A Site release separately saves and deploys a Sites version.
- Never store Site/GitHub credentials in files or Git history.

## Avoid stale sources

- Do not use the older Site project ID `appgprj_6b0f96f1a394819191276a47a804c139`.
- Do not use `C:\Calendario\CALENDARIO_ADVIENTO` as the current source without first reconciling it with the canonical Site and GitHub history.
