// Canlı API-dən (yerli PHP backend) məlumatların statik snapshot-ını public/data altına yazır.
// Vercel kimi PHP olmayan hostinqdə sayt bu fayllardan oxuyur (VITE_DATA_MODE=static).
// İstifadə: yerli backend və dev server işləyərkən `npm run export:static`.
import { mkdir, writeFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API = process.env.EXPORT_API ?? "http://127.0.0.1:4173/api/v1";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "data");
const enc = encodeURIComponent;

async function get(p) {
  const res = await fetch(API + p);
  if (!res.ok) throw new Error(`${p} -> ${res.status}`);
  return res.json();
}

async function write(name, data) {
  await writeFile(path.join(OUT, name), JSON.stringify(data));
  console.log("yazıldı:", name);
}

// Şəkil yolları (/media/...) public/ altında mövcud olmalıdır; olmayanları xəbərdar edirik.
const mediaRefs = new Set();
function collectMedia(value) {
  if (typeof value === "string") {
    if (value.startsWith("/media/")) mediaRefs.add(value);
  } else if (Array.isArray(value)) {
    value.forEach(collectMedia);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(collectMedia);
  }
}

await mkdir(OUT, { recursive: true });

const boot = await get("/bootstrap?lang=az");
const langs = boot.languages ?? ["az"];

for (const lang of langs) {
  const bootstrap = await get(`/bootstrap?lang=${lang}`);
  delete bootstrap.csrf;
  await write(`bootstrap.${lang}.json`, bootstrap);
  collectMedia(bootstrap);

  const products = (await get(`/products?lang=${lang}`)).items;
  const productDetails = {};
  for (const p of products) {
    productDetails[p.slug] = (await get(`/products/${enc(p.slug)}?lang=${lang}`)).item;
  }
  await write(`products.${lang}.json`, { items: products });
  await write(`products-detail.${lang}.json`, productDetails);
  collectMedia(products);
  collectMedia(productDetails);

  const news = (await get(`/news?lang=${lang}`)).items;
  const newsDetails = {};
  for (const n of news) {
    newsDetails[n.slug] = (await get(`/news/${enc(n.slug)}?lang=${lang}`)).item;
  }
  await write(`news.${lang}.json`, { items: news });
  await write(`news-detail.${lang}.json`, newsDetails);
  collectMedia(news);
  collectMedia(newsDetails);

  const catalogs = (await get(`/catalogs?lang=${lang}`)).items;
  await write(`catalogs.${lang}.json`, { items: catalogs });
  collectMedia(catalogs);
}

const certificates = await get("/certificates");
await write("certificates.json", certificates);
collectMedia(certificates);

const partners = await get("/partners");
await write("partners.json", partners);
collectMedia(partners);

const missing = [];
for (const ref of mediaRefs) {
  try {
    await access(path.join(ROOT, "public", ref), constants.F_OK);
  } catch {
    missing.push(ref);
  }
}
console.log(`Media istinadları: ${mediaRefs.size}, çatışmayan: ${missing.length}`);
for (const ref of missing) console.log("  çatışmır:", ref);
