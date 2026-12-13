// Build-time static pages for crawlers.
// The app is a client-side SPA, so the served HTML has an empty <div id="root">.
// Crawlers (AdSense review, search engines) then see almost no content.
// After `vite build`, this writes dist/<route>/index.html for the content routes,
// each with its own title/description/canonical and the real text inside #root.
// React's createRoot().render() replaces that markup as soon as the app mounts.
import fs from "fs";
import path from "path";
import type { Plugin } from "vite";
import { guides, type Guide } from "./src/content/guides";
import { faqs } from "./src/content/faq";

const SITE = "https://origames.lovable.app";

// English strings from the app's translation table, read as text so the
// config does not have to import React code.
const translations = (): Record<string, string> => {
  const src = fs.readFileSync(path.resolve(__dirname, "src/contexts/LanguageContext.tsx"), "utf8");
  const out: Record<string, string> = {};
  for (const m of src.matchAll(/^\s*"([\w.-]+)":\s*\{\s*en:\s*"((?:[^"\\]|\\.)*)"/gm)) {
    try {
      out[m[1]] = JSON.parse(`"${m[2]}"`);
    } catch {
      // skip an entry that is not a plain string literal
    }
  }
  return out;
};

// Pulls the headings, paragraphs and list items out of a page component's JSX,
// with t("key") calls replaced by their English text.
const pageText = (file: string, tr: Record<string, string>) => {
  let src = fs.readFileSync(path.resolve(__dirname, file), "utf8");
  src = src.slice(src.indexOf("return ("));
  src = src.replace(/\{\s*t\("([^"]+)"\)\s*\}/g, (_, k: string) => esc(tr[k] ?? ""));
  const parts: string[] = [];
  for (const m of src.matchAll(/<(h1|h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/(h1|h2|h3|p|li)>/g)) {
    const text = m[2]
      .replace(/<a\b[^>]*?href="([^"]+)"[^>]*>/g, "\u0000$1\u0001")
      .replace(/<\/a>/g, "\u0002")
      .replace(/<[^>]*>/g, " ")
      .replace(/\u0000([^\u0001]*)\u0001/g, '<a href="$1">')
      .replace(/\u0002/g, "</a>")
      .replace(/\{"\s*"\}/g, " ")
      .replace(/\{[^{}]*\}/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) parts.push(`<${m[1]}>${text}</${m[1]}>`);
  }
  return parts.join("\n");
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const nav = `<nav><a href="/">Ori Games</a> · <a href="/guides">Game guides</a> · <a href="/faq">FAQ</a> · <a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/privacy-policy">Privacy policy</a> · <a href="/terms">Terms</a></nav>`;

const list = (items: string[], tag = "ul") => `<${tag}>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</${tag}>`;

const guideBody = (g: Guide) => `
<article>
<h1>${esc(g.title)}: how to play, tips and strategy</h1>
<p><strong>${esc(g.tagline)}</strong></p>
<p>Category: ${esc(g.category)} · Updated ${esc(g.updated)} · <a href="${g.playPath}">Play ${esc(g.title)} free</a></p>
${g.intro.map((p) => `<p>${esc(p)}</p>`).join("\n")}
<h2>How to play ${esc(g.title)}</h2>
${list(g.howToPlay, "ol")}
<h2>Tips and strategy</h2>
${list(g.tips)}
<h2>${esc(g.title)} FAQ</h2>
${g.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n")}
<h2>More guides</h2>
<ul>${guides.filter((o) => o.slug !== g.slug).map((o) => `<li><a href="/guides/${o.slug}">${esc(o.title)}</a></li>`).join("")}</ul>
</article>`;

const gameList = () =>
  `<ul>${guides
    .map((g) => `<li><a href="${g.playPath}">${esc(g.title)}</a> (${esc(g.category)}): ${esc(g.tagline)} <a href="/guides/${g.slug}">Read the guide</a></li>`)
    .join("")}</ul>`;

type Page = { route: string; title: string; description: string; body: string };

// Game routes get their own short page (not a copy of the guide) linking to the guide.
const gameBody = (g: Guide) => `
<article>
<h1>Play ${esc(g.title)} free online</h1>
<p><strong>${esc(g.tagline)}</strong></p>
<p>${esc(g.intro[0])}</p>
<h2>Quick start</h2>
${list(g.howToPlay.slice(0, 3), "ol")}
<p>No download needed: ${esc(g.title)} runs in the browser on phone, tablet and desktop. For full rules, strategy and answers to common questions, read the <a href="/guides/${g.slug}">complete ${esc(g.title)} guide</a>.</p>
<h2>More games on Ori Games</h2>
<ul>${guides
  .filter((o) => o.slug !== g.slug)
  .slice(0, 6)
  .map((o) => `<li><a href="${o.playPath}">${esc(o.title)}</a>: ${esc(o.tagline)}</li>`)
  .join("")}</ul>
</article>`;

const pages = (): Page[] => {
  const tr = translations();
  return [
  {
    route: "/about",
    title: "About Ori Games",
    description: "What Ori Games is: a free, family-friendly portal of original browser games in 20 languages.",
    body: pageText("src/pages/About.tsx", tr),
  },
  {
    route: "/contact",
    title: "Contact Ori Games",
    description: "Get in touch with the Ori Games team: questions, feedback, bug reports and partnership requests.",
    body: pageText("src/pages/ContactUs.tsx", tr),
  },
  {
    route: "/privacy-policy",
    title: "Privacy Policy — Ori Games",
    description: "How Ori Games collects, uses and protects your data, including cookies and advertising.",
    body: pageText("src/pages/PrivacyPolicy.tsx", tr),
  },
  {
    route: "/terms",
    title: "Terms of Service — Ori Games",
    description: "The terms that apply when you use Ori Games.",
    body: pageText("src/pages/TermsOfService.tsx", tr),
  },
  {
    route: "/",
    title: "Ori Games — Free Online Multiplayer Games for Everyone",
    description:
      "Ori Games is a free portal of original browser games: social deduction, missile defense, geography, rhythm, racing, merging and word puzzles. Play solo or with friends, no install required.",
    body: `<h1>Ori Games: free browser games for everyone</h1>
<p>Ori Games is an independent portal of original games that run directly in your browser on phone, tablet and desktop. No download, no install. Play solo or with friends, in 20 languages.</p>
<h2>Games</h2>${gameList()}
<h2>Frequently asked questions</h2>
${faqs.slice(0, 4).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n")}
<p><a href="/faq">All questions</a> · <a href="/guides">All game guides</a></p>`,
  },
  {
    route: "/guides",
    title: "Game Guides — How to Play Every Ori Games Title",
    description: "Rules, tips and strategy for every game on Ori Games: Iron Dome, Fake It Fast, CityFind, Word Ladder, Daily Trivia and more.",
    body: `<h1>Game guides</h1><p>Rules, tips and strategy for every game on Ori Games.</p>
<ul>${guides.map((g) => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a>: ${esc(g.tagline)}</li>`).join("")}</ul>`,
  },
  {
    route: "/faq",
    title: "FAQ — Ori Games",
    description: "Answers to common questions about Ori Games: accounts, progress, languages, multiplayer rooms and privacy.",
    body: `<h1>Frequently asked questions</h1>${faqs.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join("\n")}`,
  },
  ...guides.map((g) => ({
    route: `/guides/${g.slug}`,
    title: `${g.title} Guide — How to Play, Tips and Strategy | Ori Games`,
    description: g.tagline,
    body: guideBody(g),
  })),
  // The game routes themselves get their guide text too, so a crawler
  // landing on /iron-dome sees what the game is rather than an empty page.
  ...guides
    .filter((g) => g.playPath !== "/")
    .map((g) => ({
      route: g.playPath,
      title: `${g.title} — Play Free Online | Ori Games`,
      description: g.tagline,
      body: gameBody(g),
    })),
  ];
};

const render = (template: string, p: Page) => {
  const url = SITE + (p.route === "/" ? "/" : p.route);
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(p.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><div style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.6">${nav}${p.body}</div></div>`,
  );
  return html;
};

export const prerender = (): Plugin => {
  let outDir = "dist";
  return {
    name: "ori-prerender",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const templatePath = path.join(outDir, "index.html");
      if (!fs.existsSync(templatePath)) return;
      const template = fs.readFileSync(templatePath, "utf8");
      for (const p of pages()) {
        const file = p.route === "/" ? templatePath : path.join(outDir, p.route.slice(1), "index.html");
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, render(template, p));
      }
    },
  };
};
