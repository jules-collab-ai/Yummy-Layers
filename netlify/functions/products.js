const { getStore } = require("@netlify/blobs");
const { verify, getBearerToken } = require("./utils/auth");

const DEFAULT_PRODUCTS = [
  { id: "c1", category: "cakes", name: "Classic Vanilla Layer", unit: "serves 8–10", price: 60000, note: "Buttercream, three layers" },
  { id: "c2", category: "cakes", name: "Red Velvet Dream", unit: "serves 8–10", price: 75000, note: "Cream cheese frosting" },
  { id: "c3", category: "cakes", name: "Chocolate Fudge", unit: "serves 8–10", price: 70000, note: "Dark chocolate ganache" },
  { id: "c4", category: "cakes", name: "Rainbow Celebration", unit: "serves 10–12", price: 85000, note: "Custom colours on request" },
  { id: "u1", category: "cupcakes", name: "Vanilla Bean", unit: "box of 6", price: 25000, note: "Swiss meringue swirl" },
  { id: "u2", category: "cupcakes", name: "Chocolate Chip", unit: "box of 6", price: 25000, note: "Double chocolate crumb" },
  { id: "u3", category: "cupcakes", name: "Red Velvet Mini", unit: "box of 6", price: 28000, note: "Cream cheese topped" },
  { id: "s1", category: "slices", name: "Vanilla Slice", unit: "single slice", price: 8000, note: "Grab-and-go" },
  { id: "s2", category: "slices", name: "Fudge Slice", unit: "single slice", price: 8500, note: "Grab-and-go" },
  { id: "s3", category: "slices", name: "Red Velvet Slice", unit: "single slice", price: 9000, note: "Grab-and-go" },
  { id: "k1", category: "cakesicles", name: "Chocolate Drip Pops", unit: "set of 6", price: 30000, note: "On a stick, dipped" },
  { id: "k2", category: "cakesicles", name: "Blush Vanilla Pops", unit: "set of 6", price: 30000, note: "On a stick, dipped" },
  { id: "o1", category: "cookies", name: "Classic Chip", unit: "box of 8", price: 15000, note: "Soft-baked" },
  { id: "o2", category: "cookies", name: "Double Chocolate", unit: "box of 8", price: 16000, note: "Soft-baked" },
];

const CATALOG_KEY = "catalog";
const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

function requireAdmin(event) {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret) return null;
  const token = getBearerToken(event);
  return verify(token, secret);
}

exports.handler = async (event) => {
  const store = getStore("yl-products");

  if (event.httpMethod === "GET") {
    let products = await store.get(CATALOG_KEY, { type: "json" });
    if (!products) {
      products = DEFAULT_PRODUCTS;
      await store.setJSON(CATALOG_KEY, products);
    }
    return json(200, products);
  }

  // Every write operation below requires a valid admin session token.
  const session = requireAdmin(event);
  if (!session) {
    return json(401, { error: "Unauthorized — please log in again." });
  }

  const current = (await store.get(CATALOG_KEY, { type: "json" })) || DEFAULT_PRODUCTS;
  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return json(400, { error: "Bad request" });
  }

  if (event.httpMethod === "POST") {
    const price = Number(body.price);
    if (!body.name || !price) return json(400, { error: "Name and price are required." });
    const next = [
      ...current,
      {
        id: `p${Date.now()}`,
        category: body.category || "cakes",
        name: String(body.name).trim(),
        unit: String(body.unit || "each").trim(),
        price,
        note: String(body.note || "").trim(),
      },
    ];
    await store.setJSON(CATALOG_KEY, next);
    return json(200, next);
  }

  if (event.httpMethod === "PUT") {
    if (!body.id) return json(400, { error: "Missing product id." });
    const next = current.map((p) =>
      p.id === body.id
        ? {
            ...p,
            category: body.category ?? p.category,
            name: body.name ? String(body.name).trim() : p.name,
            unit: body.unit ? String(body.unit).trim() : p.unit,
            price: body.price ? Number(body.price) : p.price,
            note: body.note !== undefined ? String(body.note).trim() : p.note,
          }
        : p
    );
    await store.setJSON(CATALOG_KEY, next);
    return json(200, next);
  }

  if (event.httpMethod === "DELETE") {
    if (!body.id) return json(400, { error: "Missing product id." });
    const next = current.filter((p) => p.id !== body.id);
    await store.setJSON(CATALOG_KEY, next);
    return json(200, next);
  }

  return json(405, { error: "Method not allowed" });
};
