/* Genera la página de cada idioma y el sitemap a partir de index.html y js/i18n.js.
   Uso: node tools/build-pages.js (después de cambiar index.html o los textos).
   La raíz es la página en inglés, que además detecta el idioma del visitante. */
const fs = require("fs"),
  path = require("path"),
  vm = require("vm");

const ROOT = path.join(__dirname, ".."),
  SITE = "https://samueleitorme.github.io/buzz-buzzers-test/",
  LOCALES = { es: "es_ES", en: "en_US", fr: "fr_FR", de: "de_DE", it: "it_IT", pt: "pt_PT" };
const T = vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/i18n.js"), "utf8") + ";LANGUAGES"),
  langs = Object.keys(T);
const url = (l) => SITE + (l === "en" ? "" : l + "/");
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const alternates = [...langs.map((l) => [l, url(l)]), ["x-default", SITE]];

function head(l) {
  const { title, desc } = T[l],
    image = `${SITE}media/share_${l === "es" ? "es" : "en"}.jpg`;
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Buzz! Controller Tester",
    alternateName: "Buzz Buzzers Test",
    url: url(l),
    description: desc,
    inLanguage: l,
    image,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    license: "https://www.gnu.org/licenses/gpl-3.0.html",
    author: { "@type": "Person", name: "samueleitorme", url: "https://samueleitor.me/" },
    sameAs: "https://github.com/samueleitorme/buzz-buzzers-test",
  };
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url(l)}" />`,
    ...alternates.map(([k, u]) => `<link rel="alternate" hreflang="${k}" href="${u}" />`),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Buzz! Controller Tester" />`,
    `<meta property="og:locale" content="${LOCALES[l] || l}" />`,
    `<meta property="og:url" content="${url(l)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1280" />`,
    `<meta property="og:image:height" content="640" />`,
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`,
  ]
    .map((s) => "    " + s + "\n")
    .join("");
}

const source = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
for (const l of langs) {
  let html = source
    .replace(/<html[^>]*>/, l === "en" ? `<html lang="en">` : `<html lang="${l}" data-page="${l}">`)
    .replace(/( *<!-- seo -->\n)[\s\S]*?( *<!-- \/seo -->)/, (_, a, b) => a + head(l) + b)
    /* textos ya escritos en el HTML, para buscadores que no ejecutan JavaScript */
    .replace(/(data-t="(\w+)"[^>]*>)[^<]*(<\/)/g, (_, a, k, b) => a + esc(T[l][k]) + b);
  if (l !== "en")
    html = html
      .replace(/(href|src)="\.\//g, '$1="../')
      .replace("<!doctype html>\n", "<!doctype html>\n<!-- Generado por tools/build-pages.js: edita index.html -->\n");
  const dir = l === "en" ? ROOT : path.join(ROOT, l);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs
  .map(
    (l) => `  <url>
    <loc>${url(l)}</loc>
${alternates.map(([k, u]) => `    <xhtml:link rel="alternate" hreflang="${k}" href="${u}" />`).join("\n")}
  </url>`,
  )
  .join("\n")}
</urlset>
`,
);
