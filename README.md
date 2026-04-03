# Web Researcher — AI Research Lab

A local-first AI research assistant. Enter any topic, get live web search results synthesized into a structured markdown report — all running on your machine, no API keys needed.

**Stack:** React + TypeScript (Vite) · Ollama (local LLM) · DuckDuckGo Instant Answer API

---

## Prerequisites

### 1. Install Ollama

Download and install from [ollama.com](https://ollama.com).

### 2. Pull the default model

```bash
ollama pull llama3.2
```

> You can pull other models too — they'll appear automatically in the model selector dropdown.

### 3. Start Ollama (if not already running)

```bash
ollama serve
```

Ollama must be running at `http://localhost:11434` while you use the app.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## How It Works

1. **Enter a topic** — type any research question into the search bar
2. **Choose depth** — Quick Overview (3–5 sections) or Deep Dive (6–10 sections)
3. **Select a model** — dropdown is auto-populated from your local Ollama installation
4. **Hit Research** — the app:
   - Sends your query to the DuckDuckGo Instant Answer API (via Vite proxy, no CORS issues)
   - Extracts titles, snippets, and URLs from the top results
   - Feeds them into your local Ollama model as context
   - Streams the structured markdown report back in real time

---

## Features

- **Streaming output** — report appears token by token as Ollama generates it
- **Markdown rendering** — full GFM support (tables, code blocks, lists)
- **Collapsible sources panel** — see exactly what search results were used as context
- **Export to PDF** — uses `window.print()` with print CSS that hides all UI chrome
- **Model switcher** — switch between any model you have installed in Ollama
- **No backend, no API keys** — fully frontend, fully local

---

## Architecture

```
web-researcher/
├── src/
│   ├── App.tsx                  ← State management + orchestration
│   ├── components/
│   │   ├── SearchBar.tsx        ← Topic input
│   │   ├── DepthToggle.tsx      ← Quick / Deep mode selector
│   │   ├── ModelSelector.tsx    ← Ollama model dropdown
│   │   ├── ReportDisplay.tsx    ← Streaming markdown renderer
│   │   └── SourcesPanel.tsx     ← Collapsible search context viewer
│   ├── lib/
│   │   ├── ollama.ts            ← Ollama API + streaming generator
│   │   └── search.ts            ← DuckDuckGo fetch + result parsing
│   └── index.css                ← Full design system (no Tailwind dep)
├── vite.config.ts               ← Proxy: /ddg-api → api.duckduckgo.com
└── index.html
```

---

## CORS / Proxy Note

DuckDuckGo's API doesn't send CORS headers, so direct browser fetches are blocked. The Vite dev server is configured to proxy `/ddg-api/*` to `https://api.duckduckgo.com` — this works transparently in development.

For production builds, you'd need a small server-side proxy (Nginx, Cloudflare Worker, Vercel Edge Function, etc.).

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Could not connect to Ollama" | Run `ollama serve` in a terminal |
| Model not in dropdown | Run `ollama pull <model-name>` |
| Empty search results | DuckDuckGo Instant Answers API has limited coverage — Ollama will fall back to its training data |
| PDF export cuts off | Use Chrome or Edge for best print results |

---

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. Remember to set up a server-side proxy for the DuckDuckGo API in production.
