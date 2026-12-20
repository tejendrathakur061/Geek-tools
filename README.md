<div align="center">

# ✦ GeekTools

### The tools you need. Nothing you don't.

**62 free, private, browser-based utilities for PDFs, images, code, text, and everyday work.**

No uploads. No signup. No paywalls. Everything runs on your device.

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[![Tools](https://img.shields.io/badge/tools-62-4f46e5?style=flat-square)](#-tool-catalog)
[![Privacy](https://img.shields.io/badge/files_processed-locally-22c55e?style=flat-square)](#-privacy-by-design)
[![PWA](https://img.shields.io/badge/PWA-offline_ready-7c3aed?style=flat-square)](#-highlights)
[![Deploy](https://img.shields.io/badge/deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](#-deployment)

[**Live Site**](https://geektools.vercel.app) · [**Tool Catalog**](#-tool-catalog) · [**Getting Started**](#-getting-started) · [**Add a Tool**](#-adding-a-new-tool)

</div>

---

## 📖 About

**GeekTools** is a modern collection of 62 everyday utilities that run fully in the browser. Files never leave the device. There is no account system, no upload step, and no usage limit.

The app is built for speed and polish: static-generated tool pages, dynamic code splitting per tool, a command palette (`Ctrl/⌘ + K`), a keyboard shortcuts panel, dark mode, a responsive mega-menu navbar, and installable PWA support with offline fallback.

---

## ✨ Highlights

| | Feature | Details |
|---|---|---|
| 🔒 | **100% client-side processing** | PDFs, images, and text are handled with browser APIs and WASM. Nothing is uploaded. |
| ⚡ | **Dynamic tool loading** | Each tool loads on demand, so the first page stays light. |
| 🎨 | **Polished UI** | Tailwind CSS v4, Base UI primitives, Lucide icons, Poppins font, light and dark themes. |
| 🔍 | **Command palette** | Press `⌘K` / `Ctrl+K` to search and jump to any tool. |
| ⌨️ | **Keyboard shortcuts** | Press `?` for the shortcut guide. |
| 🧭 | **Mega-menu navigation** | Category menus list every tool, with a full mobile sheet menu. |
| 📱 | **Responsive** | Designed for mobile, tablet, and desktop. |
| 📦 | **PWA** | Installable with a web app manifest, service worker, and offline support. |
| 🚀 | **SEO ready** | Metadata, Open Graph, sitemap, robots, and JSON-LD structured data. |
| ♿ | **Accessible** | Semantic landmarks, focus rings, skip link, ARIA labels, and reduced-motion support. |
| 🔔 | **Feedback built in** | Users can send bug reports and ideas from the footer (delivered by Resend). |

---

## 🧰 Tool Catalog

62 tools across 6 categories.

<details open>
<summary><strong>📄 PDF Tools (6)</strong></summary>

- Merge PDF
- Split PDF
- Compress PDF
- PDF to Images
- Images to PDF
- JPG to PDF

</details>

<details open>
<summary><strong>🖼 Image Tools (8)</strong></summary>

- Image Compressor
- Image Resizer
- Image Cropper
- Image Converter
- Image Metadata Viewer
- Background Remover
- Steganography
- Favicon Generator

</details>

<details open>
<summary><strong>💻 Developer Tools (24)</strong></summary>

- JSON Formatter
- Base64 Encoder
- UUID Generator
- URL Encoder
- Hash Generator
- JWT Decoder
- Regex Tester
- Timestamp Converter
- JSON to TypeScript
- YAML ↔ JSON
- SQL Formatter
- Cron Parser
- HTML Entity Encoder/Decoder
- JSON Escape/Unescape
- Text Encryption
- CSV ↔ JSON Converter
- HTML & CSS Minifier
- CIDR Subnet Calculator
- Chmod Calculator
- cURL to Fetch
- Number Base Converter
- URL Parser
- HTTP Status Codes
- `.gitignore` Generator

</details>

<details open>
<summary><strong>📝 Text Tools (6)</strong></summary>

- Word Counter
- Case Converter
- Text Diff
- Markdown Editor
- Remove Duplicate Lines
- Lorem Ipsum Generator

</details>

<details open>
<summary><strong>📅 Productivity (7)</strong></summary>

- Scientific Calculator
- Percentage Calculator
- Unit Converter
- Age Calculator
- Pomodoro Timer
- Time Zone Converter
- Date Difference Calculator

</details>

<details open>
<summary><strong>🧩 Utilities & Generators (11)</strong></summary>

- Password Generator
- QR Code Generator
- Color Picker
- Random Number Generator
- Color Converter
- Random Data Generator
- Password Strength Checker
- Slug Generator
- Barcode Generator
- CSS Gradient Generator
- Color Contrast Checker

</details>

---

## 🎯 Privacy by Design

- **Files stay on your device.** PDF, image, and text tools use browser APIs such as Canvas, `pdf-lib`, `pdfjs-dist`, and Web Crypto. There is no upload endpoint.
- **No tracking, no accounts.** The app does not ask for a login or personal data.
- **One exception, clearly marked:** the footer feedback form sends your message to the site owner through a server route (`/api/feedback`) using Resend. The form is optional and includes your tool path and an optional email address.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router, Turbopack) |
| UI runtime | [React 19](https://react.dev), TypeScript 5 |
| Styling | [Tailwind CSS v4](https://tailwindcss.com), `@tailwindcss/typography` |
| Components | [Base UI](https://base-ui.com) (`@base-ui/react`), shadcn-style wrappers, `cmdk` |
| Icons & font | [Lucide](https://lucide.dev), Poppins via `next/font` |
| Theme | `next-themes` (light / dark) |
| PDF | `pdf-lib`, `pdfjs-dist` (worker copied on install) |
| Images | `browser-image-compression`, `react-easy-crop`, `exifr`, `@imgly/background-removal` |
| Text & code | `diff`, `marked`, `dompurify`, `js-yaml`, `mathjs` |
| Generators | `qrcode`, `jsbarcode`, `jszip`, `js-md5`, `check-password-strength` |
| Feedback | [Resend](https://resend.com) + Next.js Route Handler |
| Notifications | `sonner` |

---

## 📂 Project Structure

```text
geektools/
├─ app/
│  ├─ api/feedback/          # Feedback endpoint (Resend)
│  ├─ tools/
│  │  ├─ page.tsx            # All tools
│  │  └─ [category]/[slug]/  # Category and tool pages (static generated)
│  ├─ about/ contact/ privacy/ terms/
│  ├─ layout.tsx             # Root layout: navbar, footer, providers
│  ├─ manifest.ts            # PWA manifest
│  ├─ robots.ts, sitemap.ts  # SEO routes
│  └─ globals.css            # Design tokens, light + dark themes
├─ components/
│  ├─ layout/                # Navbar, footer, feedback, shortcuts dialog
│  ├─ search/                # Command palette provider and dialog
│  ├─ tools/                 # Tool components by category + shared UI
│  └─ ui/                    # Button, dialog, dropdown, sheet, kbd
├─ lib/
│  ├─ tools/
│  │  ├─ categories.ts       # Category definitions
│  │  ├─ catalog.ts          # Tool metadata (no components)
│  │  ├─ registry.ts         # Dynamic component loaders per tool
│  │  └─ types.ts
│  ├─ hooks/ stores/ utils/ validations/
├─ public/
│  ├─ sw.js                  # Service worker
│  └─ pdf.worker.min.mjs     # Copied from pdfjs-dist by postinstall
└─ scripts/copy-pdf-worker.mjs
```

---

## 🚀 Getting Started

### Requirements

- **Node.js 18.18+** (Node 20 LTS recommended)
- **npm** (or pnpm / yarn / bun)

### 1. Install

```bash
git clone https://github.com/tejendrathakur061/Geek-tools.git
cd Geek-tools/geektools
npm install
```

`npm install` runs a `postinstall` script that copies the PDF.js worker into `public/`.

### 2. Configure environment variables (optional)

```bash
cp .env.local.example .env.local
```

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL for metadata and sitemap. Defaults to `https://geektools.vercel.app`. |
| `RESEND_API_KEY` | For feedback | Resend API key used by `/api/feedback`. |
| `FEEDBACK_TO_EMAIL` | For feedback | Where feedback messages are delivered. |
| `RESEND_FROM_EMAIL` | For feedback | Verified sender address for Resend. |

The app runs fine without these values. Only the feedback form needs them.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build for production

```bash
npm run build
npm run start
```

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server with Turbopack. |
| `npm run build` | Create a production build (runs `prebuild` worker copy first). |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run format` | Format all files with Prettier. |
| `npm run format:check` | Check formatting without writing. |
| `npm run setup:worker` | Copy the PDF.js worker into `public/` manually. |

---

## ➕ Adding a New Tool

1. **Add metadata** in `lib/tools/catalog.ts`:
   name, slug, category, description, keywords, icon, and optionally `popular: true`.
2. **Build the component** in `components/tools/<category>/` as a client component.
3. **Register the loader** in `lib/tools/registry.ts` with a dynamic `import()`.

The category page, search, command palette, and navbar menu update automatically. Tool detail links stay unprefetched so package weight grows only when a tool opens.

---

## ☁️ Deployment

The project is ready for [Vercel](https://vercel.com/new):

1. Import the repository and set the **root directory** to `geektools`.
2. Add the environment variables from the table above (at minimum the Resend values for feedback).
3. Deploy. The build generates all 85 pages, including 62 static tool pages.

---

## 🤝 Contributing

Ideas and fixes are welcome.

1. Fork the repo and create a branch: `git checkout -b feat/my-tool`.
2. Follow the existing tool pattern and design tokens.
3. Run `npm run lint` and `npm run build` before you open a pull request.
4. Describe what changed and why.

---

<div align="center">

**Built with Next.js, React, TypeScript, and Tailwind CSS.**

If GeekTools saves you time, give the repo a ⭐

[Back to top](#-geektools)

</div>
