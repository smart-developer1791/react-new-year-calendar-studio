<div align="center">

# 🎁 New Year Calendar Studio

**Create a holiday calendar with doors that open on scheduled dates**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![MIT License](https://img.shields.io/badge/License-MIT-F0D19A?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Highlights

- A twelve-door starter calendar that runs from December 21 through New Year’s Day.
- Up to 24 editable doors with a title, message, symbol, optional link, and individual unlock date.
- Calendar dates in the visitor’s time zone or a chosen IANA time zone.
- Three palettes, a winter lodge cover, and support for custom photos.
- A date simulator, narrow preview, keyboard navigation, and reduced motion.
- Browser drafts, editable project JSON, and a standalone JavaScript export with artwork and settings included.

## 🗝️ Design and preview

1. Open **Calendar** to set the title, start date, number of doors, and time zone. The default schedule assigns one door to each calendar date.
2. Open **Doors**, select a window, and write its message. Add a custom unlock date to move that door. Open **Optional link** to add a destination on your site or elsewhere.
3. In **Style**, choose **Evergreen**, **Blue Hour**, or **Candlelight**. Upload a JPEG, PNG, WebP, or AVIF up to 12 MB to replace the cover. The studio scales and compresses the image for export.
4. Pick a **Preview date** and open the available doors. Switch to **Phone preview** to see how the calendar fits a narrow container. **Clear preview progress** clears the simulated openings.
5. Use **Project → Download project JSON** to save an editable copy.

The published calendar unlocks each door at the start of its date in the configured time zone. Available doors stay openable after their date. Use `local` for the visitor’s time zone or an IANA zone such as `Asia/Tokyo`. Preview dates affect the editor session. [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts)

## 🧩 Add the calendar to a website

Choose **Export code → Download JS**, upload `new-year-calendar.js`, and paste the generated snippet in a template or custom HTML field that allows scripts.

```html
<div id="new-year-calendar"></div>
<script defer src="/assets/new-year-calendar.js"
  data-target="#new-year-calendar"></script>
```

The script includes the artwork, font, and calendar settings. It works in any page that can load it. Try the [plain HTML demo](public/embed-demo.html) to see the calendar using the current date.

Use distinct element IDs or `data-calendar-id` values for multiple calendars on one site. Visitor openings are stored in that browser, scoped to the calendar and its door dates. The calendar exposes a bubbling `new-year-calendar:open` event from its host element with the door number and unlock date.

With a nonce-based Content Security Policy, the stylesheet uses the nonce on the script tag. The embedded artwork and font use data URLs. All door content is included in the exported file. The date gate controls when it appears in the browser interface.

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Editor | React 19, TypeScript 5.9, Lucide React, CSS |
| Embed | Standalone JavaScript, Shadow DOM, CSS container queries, native dialog |
| Scheduling | ISO calendar dates, Intl.DateTimeFormat, IANA time zones |
| Projects | Browser localStorage, downloadable JSON and JavaScript |
| Build | Vite 8, npm, Node.js 24.14.0 |
| Hosting | Netlify or Cloudflare Pages |

## 🧱 Architecture

The editor and standalone script mount the same calendar. Each door uses a civil date in the selected time zone. The published calendar recalculates the date on visibility changes and while its page stays open. Native dialogs reveal door content with a keyboard-accessible close action. CSS container queries adapt the grid to the available space. [MDN Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM)

Vite builds the React studio and the standalone library. The export writes the project into the library’s startup configuration. [Vite library mode](https://vite.dev/guide/build#library-mode)

## 🗂️ Project Structure

```text
react-new-year-calendar-studio/
├── public/
│   ├── embed-demo.html
│   └── fonts/
├── src/
│   ├── calendar/         # Date rules, cover art, widget, and standalone entry
│   ├── studio/           # Projects, image optimization, and script export
│   ├── ui/               # Inspector, preview, and dialogs
│   ├── App.tsx
│   └── index.css
├── .node-version
├── netlify.toml
├── wrangler.jsonc
└── vite.config.ts
```

## 🚀 Local Development

Use the Node.js version in [.node-version](.node-version).

```bash
npm ci
npm run dev
```

`npm run typecheck` checks TypeScript. `npm run build` generates `dist/`, including the studio, demo, and `new-year-calendar.js`. `npm run preview` serves the production output.

## 🌐 Deployment

### Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

Import the GitHub repository and select the production branch.

| Netlify setting | Value |
| --- | --- |
| Base directory | Leave blank for a standalone repository. Set `react-new-year-calendar-studio` for a nested project. |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Node.js | `24.14.0` from `.node-version` |

The repository includes [netlify.toml](netlify.toml). [Netlify Vite guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

### Cloudflare Pages

[![Open Cloudflare Pages](https://img.shields.io/badge/Deploy_to_Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/?to=/:account/workers-and-pages)

Choose **Create application** → **Continue to Pages** → **Import an existing Git repository**, then select the repository and production branch.

| Pages setting | Value |
| --- | --- |
| Framework preset | React (Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Leave blank for a standalone repository. Set `react-new-year-calendar-studio` for a nested project. |

Choose **Save and Deploy**. The output directory is also configured in [wrangler.jsonc](wrangler.jsonc). [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)

## 🖼️ Artwork

The cover was made with the built-in ImageGen tool and saved as [winter-lodge.webp](src/calendar/winter-lodge.webp).

<details>
<summary>Cover generation prompt</summary>

> Create a single landscape 3:2 premium photoreal editorial cover for a winter countdown calendar. A timeless timber lodge viewed across a snowy clearing at blue hour, with warm amber light spilling from its small windows, far enough away to feel intimate, surrounded by fir trees and soft mountain haze. Position the lodge in the upper right third and the horizon around midframe. The whole left half is deep, near-black teal negative space of distant spruce silhouettes for readable ivory type. The lower half is softly lit slate snow with subtle texture. Restrained blue-green and copper color grade, fine photographic grain, believable snow and wood, cinematic low light, luminous and elegant. Image only, no text, numbers, graphics, people, footprints, or frame.

</details>

## 📄 License

The code is [MIT](LICENSE). Dependency notices ship with the build. The standalone script includes the Instrument Serif notice. [Inter license](public/fonts/Inter-LICENSE) · [Instrument Serif license](public/fonts/Instrument-Serif-LICENSE)
