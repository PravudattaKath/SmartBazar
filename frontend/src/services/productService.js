import api from "./api";

export const CATALOG_ONLY = import.meta.env.VITE_CATALOG_ONLY === "true";

let catalogRequest;
function withPageAssets(product) {
  const resolve = (path) => path?.startsWith("/") ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
  const images = (product.images || []).map(resolve);
  return { ...product, images, image: resolve(product.image) || images[0] || null };
}
async function loadStaticCatalog() {
  if (!catalogRequest) {
    catalogRequest = fetch(`${import.meta.env.BASE_URL}data/products.json`).then((response) => {
      if (!response.ok) throw new Error("The static product catalog could not be loaded.");
      return response.json().then((products) => products.map(withPageAssets));
    });
  }
  return catalogRequest;
}

function matchesQuery(product, query = "") {
  if (!query) return true;
  const normalized = query.toLowerCase();
  return [product.name, product.brand, product.category_name, ...(product.tags || [])]
    .filter(Boolean)
    .some((value) => value.toLowerCase().includes(normalized));
}

async function staticList(params = {}) {
  let products = (await loadStaticCatalog()).map((product) => ({ ...product, image: product.image || product.images?.[0] || null }));
  if (params.q) products = products.filter((product) => matchesQuery(product, params.q));
  if (params.category) products = products.filter((product) => product.category_slug === params.category);
  if (params.group) products = products.filter((product) => product.group === params.group);
  if (params.brand) products = products.filter((product) => product.brand?.toLowerCase() === params.brand.toLowerCase());
  if (params.min_price !== undefined) products = products.filter((product) => product.price >= Number(params.min_price));
  if (params.max_price !== undefined) products = products.filter((product) => product.price <= Number(params.max_price));
  if (params.min_rating !== undefined) products = products.filter((product) => product.rating >= Number(params.min_rating));
  if (params.min_discount !== undefined) products = products.filter((product) => product.discount_percent >= Number(params.min_discount));
  if (params.in_stock) products = products.filter((product) => product.in_stock);

  const sorters = {
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    popularity: (a, b) => (b.review_count * b.rating) - (a.review_count * a.rating),
    newest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  };
  products.sort(sorters[params.sort] || ((a, b) => (b.review_count * b.rating) - (a.review_count * a.rating)));

  const total = products.length;
  const page = Math.max(1, Number(params.page || 1));
  const pageSize = Math.min(60, Math.max(1, Number(params.page_size || 20)));
  return {
    success: true,
    results: products.slice((page - 1) * pageSize, page * pageSize),
    pagination: { page, page_size: pageSize, total, total_pages: Math.ceil(total / pageSize) || 1 },
  };
}

export const productService = {
  async list(params = {}) {
    if (CATALOG_ONLY) return staticList(params);
    const { data } = await api.get("/products/", { params });
    return data;
  },
  async autocomplete(q) {
    if (CATALOG_ONLY) {
      const products = await loadStaticCatalog();
      return { success: true, suggestions: products.filter((product) => product.name.toLowerCase().startsWith(q.toLowerCase())).slice(0, 8).map((product) => product.name) };
    }
    const { data } = await api.get("/products/autocomplete/", { params: { q } });
    return data;
  },
  async detail(id) {
    if (CATALOG_ONLY) {
      const products = await loadStaticCatalog();
      const product = products.find((item) => item.id === id);
      if (!product) throw new Error("This product could not be found.");
      return { success: true, product };
    }
    const { data } = await api.get(`/products/${id}/`);
    return data;
  },
  async categories() {
    if (CATALOG_ONLY) {
      const products = await loadStaticCatalog();
      const categories = {};
      for (const product of products) {
        categories[product.group] ||= [];
        if (!categories[product.group].some((category) => category.slug === product.category_slug)) {
          categories[product.group].push({ name: product.category_name, slug: product.category_slug });
        }
      }
      return { success: true, categories };
    }
    const { data } = await api.get("/categories/");
    return data;
  },
};

export const recommendationService = {
  async get(params = {}) {
    if (CATALOG_ONLY) {
      const products = await loadStaticCatalog();
      const current = products.find((product) => product.id === params.product_id);
      const similar = current ? products.filter((product) => product.id !== current.id && product.category_slug === current.category_slug) : [];
      const searched = products.filter((product) => matchesQuery(product, params.search_query || ""));
      const bestDeals = [...products].sort((a, b) => b.discount_percent - a.discount_percent);
      return { data: {
        recommended_for_you: products.slice(0, 8),
        best_deals_for_you: bestDeals.slice(0, 12),
        recommended_for_search: searched.slice(0, 8),
        similar_products: similar.slice(0, 8),
        recommended_by_category: products.filter((product) => product.category_slug === params.category).slice(0, 8),
      } };
    }
    const { data } = await api.get("/recommendations/", { params });
    return data;
  },
};
