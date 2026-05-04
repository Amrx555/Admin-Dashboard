/* ============================================================
   NexAdmin — script.js
   Sections: Users · Products · Orders
   Features: CRUD · Search · Grid/List · Stats · Toast · Modal
   ============================================================ */

/* ══════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════ */
const db = {
  users: [
    { id: 1, name: "Ahmed Hassan",   email: "ahmed@email.com",   role: "admin",  status: "active",   joined: "2024-01-15" },
    { id: 2, name: "Sara Mohamed",   email: "sara@email.com",    role: "user",   status: "active",   joined: "2024-02-20" },
    { id: 3, name: "Omar Ali",       email: "omar@email.com",    role: "user",   status: "inactive", joined: "2024-03-10" },
    { id: 4, name: "Nour Khaled",    email: "nour@email.com",    role: "user",   status: "active",   joined: "2024-04-05" },
  ],
  products: [
    { id: 1, name: "Wireless Headphones", category: "Electronics", price: 299,  stock: 45,  status: "active"   },
    { id: 2, name: "Leather Wallet",      category: "Accessories",  price: 89,   stock: 120, status: "active"   },
    { id: 3, name: "Smart Watch",         category: "Electronics", price: 599,  stock: 0,   status: "inactive" },
    { id: 4, name: "Running Shoes",       category: "Sports",       price: 189,  stock: 30,  status: "active"   },
  ],
  orders: [
    { id: 1, customer: "Ahmed Hassan", product: "Wireless Headphones", amount: 299, status: "delivered", date: "2024-05-01" },
    { id: 2, customer: "Sara Mohamed", product: "Leather Wallet",      amount: 89,  status: "shipped",   date: "2024-05-03" },
    { id: 3, customer: "Omar Ali",     product: "Running Shoes",       amount: 189, status: "pending",   date: "2024-05-04" },
    { id: 4, customer: "Nour Khaled",  product: "Smart Watch",         amount: 599, status: "cancelled", date: "2024-05-05" },
  ],
};

/* ══════════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════════ */
let currentSection = "users";
let currentView    = "grid";
let editingId      = null;
let nextId         = { users: 5, products: 5, orders: 5 };

/* ══════════════════════════════════════════════════════════
   SECTION CONFIG
══════════════════════════════════════════════════════════ */
const sectionConfig = {
  users: {
    label: "Users",
    icon:  "fa-users",
    stats: () => [
      { icon: "fa-users",       color: "#ece9ff", iconColor: "#5b47f5", label: "Total Users",   value: db.users.length,                                    change: "+12%", up: true  },
      { icon: "fa-user-check",  color: "#dcfce7", iconColor: "#22c55e", label: "Active",        value: db.users.filter(u => u.status === "active").length,  change: "+5%",  up: true  },
      { icon: "fa-user-xmark",  color: "#fee2e2", iconColor: "#ef4444", label: "Inactive",      value: db.users.filter(u => u.status === "inactive").length, change: "-2%", up: false },
      { icon: "fa-user-shield", color: "#dbeafe", iconColor: "#3b82f6", label: "Admins",        value: db.users.filter(u => u.role === "admin").length,      change: "0%",   up: true  },
    ],
    renderCard: renderUserCard,
    modalFields: userModalFields,
    modalTitle: (id) => id ? "Edit User" : "Add New User",
  },
  products: {
    label: "Products",
    icon:  "fa-box-open",
    stats: () => [
      { icon: "fa-box-open",    color: "#ece9ff", iconColor: "#5b47f5", label: "Total Products", value: db.products.length,                                     change: "+3%",  up: true  },
      { icon: "fa-check-circle",color: "#dcfce7", iconColor: "#22c55e", label: "Active",         value: db.products.filter(p => p.status === "active").length,   change: "+1%",  up: true  },
      { icon: "fa-triangle-exclamation", color: "#fef3c7", iconColor: "#f59e0b", label: "Out of Stock", value: db.products.filter(p => p.stock === 0).length, change: "+1", up: false },
      { icon: "fa-dollar-sign", color: "#dbeafe", iconColor: "#3b82f6", label: "Avg. Price",     value: "$" + Math.round(db.products.reduce((s,p)=>s+p.price,0)/db.products.length), change: "+8%", up: true },
    ],
    renderCard: renderProductCard,
    modalFields: productModalFields,
    modalTitle: (id) => id ? "Edit Product" : "Add New Product",
  },
  orders: {
    label: "Orders",
    icon:  "fa-receipt",
    stats: () => [
      { icon: "fa-receipt",     color: "#ece9ff", iconColor: "#5b47f5", label: "Total Orders",  value: db.orders.length,                                            change: "+18%", up: true  },
      { icon: "fa-truck",       color: "#dbeafe", iconColor: "#3b82f6", label: "Shipped",       value: db.orders.filter(o => o.status === "shipped").length,         change: "+4%",  up: true  },
      { icon: "fa-box-archive", color: "#fef3c7", iconColor: "#f59e0b", label: "Pending",       value: db.orders.filter(o => o.status === "pending").length,         change: "+2",   up: false },
      { icon: "fa-dollar-sign", color: "#dcfce7", iconColor: "#22c55e", label: "Revenue",       value: "$" + db.orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+o.amount,0), change: "+22%", up: true },
    ],
    renderCard: renderOrderCard,
    modalFields: orderModalFields,
    modalTitle: (id) => id ? "Edit Order" : "Add New Order",
  },
};

