import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Owner API - uses owner JWT token
const API = axios.create({ baseURL: BASE });

// Customer API - uses customer JWT token
const CAPI = axios.create({ baseURL: BASE });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

CAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem("customer_token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

API.interceptors.response.use(
  r => r,
  err => {
    const url = err.config?.url || "";
    const isAuthAttempt = url.includes("/auth/login") || url.includes("/auth/register");
    if (err.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem("token");
      localStorage.removeItem("owner-auth");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

CAPI.interceptors.response.use(
  r => r,
  err => {
    const url = err.config?.url || "";
    const isAuthAttempt = url.includes("/customer-auth/login");
    if (err.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem("customer_token");
      localStorage.removeItem("customer-auth");
      window.location.href = "/customer/login";
    }
    return Promise.reject(err);
  }
);

// ── Owner Auth ──────────────────────────────────────────────
export const authAPI = {
  login:   (d) => API.post("/auth/login", d),
  register:(d) => API.post("/auth/register", d),
  getMe:   ()  => API.get("/auth/me"),
};

// ── Customer Auth ───────────────────────────────────────────
export const customerAuthAPI = {
  login:      (d) => CAPI.post("/customer-auth/login", d),
  create:     (d) => API.post("/customer-auth/create", d),
  getProfile: ()  => CAPI.get("/customer-auth/profile"),
};

// ── Products (owner) ────────────────────────────────────────
export const productAPI = {
  getAll:   (p)     => API.get("/products", { params: p }),
  getById:  (id)    => API.get("/products/" + id),
  create:   (d)     => API.post("/products", d),
  update:   (id, d) => API.put("/products/" + id, d),
  addStock: (id, d) => API.post("/products/" + id + "/add-stock", d),
  getLowStock: ()   => API.get("/products/low-stock"),
  remove:   (id, force) => API.delete("/products/" + id + (force ? "?force=true" : "")),
};

// ── Invoices ────────────────────────────────────────────────
export const invoiceAPI = {
  create:        (d)     => API.post("/invoices", d),
  getAll:        (p)     => API.get("/invoices", { params: p }),
  getById:       (id)    => API.get("/invoices/" + id),
  getPDF:        (id)    => API.get("/invoices/" + id + "/pdf", { responseType: "blob" }),
  updatePayment: (id, d) => API.patch("/invoices/" + id + "/payment", d),
};

// ── Customers ────────────────────────────────────────────────
export const customerAPI = {
  getAll:      (p)  => API.get("/customers", { params: p }),
  create:      (d)  => API.post("/customers", d),
  getInvoices: (id) => API.get("/customers/" + id + "/invoices"),
  createPortalAccess: (customerId, form) => API.post("/customer-auth/create", { customer_id: customerId, name: form.name, email: form.email, password: form.password }),
  revokeAccess:   (id) => API.delete("/customer-auth/revoke/" + id),
  getPortalList:  ()   => API.get("/customer-auth/portal-list"),
};

// ── Analytics ────────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard:         () => API.get("/analytics/dashboard"),
  getRevenueChart:      () => API.get("/analytics/revenue"),
  getTopProducts:       () => API.get("/analytics/top-products"),
  getCategoryBreakdown: () => API.get("/analytics/categories"),
  getShopSales:         () => API.get("/analytics/shop-sales"),
};

// ── Prices ────────────────────────────────────────────────────
export const priceAPI = {
  getGlobal:      ()          => API.get("/prices/global"),
  updateGlobal:   (id, d)     => API.patch("/prices/global/" + id, d),
  getCustomer:    (cid)       => API.get("/prices/customer/" + cid),
  setCustomer:    (d)         => API.post("/prices/customer", d),
  removeCustomer: (cid, pid)  => API.delete("/prices/customer/" + cid + "/" + pid),
};

// ── Orders ─────────────────────────────────────────────────────
// IMPORTANT: getMy and create use CAPI (customer token)
// getAll and updateStatus use API (owner token)
export const orderAPI = {
  create:       (d)     => CAPI.post("/orders", d),
  getMy:        ()      => CAPI.get("/orders/my"),
  getPDF:       (id)    => CAPI.get("/orders/" + id + "/pdf", { responseType: "blob" }),
  getAll:       (p)     => API.get("/orders", { params: p }),
  updateStatus: (id, d) => API.patch("/orders/" + id + "/status", d),
};

// ── Images ─────────────────────────────────────────────────────
export const imageAPI = {
  upload: (d) => API.post("/images/upload", d),
  delete: (d) => API.delete("/images/delete", { data: d }),
};

// ── Customer Products Portal ────────────────────────────────────
export const customerProductAPI = {
  getAll:      (p) => CAPI.get("/customer-products", { params: p }),
  getInvoices: ()  => CAPI.get("/customer-products/invoices"),
};

// ── Stock ───────────────────────────────────────────────────────
export const stockAPI = {
  getLedger: (pid) => API.get("/stock/ledger/" + pid),
};

// ── Reports ─────────────────────────────────────────────────────
export const reportsAPI = {
  sales: (p) => API.get("/reports/sales", { params: p, responseType: "blob" }),
  stock: ()  => API.get("/reports/stock", { responseType: "blob" }),
  dues:  ()  => API.get("/reports/dues",  { responseType: "blob" }),
};

export default API;
