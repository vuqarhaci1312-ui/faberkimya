const API_BASE = import.meta.env.VITE_API_BASE ?? "/api/v1";

/**
 * VITE_DATA_MODE=static olduqda (məs. Vercel) məlumatlar PHP API-dən yox,
 * scripts/export-static-data.mjs ilə yazılmış public/data/*.json fayllarından oxunur.
 * Bu rejimdə forma göndərilməsi mümkün deyil (server yoxdur).
 */
const STATIC = import.meta.env.VITE_DATA_MODE === "static";
const DATA_BASE = `${import.meta.env.BASE_URL}data`;

export type BootstrapResponse = {
  lang: string;
  languages: string[];
  defaultLang: string;
  translations: Record<string, string>;
  categories?: Array<{ slug: string; name: string }>;
  company: Record<string, unknown>;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

const fileCache = new Map<string, Promise<unknown>>();

function loadStatic<T>(file: string): Promise<T> {
  let cached = fileCache.get(file);
  if (!cached) {
    cached = fetch(`${DATA_BASE}/${file}`).then((res) => {
      if (!res.ok) throw new Error(`DATA ${res.status}`);
      return res.json();
    });
    fileCache.set(file, cached);
  }
  return cached as Promise<T>;
}

type StaticProduct = {
  slug: string;
  article?: string;
  name: string;
  categorySlugs?: string[];
};

export function fetchBootstrap(lang: string) {
  if (STATIC) return loadStatic<BootstrapResponse>(`bootstrap.${lang}.json`);
  return request<BootstrapResponse>(`/bootstrap?lang=${encodeURIComponent(lang)}`);
}

export async function fetchProducts(lang: string, params: { category?: string; q?: string; sort?: string } = {}) {
  if (STATIC) {
    const { items } = await loadStatic<{ items: StaticProduct[] }>(`products.${lang}.json`);
    let result = items;
    if (params.category) {
      const category = params.category;
      result = result.filter((p) => p.categorySlugs?.includes(category));
    }
    if (params.q) {
      const q = params.q.toLocaleLowerCase();
      result = result.filter((p) => [p.name, p.article, p.slug].some((v) => String(v ?? "").toLocaleLowerCase().includes(q)));
    }
    const direction = params.sort === "name-desc" ? -1 : 1;
    result = [...result].sort((a, b) => direction * a.name.localeCompare(b.name, lang));
    return { items: result as unknown[] };
  }
  const query = new URLSearchParams({ lang, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v != null)) });
  return request<{ items: unknown[] }>(`/products?${query}`);
}

export async function fetchProduct(lang: string, slug: string) {
  if (STATIC) {
    const details = await loadStatic<Record<string, unknown>>(`products-detail.${lang}.json`);
    if (!details[slug]) throw new Error("API 404");
    return { item: details[slug] };
  }
  return request<{ item: unknown }>(`/products/${encodeURIComponent(slug)}?lang=${encodeURIComponent(lang)}`);
}

export function fetchNews(lang: string) {
  if (STATIC) return loadStatic<{ items: unknown[] }>(`news.${lang}.json`);
  return request<{ items: unknown[] }>(`/news?lang=${encodeURIComponent(lang)}`);
}

export async function fetchNewsItem(lang: string, slug: string) {
  if (STATIC) {
    const details = await loadStatic<Record<string, unknown>>(`news-detail.${lang}.json`);
    if (!details[slug]) throw new Error("API 404");
    return { item: details[slug] };
  }
  return request<{ item: unknown }>(`/news/${encodeURIComponent(slug)}?lang=${encodeURIComponent(lang)}`);
}

export function fetchCatalogs(lang: string) {
  if (STATIC) return loadStatic<{ items: unknown[] }>(`catalogs.${lang}.json`);
  return request<{ items: unknown[] }>(`/catalogs?lang=${encodeURIComponent(lang)}`);
}

export async function submitForm(formKey: string, lang: string, payload: Record<string, unknown>) {
  if (STATIC) {
    throw new Error("Forma göndərilməsi yalnız canlı serverdə mümkündür");
  }
  const idempotency = crypto.randomUUID();
  return request<{ ok: boolean }>(`/forms/${encodeURIComponent(formKey)}?lang=${encodeURIComponent(lang)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Idempotency-Key": idempotency },
    body: JSON.stringify({ ...payload, idempotency_key: idempotency, page: window.location.pathname, lang }),
  });
}

export type Certificate = {
  id: number;
  title: string;
  image: string;
  width: number;
  height: number;
};

export function fetchCertificates() {
  if (STATIC) return loadStatic<{ items: Certificate[] }>(`certificates.json`);
  return request<{ items: Certificate[] }>(`/certificates`);
}

export type Partner = {
  id: number;
  name: string;
  logo: string;
};

export function fetchPartners() {
  if (STATIC) return loadStatic<{ items: Partner[] }>(`partners.json`);
  return request<{ items: Partner[] }>(`/partners`);
}