/* ══════════════════════════════════════════════════════════
   SHOW SECTION
══════════════════════════════════════════════════════════ */
function showSection(section) {
  currentSection = section;
  editingId = null;

  /* Update active nav button */
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.section === section);
  });

  /* Update page title + breadcrumb */
  const label = sectionConfig[section].label;
  document.getElementById("title").textContent             = label;
  document.getElementById("breadcrumb-section").textContent= label;
  document.getElementById("searchInput").value             = "";

  /* Render */
  renderStats();
  renderCards();
}

/* ══════════════════════════════════════════════════════════
   STATS
══════════════════════════════════════════════════════════ */
function renderStats() {
  const stats  = sectionConfig[currentSection].stats();
  const row    = document.getElementById("statsRow");

  row.innerHTML = stats.map((s, i) => `
    <div class="stat-card" style="animation-delay:${i * 0.07}s">
      <div class="stat-icon" style="background:${s.color}; color:${s.iconColor}">
        <i class="fa-solid ${s.icon}"></i>
      </div>
      <div class="stat-info">
        <span class="stat-label">${s.label}</span>
        <span class="stat-value">${s.value}</span>
        <span class="stat-change ${s.up ? "up" : "down"}">
          <i class="fa-solid fa-arrow-${s.up ? "up" : "down"}"></i> ${s.change}
        </span>
      </div>
    </div>
  `).join("");
}

