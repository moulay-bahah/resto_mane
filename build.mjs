import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(root, "data", "menu.json");
const htmlPath = path.join(root, "index.html");

const data = JSON.parse(await readFile(dataPath, "utf8"));

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const items = data.categories.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.name }))
);

if (items.length === 0) throw new Error("The menu has no items.");

const slugs = new Set();
const missing = [];

for (const item of items) {
  if (slugs.has(item.slug)) throw new Error(`Duplicate image slug: ${item.slug}`);
  slugs.add(item.slug);

  for (const width of [480, 960]) {
    const file = path.join(root, "assets", "images", `${item.slug}-${width}.webp`);
    if (!existsSync(file)) missing.push(path.relative(root, file));
  }
}

for (const width of [900, 1600]) {
  const file = path.join(root, "assets", "images", `hero-${width}.webp`);
  if (!existsSync(file)) missing.push(path.relative(root, file));
}

if (missing.length) {
  throw new Error(`Missing image files:\n- ${missing.join("\n- ")}`);
}

const nav = data.categories
  .map(
    (category) => `      <a class="menu-nav__link" href="#${category.id}">${escapeHtml(
      category.name
    )}</a>`
  )
  .join("\n");

let itemNumber = 0;
const sections = data.categories
  .map((category, categoryIndex) => {
    const cards = category.items
      .map((item) => {
        itemNumber += 1;
        const number = String(itemNumber).padStart(2, "0");
        return `        <li class="item">
          <div class="item__media">
            <a
              class="item__zoom"
              href="assets/images/${item.slug}-960.webp"
              data-lightbox-open
              aria-label="Agrandir la photo : ${escapeHtml(item.name)}"
            >
              <img
                src="assets/images/${item.slug}-960.webp"
                srcset="assets/images/${item.slug}-480.webp 480w, assets/images/${item.slug}-960.webp 960w"
                sizes="(min-width: 981px) 31vw, (min-width: 541px) 44vw, 45vw"
                width="960"
                height="1200"
                loading="lazy"
                decoding="async"
                alt="${escapeHtml(item.alt)}"
              >
            </a>
          </div>
          <div class="item__body">
            <div class="item__meta">
              <span class="item__num" aria-hidden="true">${number}</span>
              <span class="item__price" data-price="${item.price} ${escapeHtml(
          data.currency
        )}">${item.price} <span class="item__currency" aria-hidden="true">${escapeHtml(
          data.currency
        )}</span><span class="sr-only"> ouguiyas mauritaniens</span></span>
            </div>
            <h4 class="item__name">${escapeHtml(item.name)}</h4>
          </div>
        </li>`;
      })
      .join("\n");

    return `      <section class="category" id="${category.id}" aria-labelledby="${category.id}-title">
        <header class="category__head">
          <p class="category__index" aria-hidden="true">${String(categoryIndex + 1).padStart(2, "0")}</p>
          <div class="category__heading">
            <p class="eyebrow">Chapitre ${String(categoryIndex + 1).padStart(2, "0")}</p>
            <h3 id="${category.id}-title">${escapeHtml(category.name)}</h3>
          </div>
          <p class="category__count">${category.items.length} références</p>
        </header>
        <ul class="items" role="list">
${cards}
        </ul>
      </section>`;
  })
  .join("\n");

const menuSchema = {
  "@context": "https://schema.org",
  "@type": "Menu",
  name: "La carte — Maison 7",
  description: "Café de spécialité, Nouakchott. Prix en ouguiyas mauritaniens (mru).",
  inLanguage: "fr",
  hasMenuSection: data.categories.map((category) => ({
    "@type": "MenuSection",
    name: category.name,
    hasMenuItem: category.items.map((item) => ({
      "@type": "MenuItem",
      name: item.name,
      offers: {
        "@type": "Offer",
        price: String(item.price),
        priceCurrency: "MRU",
      },
    })),
  })),
};

const jsonLd = JSON.stringify(menuSchema, null, 2).replaceAll("</", "<\\/");

let html = await readFile(htmlPath, "utf8");

const replaceBlock = (name, content) => {
  const pattern = new RegExp(`<!-- BUILD:${name} -->[\\s\\S]*?<!-- /BUILD:${name} -->`);
  if (!pattern.test(html)) throw new Error(`Missing build block: ${name}`);
  html = html.replace(
    pattern,
    `<!-- BUILD:${name} -->\n${content}\n<!-- /BUILD:${name} -->`
  );
};

replaceBlock("NAV", nav);
replaceBlock("MENU", sections);
html = html.replace(
  /<!-- BUILD:NOTE -->[\s\S]*?<!-- \/BUILD:NOTE -->/g,
  `<!-- BUILD:NOTE -->${escapeHtml(data.note)}<!-- /BUILD:NOTE -->`
);
replaceBlock(
  "JSONLD",
  `  <script type="application/ld+json">\n${jsonLd}\n  </script>`
);

await writeFile(htmlPath, html, "utf8");

console.log(`Built ${items.length} menu items in ${data.categories.length} categories.`);
console.log(`Updated ${path.relative(root, htmlPath)}.`);
