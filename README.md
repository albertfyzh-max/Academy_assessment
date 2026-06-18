# 静水之下 · 学术底色诊断 (Academic Baseline Diagnostic)

A self-contained, **zero-API** academic diagnostic built with React + Vite. It
locates a learner's current level across nine subjects — 文科 (语文 / 历史 /
地理 / 哲学), 理科 (数学 / 物理 / 化学 / 生物), and English — and, separately,
measures the cross-subject reasoning abilities (logic, quantitative, spatial,
verbal, abstract, knowledge) that predict how fast new material can be learned.
It then generates a personalised reading: current level per subject, a strength
profile, what to start studying immediately, and where to focus next.

Everything runs in the browser. No backend, no API keys, no data leaves the
device — answers live in React state only and are gone on refresh.

## Tech

- React 18 + Vite 5
- recharts (radar chart)
- No router, no global state library, no storage

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

To preview a production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

Two paths — pick one.

### Option A — GitHub Actions (recommended, automatic)

This repo ships with `.github/workflows/deploy.yml`. After pushing:

1. Push the project to a GitHub repo on the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source → GitHub
   Actions**.
3. Every push to `main` builds and publishes automatically. The live URL appears
   in the workflow run and under Settings → Pages.

### Option B — `gh-pages` branch (manual, one command)

```bash
npm run deploy
```

This builds and pushes `dist/` to a `gh-pages` branch. Then set **Settings →
Pages → Source → Deploy from a branch → `gh-pages` / root**.

> The build uses a **relative base path** (`base: "./"` in `vite.config.js`), so
> it works at `https://USER.github.io/REPO/` without editing the repo name. If
> you later attach a custom domain or serve from the root, it still works.

## Project structure

```
.
├── .github/workflows/deploy.yml   # GitHub Pages CI
├── index.html                     # entry; loads Noto Serif/Sans SC fonts
├── package.json
├── vite.config.js                 # base: "./"
├── src
│   ├── App.jsx                    # entire app: question bank, scoring, UI
│   ├── main.jsx                   # React root
│   └── index.css                  # minimal reset + page background
├── LICENSE
└── README.md
```

## Customising the assessment

All content lives in `src/App.jsx`:

- **`QUESTIONS`** — the 35-item bank. Each item: `subject`, `d` (difficulty
  1–3, also used as the score weight), `apt` (the ability it measures), `q`,
  `options`, `answer` (0-based index), `note` (shown in the per-question
  review). Add or edit items here.
- **`SUBJECTS`** — subject list, group (文科 / 理科 / 语言), and display order.
- **`FIRST_STEP`** — the "start here" suggestion shown per subject in results.
- **`levelOf` / `score` / `buildInsight`** — scoring bands and the logic that
  generates the recommendation. Thresholds (扎实 ≥ 70%, 基础 ≥ 40%) are here.

Scores are difficulty-weighted, so harder questions count for more. The
recommendation engine picks the strongest 文科 and 理科 subject as immediate
starting points and flags weak "gateway" subjects (数学 / 语文 / 英语) as
priorities — change the `gateways` array in `buildInsight` to adjust.

## License

MIT — see [LICENSE](./LICENSE).
