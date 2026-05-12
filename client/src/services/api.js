import axios from "axios";

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });
const CAPI = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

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

const handle401 = (key, path) => (err) => {
  if (err.response?.status === 401) { localStorage.removeItem(key); window.location.href = path; }
  return Promise.reject(err);
};
API.interceptors.response.use(r => r, handle401("token", "/login"));
CAPI.interceptors.response.use(r => r, handle401("customer_token", "/customer/login"));

export const authAPI = {
  login: (d) => API.post("/auth/login", d),
  register: (d) => API.post("/auth/register", d),
  getMe: () => API.get("/auth/me")
};

export const customerAuthAPI = {
  login: (d) => CAPI.post("/customer-auth/login", d),
  create: (d) => API.post("/customer-auth/create", d),
  getProfile: () => CAPI.get("/customer-auth/profile")
};

export const productAPI = {
  getAll: (p) => API.get("/products", { params: p }),
  getById: (id) => API.get("/products/" + id),
  create: (d) => API.post("/products", d),
  update: (id, d) => API.put("/products/" + id, d),
  addStock: (id, d) => API.post("/products/" + id + "/add-stock", d),
  getLowStock: () => API.get("/products/low-stock"),
  remove: (id) => API.delete("/products/" + id)
};

export const invoiceAPI = {
  create: (d) => API.post("/invoices", d),
  getAll: (p) => API.get("/invoices", { params: p }),
  getById: (id) => API.get("/invoices/" + id),
  getPDF: (id) => API.get("/invoices/" + id + "/pdf", { responseType: "blob" }),
  updatePayment: (id, d) => API.patch("/invoices/" + id + "/payment", d)
};

export const customerAPI = {
  getAll: (p) => API.get("/customers", { params: p }),
  create: (d) => API.post("/customers", d),
  getInvoices: (id) => API.get("/customers/" + id + "/invoices")
};

export const analyticsAPI = {
  getDashboard: () => API.get("/analytics/dashboard"),
  getRevenueChart: () => API.get("/analytics/revenue-chart"),
  getTopProducts: () => API.get("/analytics/top-products"),
  getShopSales: () => API.get("/analytics/shop-sales")
};

export const priceAPI = {
  getGlobal: () => API.get("/prices/global"),
  updateGlobal: (id, d) => API.patch("/prices/global/" + id, d),
  getCustomer: (cid) => API.get("/prices/customer/" + cid),
  setCustomer: (d) => API.post("/prices/customer", d),
  removeCustomer: (cid, pid) => API.delete("/prices/customer/" + cid + "/" + pid)
};

export const orderAPI = {
  create: (d) => CAPI.post("/orders", d),
  getMy: () => CAPI.get("/orders/my"),
  getAll: (p) => API.get("/orders", { params: p }),
  updateStatus: (id, d) => API.patch("/orders/" + id + "/status", d)
};

export const imageAPI = {
  upload: (d) => API.post("/images/upload", d),
  delete: (d) => API.delete("/images/delete", { data: d })
};

export const reportsAPI = {
  sales: (p) => API.get("/reports/sales", { params: p, responseType: "blob" }),
  stock: () => API.get("/reports/stock", { responseType: "blob" }),
  dues: () => API.get("/reports/dues", { responseType: "blob" })
};

export const customerProductAPI = {
  getAll: (p) => CAPI.get("/customer-products", { params: p }),
  getInvoices: () => CAPI.get("/customer-products/invoices")
};

export const stockAPI = {
  getLedger: (pid) => API.get("/stock/ledger/" + pid)
};

export default API;