/**
 * يولّد sitemap.xml وملف robots.txt بعد البناء.
 *
 * يحتاج متغيّر البيئة SITE_URL (مثال: https://ruqyah.example.com).
 * إن لم يكن مضبوطًا يتخطّى التوليد بهدوء حتى لا يفشل البناء.
 *
 * التشغيل: node scripts/gen-sitemap.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const dist = resolve(root, "dist");

const SITE_URL = (process.env.SITE_URL ?? process.env.PUBLIC_SITE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");

const ROUTES = [
  { path: "/", changefreq: "monthly", priority: "1.0" },
  { path: "/text", changefreq: "monthly", priority: "0.9" },
  { path: "/duas", changefreq: "monthly", priority: "0.8" },
  { path: "/about", changefreq: "yearly", priority: "0.5" },
];

if (!SITE_URL) {
  console.warn("⚠️  SITE_URL غير مضبوط — تخطّي توليد sitemap.xml وrobots.txt الديناميكي.");
  console.warn("    اضبطه عند النشر: SITE_URL=https://your-domain.com");
  process.exit(0);
}

if (!/^https?:\/\//.test(SITE_URL)) {
  console.error(`❌ SITE_URL يجب أن يبدأ بـ https:// أو http:// (القيمة الحالية: ${SITE_URL})`);
  process.exit(1);
}

const lastmod = new Date().toISOString().slice(0, 10);

const urlEntries = ROUTES.map(
  (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
).join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

await mkdir(dist, { recursive: true });
await writeFile(resolve(dist, "sitemap.xml"), sitemap, "utf8");
await writeFile(resolve(dist, "robots.txt"), robots, "utf8");

console.log(`✅ sitemap.xml (${ROUTES.length} صفحات) وrobots.txt — ${SITE_URL}`);
