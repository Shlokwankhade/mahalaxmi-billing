// Ping backend every 4 minutes to prevent Render sleep
const API = import.meta.env.VITE_API_URL?.replace("/api","");

export function startKeepAlive() {
  if (!API) return;
  // Ping immediately on load
  fetch(API + "/api/health").catch(() => {});
  // Then every 4 minutes
  setInterval(() => {
    fetch(API + "/api/health").catch(() => {});
  }, 4 * 60 * 1000);
}