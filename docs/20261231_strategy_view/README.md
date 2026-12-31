# Strategy view, pilot on the unit-distance paper

**Status:** Shipped Dec 31, 2026 to https://proofmap.ink (merge `38269f8`), with the new landing page and the `get_strategy` agent tool. Production smoke test passed.

Run `npm run dev -- --port 3121` and open `/unit-distance?view=strategy`.

Content is in `shared/strategies/unit-distance.ts`, layout in `shared/strategyLayout.ts`, UI in `app/components/strategy/`.
The prose is model-written from the manuscript and has not been reviewed by a mathematician.

| Screenshot | What it shows |
|---|---|
| ![](verification/01-desktop.webp) | At 1366×768 all seven steps, both cases and the conclusion fit without panning. |
| ![](verification/02-expanded.webp) | Proposition 7.6 opened in place, with one of its inner steps explained. |
| ![](verification/03-transition.webp) | The 7.6 → 8.1 arrow answers why the algebraic obstruction applies. |
| ![](verification/04-compare.webp) | What 7.6 supplies beside what 8.1 requires, with the source of each. |
| ![](verification/05-tools.webp) | New ideas highlighted and the height scale S traced across five stops. |
| ![](verification/06b-mobile-cases.webp) | At 390px the argument is one column with labeled cases. |
| ![](verification/06c-mobile-sheet.webp) | On mobile the explanation opens as a dismissible sheet. |
| ![](verification/08-dark.webp) | The same transition in dark mode. |

## Landing page

The hero figure (`shared/unitDistances.ts`) is computed: a 21×21 grid with every pair at distance √65 joined. The section
below it is the live Strategy figure; a click opens that step. `og_card.cjs` renders the share card from the page itself.

| Screenshot | What it shows |
|---|---|
| ![](verification/20-home.webp) | The hero at 1366×768. |
| ![](verification/21-home-full.webp) | The whole page: argument, papers, subject index, agents. |
| ![](verification/22-home-dark.webp) | The hero in dark mode. |