/* ══════════════════════════════════════════════════════════
   CARDS
══════════════════════════════════════════════════════════ */
function renderCards(data) {
  const items   = data ?? db[currentSection];
  const content = document.getElementById("content");
  const count   = document.getElementById("section-count");

  count.innerHTML = `<strong>${items.length}</strong> ${sectionConfig[currentSection].label}`;

  if (items.length === 0) {
    content.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-inbox"></i>
        <p>No ${sectionConfig[currentSection].label.toLowerCase()} found</p>
      </div>`;
    return;
  }

  content.innerHTML = items
    .map((item, i) => sectionConfig[currentSection].renderCard(item, i))
    .join("");
}

/* ── User Card ────────────────────────────────────────────── */
function renderUserCard(u, i) {
  const initials = u.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-header">
        <div class="card-avatar">${initials}</div>
        <div class="card-actions">
          <button class="icon-btn edit"   onclick="editItem(${u.id})"   title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn delete" onclick="deleteItem(${u.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div>
        <div class="card-title">${escHtml(u.name)}</div>
        <div class="card-sub">${escHtml(u.email)}</div>
      </div>
      <div class="card-meta">
        <span class="tag tag-${u.status}">${u.status}</span>
        <span class="tag tag-${u.role}">${u.role}</span>
      </div>
      <hr class="card-divider"/>
      <div class="card-footer">
        <span class="card-date"><i class="fa-regular fa-calendar"></i> ${formatDate(u.joined)}</span>
      </div>
    </div>`;
}

/* ── Product Card ─────────────────────────────────────────── */
function renderProductCard(p, i) {
  const stockBadge = p.stock === 0
    ? `<span class="tag tag-inactive">Out of Stock</span>`
    : `<span class="tag tag-active">${p.stock} in stock</span>`;
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-header">
        <div class="card-avatar product"><i class="fa-solid fa-box"></i></div>
        <div class="card-actions">
          <button class="icon-btn edit"   onclick="editItem(${p.id})"   title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn delete" onclick="deleteItem(${p.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div>
        <div class="card-title">${escHtml(p.name)}</div>
        <div class="card-sub">${escHtml(p.category)}</div>
      </div>
      <div class="card-price">$${p.price.toLocaleString()}</div>
      <div class="card-meta">
        <span class="tag tag-${p.status}">${p.status}</span>
        ${stockBadge}
      </div>
    </div>`;
}

/* ── Order Card ───────────────────────────────────────────── */
function renderOrderCard(o, i) {
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-header">
        <div class="card-avatar order"><i class="fa-solid fa-receipt"></i></div>
        <div class="card-actions">
          <button class="icon-btn edit"   onclick="editItem(${o.id})"   title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn delete" onclick="deleteItem(${o.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div>
        <div class="card-title">${escHtml(o.customer)}</div>
        <div class="card-sub">${escHtml(o.product)}</div>
      </div>
      <div class="card-price">$${o.amount.toLocaleString()}</div>
      <div class="card-meta">
        <span class="tag tag-${o.status}">${o.status}</span>
      </div>
      <hr class="card-divider"/>
      <div class="card-footer">
        <span class="card-date"><i class="fa-regular fa-calendar"></i> ${formatDate(o.date)}</span>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════
   SEARCH / FILTER
══════════════════════════════════════════════════════════ */
function filterCards() {
  const q     = document.getElementById("searchInput").value.trim().toLowerCase();
  const items = db[currentSection];

  if (!q) { renderCards(items); return; }

  const filtered = items.filter(item =>
    Object.values(item).some(v => String(v).toLowerCase().includes(q))
  );

  renderCards(filtered);
}

/* ══════════════════════════════════════════════════════════
   VIEW TOGGLE
══════════════════════════════════════════════════════════ */
function setView(view) {
  currentView = view;
  const content = document.getElementById("content");
  const gridBtn = document.getElementById("gridBtn");
  const listBtn = document.getElementById("listBtn");

  content.classList.toggle("list-view", view === "list");
  gridBtn.classList.toggle("active", view === "grid");
  listBtn.classList.toggle("active", view === "list");
}

/* ══════════════════════════════════════════════════════════
   MODAL — OPEN
══════════════════════════════════════════════════════════ */
function openModal(id = null) {
  editingId = id;
  const cfg     = sectionConfig[currentSection];
  const overlay = document.getElementById("modalOverlay");
  const body    = document.getElementById("modalBody");

  document.getElementById("modalTitle").textContent = cfg.modalTitle(id);

  const item = id ? db[currentSection].find(x => x.id === id) : null;
  body.innerHTML = cfg.modalFields(item);

  overlay.classList.add("open");
  /* Focus first input */
  setTimeout(() => {
    const first = body.querySelector("input, select, textarea");
    if (first) first.focus();
  }, 180);
}

/* ── Modal close ──────────────────────────────────────────── */
function closeModal() {
  document.getElementById("modalOverlay").classList.remove("open");
  editingId = null;
}

/* Close on Escape key */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

/* ══════════════════════════════════════════════════════════
   MODAL FIELDS
══════════════════════════════════════════════════════════ */
function userModalFields(u) {
  return `
    <div class="form-group">
      <label>Full Name</label>
      <input id="f-name" type="text" placeholder="e.g. Ahmed Hassan" value="${escHtml(u?.name ?? "")}" />
    </div>
    <div class="form-group">
      <label>Email</label>
      <input id="f-email" type="email" placeholder="name@email.com" value="${escHtml(u?.email ?? "")}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Role</label>
        <select id="f-role">
          <option value="user"  ${u?.role  === "user"  ? "selected" : ""}>User</option>
          <option value="admin" ${u?.role  === "admin" ? "selected" : ""}>Admin</option>
        </select>
      </div>
      <div class="form-group">
        <label>Status</label>
        <select id="f-status">
          <option value="active"   ${u?.status === "active"   ? "selected" : ""}>Active</option>
          <option value="inactive" ${u?.status === "inactive" ? "selected" : ""}>Inactive</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>Join Date</label>
      <input id="f-joined" type="date" value="${u?.joined ?? today()}" />
    </div>`;
}

function productModalFields(p) {
  return `
    <div class="form-group">
      <label>Product Name</label>
      <input id="f-name" type="text" placeholder="e.g. Wireless Headphones" value="${escHtml(p?.name ?? "")}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Category</label>
        <input id="f-category" type="text" placeholder="e.g. Electronics" value="${escHtml(p?.category ?? "")}" />
      </div>
      <div class="form-group">
        <label>Price ($)</label>
        <input id="f-price" type="number" min="0" placeholder="0" value="${p?.price ?? ""}" />
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Stock</label>
        <input id="f-stock" type="number" min="0" placeholder="0" value="${p?.stock ?? ""}" />
      </div>
      <div class="form-group">
        <label>Status</label>
        <select id="f-status">
          <option value="active"   ${p?.status === "active"   ? "selected" : ""}>Active</option>
          <option value="inactive" ${p?.status === "inactive" ? "selected" : ""}>Inactive</option>
        </select>
      </div>
    </div>`;
}

function orderModalFields(o) {
  return `
    <div class="form-group">
      <label>Customer Name</label>
      <input id="f-customer" type="text" placeholder="e.g. Ahmed Hassan" value="${escHtml(o?.customer ?? "")}" />
    </div>
    <div class="form-group">
      <label>Product</label>
      <input id="f-product" type="text" placeholder="e.g. Wireless Headphones" value="${escHtml(o?.product ?? "")}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Amount ($)</label>
        <input id="f-amount" type="number" min="0" placeholder="0" value="${o?.amount ?? ""}" />
      </div>
      <div class="form-group">
        <label>Status</label>
        <select id="f-status">
          <option value="pending"   ${o?.status === "pending"   ? "selected" : ""}>Pending</option>
          <option value="shipped"   ${o?.status === "shipped"   ? "selected" : ""}>Shipped</option>
          <option value="delivered" ${o?.status === "delivered" ? "selected" : ""}>Delivered</option>
          <option value="cancelled" ${o?.status === "cancelled" ? "selected" : ""}>Cancelled</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>Date</label>
      <input id="f-date" type="date" value="${o?.date ?? today()}" />
    </div>`;
}

/* ══════════════════════════════════════════════════════════
   SAVE (ADD / EDIT)
══════════════════════════════════════════════════════════ */
function saveItem() {
  let item, valid;

  switch (currentSection) {
    case "users":    [item, valid] = collectUser();    break;
    case "products": [item, valid] = collectProduct(); break;
    case "orders":   [item, valid] = collectOrder();   break;
  }

  if (!valid) return;

  if (editingId) {
    /* Update existing */
    const idx = db[currentSection].findIndex(x => x.id === editingId);
    db[currentSection][idx] = { ...db[currentSection][idx], ...item };
    showToast("Updated successfully!", "success");
  } else {
    /* Add new */
    item.id = nextId[currentSection]++;
    db[currentSection].unshift(item);
    showToast("Added successfully!", "success");
  }

  closeModal();
  renderStats();
  renderCards();
}

/* ── Collect helpers ──────────────────────────────────────── */
function collectUser() {
  const name   = val("f-name");
  const email  = val("f-email");
  const role   = val("f-role");
  const status = val("f-status");
  const joined = val("f-joined");

  if (!name)  { highlight("f-name",  "Name is required");  return [null, false]; }
  if (!email || !email.includes("@")) { highlight("f-email", "Valid email required"); return [null, false]; }

  return [{ name, email, role, status, joined }, true];
}

function collectProduct() {
  const name     = val("f-name");
  const category = val("f-category");
  const price    = parseFloat(val("f-price"));
  const stock    = parseInt(val("f-stock"), 10);
  const status   = val("f-status");

  if (!name)           { highlight("f-name",     "Name is required");     return [null, false]; }
  if (!category)       { highlight("f-category", "Category is required"); return [null, false]; }
  if (isNaN(price))    { highlight("f-price",    "Valid price required");  return [null, false]; }
  if (isNaN(stock))    { highlight("f-stock",    "Valid stock required");  return [null, false]; }

  return [{ name, category, price, stock, status }, true];
}

function collectOrder() {
  const customer = val("f-customer");
  const product  = val("f-product");
  const amount   = parseFloat(val("f-amount"));
  const status   = val("f-status");
  const date     = val("f-date");

  if (!customer)    { highlight("f-customer", "Customer required");    return [null, false]; }
  if (!product)     { highlight("f-product",  "Product required");     return [null, false]; }
  if (isNaN(amount)){ highlight("f-amount",   "Valid amount required");return [null, false]; }

  return [{ customer, product, amount, status, date }, true];
}

/* ══════════════════════════════════════════════════════════
   EDIT
══════════════════════════════════════════════════════════ */
function editItem(id) {
  openModal(id);
}

/* ══════════════════════════════════════════════════════════
   DELETE
══════════════════════════════════════════════════════════ */
function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  db[currentSection] = db[currentSection].filter(x => x.id !== id);
  showToast("Deleted successfully.", "error");
  renderStats();
  renderCards();
}

/* ══════════════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════════════ */
let toastTimer;

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  const icons = { success: "fa-circle-check", error: "fa-circle-xmark", info: "fa-circle-info" };

  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] ?? icons.info}"></i> ${escHtml(message)}`;

  /* Force reflow so transition runs */
  toast.offsetHeight;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

/* ══════════════════════════════════════════════════════════
   UTILS
══════════════════════════════════════════════════════════ */
function val(id) {
  return (document.getElementById(id)?.value ?? "").trim();
}

function highlight(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.borderColor = "var(--red)";
  el.style.boxShadow   = "0 0 0 3px rgba(239,68,68,.2)";
  el.focus();
  el.addEventListener("input", () => {
    el.style.borderColor = "";
    el.style.boxShadow   = "";
  }, { once: true });
  showToast(msg, "error");
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function today() {
  return new Date().toISOString().split("T")[0];
}

/* ══════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  showSection("users");
});