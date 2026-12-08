export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
const ramGB = (p) => (p.ram ? parseInt(p.ram, 10) : null);
const view = (p) => ({ ...p, inStock: p.stock > 0, currency: "INR" });

export function searchProduct(productName) {
  const q = norm(productName);
  const exact = products.filter((p) => norm(p.name) === q);
  const matches = exact.length ? exact : products.filter((p) => norm(p.name).includes(q) || q.includes(norm(p.name)));
  if (!matches.length) return { found: false, message: "No product with that name in the catalogue.", catalogue: products.map((p) => p.name) };
  return { found: true, ambiguous: matches.length > 1, products: matches.map(view) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const c = norm(category);
  const aliases = { laptops: "laptop", accessory: "accessories" };
  const cat = aliases[c] ?? c;
  const results = products
    .filter((p) => p.category === cat)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice) // inclusive
    .filter((p) => minRamGB === undefined || (ramGB(p) !== null && ramGB(p) >= minRamGB))
    .map(view);
  return { count: results.length, products: results, note: "Products with inStock=false are NOT immediately purchasable." };
}

export function checkStock(productName) {
  const r = searchProduct(productName);
  if (!r.found) return r;
  return {
    found: true,
    ambiguous: r.ambiguous,
    items: r.products.map((p) => ({ name: p.name, stock: p.stock, available: p.stock > 0 })),
  };
}

// Bonus: combined price of selected products with quantities, optional budget.
export function bundleTotal({ items, budget }) {
  const lines = [];
  let total = 0;
  for (const { productName, quantity = 1 } of items) {
    const r = searchProduct(productName);
    if (!r.found || r.ambiguous) return { ok: false, error: `Cannot resolve a single product for "${productName}".` };
    const p = r.products[0];
    lines.push({ name: p.name, quantity, unitPrice: p.price, lineTotal: p.price * quantity, enoughStock: p.stock >= quantity });
    total += p.price * quantity;
  }
  const out = { ok: true, currency: "INR", lines, total, allInStock: lines.every((l) => l.enoughStock) };
  if (budget !== undefined) Object.assign(out, { budget, withinBudget: total <= budget, difference: budget - total });
  return out;
}
