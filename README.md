<div align="center">

# ✦ Preact Access Log Analyzer

**A client-side Nginx/Apache access log parser powered by Web Workers and the File API.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Web Workers](https://img.shields.io/badge/Web_Workers-000000?style=for-the-badge&logo=javascript&logoColor=ffffff)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)
![Vercel](https://img.shields.io/badge/Vercel-ready-000000?style=for-the-badge&logo=vercel&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Gigabyte-Scale Parsing:** Utilizes the HTML5 File API and `Blob.slice()` to read large `access.log` files in small chunks, preventing browser memory exhaustion.
- **Non-Blocking UI:** Heavy Regex processing and log aggregation are offloaded to a dedicated Web Worker, ensuring the UI (progress bars, animations) runs at a buttery smooth 60fps.
- **Zero Backend:** Log files are never uploaded to a server. All parsing, IP aggregation, and error counting happen directly on your local device.
- **Interactive UI:** Smooth transitions and Tailwind-powered grid dashboards to visualize HTTP methods, top IP addresses, and status codes.

## 🧱 Project Structure

```text
src/
|-- main.tsx           # Entry point
|-- app.tsx            # Main dashboard and Drag&Drop UI
`-- worker.ts          # Web Worker logic for chunked File reading and parsing
```

## 🛠️ Tech Stack

- Preact 10 with Vite 6
- Web Workers API
- File API
- Tailwind CSS 4 for styling
- `lucide-preact` for iconography

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. You can use the "Load Sample Log" button to instantly test the UI using the provided dummy log file.

## 🔌 Extension Notes & Nuances

- **NOTE: Parsing Regex & Accuracy:** The current Regex inside `worker.ts` is optimized for standard Nginx/Apache "Combined" log formats. However, log parsing accuracy is not guaranteed to be 100% and is considered a work in progress. Custom log formats (like JSON logs or heavily modified HAProxy logs) or unexpected anomalies in the log structure will require adjusting the Regex logic in the worker.
- **NOTE: Worker Path Resolution:** Because the project uses Vite, the Web Worker is instantiated using `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })`. This is the modern, standard way to handle workers in ES modules and Vite automatically bundles it appropriately for production.

## 🧪 Build & Checks

```bash
npm run build
npm run preview
```

## 🌐 Vercel Deployment

The repository includes a highly optimized `vercel.json` for Vite static deployment.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
