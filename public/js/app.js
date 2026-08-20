(function () {
  "use strict";

  const WHATSAPP_NUMBER = "256759374818";
  const IG_HANDLE = "yummylayers_ug";
  const TT_HANDLE = "yummy.layers";
  const API = "/.netlify/functions";
  const TOKEN_KEY = "yl_admin_token";

  const money = (n) => "UGX " + Number(n || 0).toLocaleString("en-US");
  const el = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- State ----------
  let products = [];
  let productsLoaded = false;
  let active = "cakes";
  let cart = {}; // id -> qty
  let customer = { name: "", phone: "", fulfillment: "pickup", date: "", notes: "" };
  let sent = false;
  let adminToken = sessionStorage.getItem(TOKEN_KEY) || null;
  let editingId = null;
  let confirmDeleteId = null;

  // ---------- Static chrome (social links, footer) ----------
  function renderChrome() {
    el("#socialRow").innerHTML = `
      <a class="yl-social-btn" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" aria-label="Message us on WhatsApp">${ICONS.whatsapp}</a>
      <a class="yl-social-btn" href="https://www.instagram.com/${IG_HANDLE}" target="_blank" rel="noopener noreferrer" aria-label="Visit our Instagram">${ICONS.instagram}</a>
      <a class="yl-social-btn" href="https://www.tiktok.com/@${TT_HANDLE}" target="_blank" rel="noopener noreferrer" aria-label="Visit our TikTok">${ICONS.tiktok}</a>
    `;
    el("#footerLinks").innerHTML = `
      <a class="yl-footer-link" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}WhatsApp</a>
      <a class="yl-footer-link" href="https://www.instagram.com/${IG_HANDLE}" target="_blank" rel="noopener noreferrer">${ICONS.instagram}Instagram</a>
      <a class="yl-footer-link" href="https://www.tiktok.com/@${TT_HANDLE}" target="_blank" rel="noopener noreferrer">${ICONS.tiktok}TikTok</a>
    `;
    el("#catNav").innerHTML = CATEGORIES.map(
      (c) => `<button class="yl-cat-pill ${c.id === active ? "active" : ""}" data-cat="${c.id}">${ICONS[c.icon]}${c.label}</button>`
    ).join("");
    el("#catNav").querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        active = btn.dataset.cat;
        renderChrome();
        renderGrid();
      });
    });
  }

  // ---------- Product grid ----------
  function renderGrid() {
    const grid = el("#productGrid");
    if (!productsLoaded) {
      grid.innerHTML = `<div class="yl-spinner-note" style="grid-column:1/-1">Loading menu…</div>`;
      return;
    }
    const items = products.filter((p) => p.category === active);
    if (items.length === 0) {
      grid.innerHTML = `<div class="yl-empty" style="grid-column:1/-1">Nothing in this category yet — check back soon.</div>`;
      return;
    }
    grid.innerHTML = items
      .map((p) => {
        const qty = cart[p.id] || 0;
        return `
        <article class="yl-card">
          <div class="yl-card-stripes"><span style="background:var(--ink)"></span><span style="background:var(--sky)"></span><span style="background:var(--blush)"></span></div>
          <div class="yl-card-body">
            <div class="yl-card-name">${esc(p.name)}</div>
            <div class="yl-card-unit">${esc(p.unit)}</div>
            ${p.note ? `<div class="yl-card-note">${esc(p.note)}</div>` : ""}
            <div class="yl-card-price">${money(p.price)}</div>
            <div class="yl-qty-row">
              ${
                qty === 0
                  ? `<button class="yl-add-btn" data-add="${p.id}">${ICONS.plus} Add</button>`
                  : `<div class="yl-stepper">
                       <button class="yl-step-btn" data-remove="${p.id}" aria-label="Remove one ${esc(p.name)}">${ICONS.minus}</button>
                       <span class="yl-step-val">${qty}</span>
                       <button class="yl-step-btn" data-add="${p.id}" aria-label="Add one more ${esc(p.name)}">${ICONS.plus}</button>
                     </div>`
              }
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => { setQty(b.dataset.add, (cart[b.dataset.add] || 0) + 1); }));
    grid.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => { setQty(b.dataset.remove, (cart[b.dataset.remove] || 0) - 1); }));
  }

  function setQty(id, qty) {
    if (qty <= 0) delete cart[id];
    else cart[id] = qty;
    renderGrid();
    renderCartChrome();
    if (!el("#orderOverlay").hidden) renderOrderDrawer();
  }

  function cartCount() { return Object.values(cart).reduce((a, b) => a + b, 0); }
  function cartTotal() {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const p = products.find((p) => p.id === id);
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }

  function renderCartChrome() {
    const count = cartCount();
    const badge = el("#cartBadge");
    badge.textContent = count;
    badge.hidden = count === 0;
    document.getElementById("app").classList.toggle("has-cart", count > 0);

    const bar = el("#bottomBar");
    if (count > 0 && el("#orderOverlay").hidden) {
      bar.hidden = false;
      el("#bottomBarText").innerHTML = `${count} item${count > 1 ? "s" : ""} · <b>${money(cartTotal())}</b>`;
    } else {
      bar.hidden = true;
    }
  }

  // ---------- Order drawer ----------
  function openOrderDrawer() {
    el("#orderOverlay").hidden = false;
    el("#bottomBar").hidden = true;
    renderOrderDrawer();
    el("#orderDrawer").focus();
  }
  function closeOrderDrawer() {
    el("#orderOverlay").hidden = true;
    renderCartChrome();
  }

  function buildWhatsAppLink() {
    const lines = [];
    lines.push("Hello Yummy Layers! I'd like to place an order:", "");
    Object.entries(cart).forEach(([id, qty]) => {
      const p = products.find((p) => p.id === id);
      if (p) lines.push(`• ${qty} x ${p.name} (${p.unit}) — ${money(p.price * qty)}`);
    });
    lines.push("", `Total: ${money(cartTotal())}`, "");
    lines.push(`Name: ${customer.name || "-"}`);
    lines.push(`Phone: ${customer.phone || "-"}`);
    lines.push(`Fulfillment: ${customer.fulfillment === "pickup" ? "Pickup" : "Delivery"}`);
    if (customer.date) lines.push(`Needed by: ${customer.date}`);
    if (customer.notes) lines.push(`Notes: ${customer.notes}`);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function renderOrderDrawer() {
    const body = el("#orderBody");
    const count = cartCount();
    if (count === 0) {
      body.innerHTML = `<div class="yl-empty">Your order is empty — pick a treat from the menu to get started.</div>`;
      return;
    }

    const lines = Object.entries(cart)
      .map(([id, qty]) => {
        const p = products.find((p) => p.id === id);
        if (!p) return "";
        return `
        <div class="yl-line-item">
          <div><div class="yl-line-name">${esc(p.name)}</div><div class="yl-line-sub">${esc(p.unit)}</div></div>
          <div class="yl-stepper">
            <button class="yl-step-btn" data-remove="${id}" aria-label="Remove one ${esc(p.name)}">${ICONS.minus}</button>
            <span class="yl-step-val">${qty}</span>
            <button class="yl-step-btn" data-add="${id}" aria-label="Add one more ${esc(p.name)}">${ICONS.plus}</button>
          </div>
          <div class="yl-line-price">${money(p.price * qty)}</div>
        </div>`;
      })
      .join("");

    const canSend = count > 0 && customer.name.trim() && customer.phone.trim();

    body.innerHTML = `
      ${lines}
      <div class="yl-total-row"><span>Total</span><b>${money(cartTotal())}</b></div>
      <div class="yl-form">
        <div><label for="yl-name">Your name</label><input id="yl-name" value="${esc(customer.name)}" placeholder="e.g. Sarah Namuli" /></div>
        <div><label for="yl-phone">Phone number</label><input id="yl-phone" value="${esc(customer.phone)}" placeholder="e.g. 07XX XXX XXX" /></div>
        <div>
          <label>Pickup or delivery</label>
          <div class="yl-fulfill-row">
            <button type="button" class="yl-fulfill-opt ${customer.fulfillment === "pickup" ? "active" : ""}" data-fulfill="pickup">Pickup</button>
            <button type="button" class="yl-fulfill-opt ${customer.fulfillment === "delivery" ? "active" : ""}" data-fulfill="delivery">Delivery</button>
          </div>
        </div>
        <div><label for="yl-date">Needed by</label><input id="yl-date" type="date" value="${esc(customer.date)}" /></div>
        <div><label for="yl-notes">Notes (flavour, message on cake, address, etc.)</label><textarea id="yl-notes" rows="3" placeholder="Optional">${esc(customer.notes)}</textarea></div>
      </div>
      <button class="yl-send-btn" id="sendBtn" ${canSend ? "" : "disabled"}>${ICONS.message} Send order via WhatsApp</button>
      ${!canSend ? `<div class="yl-send-hint">Add your name and phone number to send the order.</div>` : ""}
      ${sent ? `<div class="yl-send-hint">Opening WhatsApp with your order filled in — just hit send there.</div>` : ""}
    `;

    body.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => setQty(b.dataset.add, (cart[b.dataset.add] || 0) + 1)));
    body.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => setQty(b.dataset.remove, (cart[b.dataset.remove] || 0) - 1)));
    body.querySelectorAll("[data-fulfill]").forEach((b) =>
      b.addEventListener("click", () => { customer.fulfillment = b.dataset.fulfill; renderOrderDrawer(); })
    );
    const nameInput = el("#yl-name"), phoneInput = el("#yl-phone"), dateInput = el("#yl-date"), notesInput = el("#yl-notes");
    if (nameInput) nameInput.addEventListener("input", (e) => { customer.name = e.target.value; refreshSendState(); });
    if (phoneInput) phoneInput.addEventListener("input", (e) => { customer.phone = e.target.value; refreshSendState(); });
    if (dateInput) dateInput.addEventListener("input", (e) => { customer.date = e.target.value; });
    if (notesInput) notesInput.addEventListener("input", (e) => { customer.notes = e.target.value; });
    const sendBtn = el("#sendBtn");
    if (sendBtn) sendBtn.addEventListener("click", () => {
      if (!(cartCount() > 0 && customer.name.trim() && customer.phone.trim())) return;
      window.open(buildWhatsAppLink(), "_blank");
      sent = true;
      renderOrderDrawer();
    });
  }

  function refreshSendState() {
    const canSend = cartCount() > 0 && customer.name.trim() && customer.phone.trim();
    const btn = el("#sendBtn");
    if (btn) btn.disabled = !canSend;
  }

  // ---------- Data loading ----------
  async function loadProducts() {
    try {
      const res = await fetch(`${API}/products`);
      if (!res.ok) throw new Error("Failed to load menu");
      products = await res.json();
    } catch (e) {
      products = [];
      el("#productGrid").innerHTML = `<div class="yl-empty" style="grid-column:1/-1">Couldn't load the menu right now. Please refresh, or message us on WhatsApp directly.</div>`;
    } finally {
      productsLoaded = true;
      renderGrid();
    }
  }

  // ---------- Admin: password gate ----------
  function openPwGate() {
    el("#pwOverlay").hidden = false;
    el("#pwError").hidden = true;
    el("#pwInput").value = "";
    setTimeout(() => el("#pwInput").focus(), 0);
  }
  function closePwGate() { el("#pwOverlay").hidden = true; }

  async function submitPassword() {
    const password = el("#pwInput").value;
    const btn = el("#pwSubmitBtn");
    btn.disabled = true;
    btn.textContent = "Checking…";
    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        adminToken = data.token;
        sessionStorage.setItem(TOKEN_KEY, adminToken);
        closePwGate();
        openAdminPanel();
      } else {
        el("#pwError").textContent = data.error || "That password isn't right. Try again.";
        el("#pwError").hidden = false;
      }
    } catch (e) {
      el("#pwError").textContent = "Couldn't reach the server. Check your connection and try again.";
      el("#pwError").hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = "Unlock";
    }
  }

  // ---------- Admin: panel ----------
  function openAdminPanel() {
    editingId = null;
    confirmDeleteId = null;
    el("#adminOverlay").hidden = false;
    renderAdminPanel();
  }
  function closeAdminPanel() { el("#adminOverlay").hidden = true; }
  function logoutAdmin() {
    adminToken = null;
    sessionStorage.removeItem(TOKEN_KEY);
    closeAdminPanel();
  }

  function renderAdminPanel(errorMsg) {
    const editing = editingId ? products.find((p) => p.id === editingId) : null;
    const body = el("#adminBody");
    body.innerHTML = `
      <div class="yl-section-label">${editing ? "Edit product" : "Add a product"}</div>
      <div class="yl-form">
        <div>
          <label for="a-cat">Category</label>
          <select id="a-cat">
            ${CATEGORIES.map((c) => `<option value="${c.id}" ${editing?.category === c.id || (!editing && c.id === "cakes") ? "selected" : ""}>${c.label}</option>`).join("")}
          </select>
        </div>
        <div><label for="a-name">Product name</label><input id="a-name" value="${esc(editing?.name || "")}" placeholder="e.g. Lemon Drizzle Cake" /></div>
        <div><label for="a-unit">Unit / serving size</label><input id="a-unit" value="${esc(editing?.unit || "")}" placeholder="e.g. serves 8–10, box of 6" /></div>
        <div><label for="a-price">Price (UGX)</label><input id="a-price" inputmode="numeric" value="${editing ? editing.price : ""}" placeholder="e.g. 60000" /></div>
        <div><label for="a-note">Short description</label><textarea id="a-note" rows="2" placeholder="Optional">${esc(editing?.note || "")}</textarea></div>
        ${errorMsg ? `<div class="yl-save-error">${esc(errorMsg)}</div>` : ""}
        <div class="yl-admin-toolbar">
          ${editing ? `<button class="yl-ghost-btn" id="cancelEditBtn">Cancel edit</button>` : ""}
          <button class="yl-send-btn" style="margin-top:0" id="saveProductBtn">${editing ? "Update product" : "Add product"}</button>
        </div>
      </div>

      <div class="yl-section-label">Current menu (${products.length})</div>
      ${products.length === 0 ? `<div class="yl-empty">No products yet — add your first one above.</div>` : ""}
      ${products
        .map(
          (p) => `
        <div class="yl-admin-row">
          <div class="yl-admin-row-main">
            <div class="yl-admin-row-cat">${esc(CATEGORIES.find((c) => c.id === p.category)?.label || p.category)}</div>
            <div class="yl-admin-row-name">${esc(p.name)}</div>
            <div class="yl-admin-row-sub">${esc(p.unit)} · ${money(p.price)}</div>
          </div>
          <button class="yl-icon-btn" data-edit="${p.id}" aria-label="Edit ${esc(p.name)}">${ICONS.pencil}</button>
          <button class="yl-icon-btn yl-danger ${confirmDeleteId === p.id ? "yl-confirm" : ""}" data-delete="${p.id}" aria-label="${confirmDeleteId === p.id ? "Confirm delete" : "Delete"} ${esc(p.name)}">${ICONS.trash}</button>
        </div>`
        )
        .join("")}
    `;

    body.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => { editingId = b.dataset.edit; confirmDeleteId = null; renderAdminPanel(); }));
    body.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => deleteProduct(b.dataset.delete)));
    const cancelBtn = el("#cancelEditBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editingId = null; renderAdminPanel(); });
    el("#saveProductBtn").addEventListener("click", saveProduct);
  }

  async function apiWrite(method, payload) {
    const res = await fetch(`${API}/products`, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      logoutAdmin();
      openPwGate();
      throw new Error("Your session expired — please log in again.");
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Something went wrong saving that change.");
    }
    return res.json();
  }

  async function saveProduct() {
    const category = el("#a-cat").value;
    const name = el("#a-name").value.trim();
    const unit = el("#a-unit").value.trim() || "each";
    const priceNum = parseInt(String(el("#a-price").value).replace(/[^0-9]/g, ""), 10);
    const note = el("#a-note").value.trim();

    if (!name || !priceNum) {
      renderAdminPanel("Give the product a name and a price before saving.");
      return;
    }

    const btn = el("#saveProductBtn");
    btn.disabled = true;
    try {
      if (editingId) {
        products = await apiWrite("PUT", { id: editingId, category, name, unit, price: priceNum, note });
      } else {
        products = await apiWrite("POST", { category, name, unit, price: priceNum, note });
      }
      editingId = null;
      renderAdminPanel();
      renderGrid();
    } catch (e) {
      renderAdminPanel(e.message);
    } finally {
      btn.disabled = false;
    }
  }

  async function deleteProduct(id) {
    if (confirmDeleteId !== id) {
      confirmDeleteId = id;
      renderAdminPanel();
      return;
    }
    try {
      products = await apiWrite("DELETE", { id });
      if (editingId === id) editingId = null;
      confirmDeleteId = null;
      renderAdminPanel();
      renderGrid();
    } catch (e) {
      confirmDeleteId = null;
      renderAdminPanel(e.message);
    }
  }

  // ---------- Wire up static controls ----------
  function init() {
    renderChrome();
    loadProducts();

    el("#cartBtn").addEventListener("click", openOrderDrawer);
    el("#bottomBarBtn").addEventListener("click", openOrderDrawer);
    el("#orderCloseBtn").addEventListener("click", closeOrderDrawer);
    el("#orderOverlay").addEventListener("click", (e) => { if (e.target.id === "orderOverlay") closeOrderDrawer(); });

    el("#adminLink").addEventListener("click", () => {
      if (adminToken) openAdminPanel();
      else openPwGate();
    });
    el("#pwCloseBtn").addEventListener("click", closePwGate);
    el("#pwOverlay").addEventListener("click", (e) => { if (e.target.id === "pwOverlay") closePwGate(); });
    el("#pwSubmitBtn").addEventListener("click", submitPassword);
    el("#pwInput").addEventListener("keydown", (e) => { if (e.key === "Enter") submitPassword(); });

    el("#adminCloseBtn").addEventListener("click", closeAdminPanel);
    el("#adminLogoutBtn").addEventListener("click", logoutAdmin);
    el("#adminOverlay").addEventListener("click", (e) => { if (e.target.id === "adminOverlay") closeAdminPanel(); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
