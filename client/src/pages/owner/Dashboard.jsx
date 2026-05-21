import { useEffect, useState } from "react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [rawStats, setRawStats] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [s, orders] = await Promise.all([
          analyticsAPI.getDashboard(),
          orderAPI.getAll(),
        ]);
        console.log("=== DASHBOARD STATS RAW ===", JSON.stringify(s, null, 2));
        setRawStats(s);
        setStats(s);
        const pending = (orders || []).filter((o) => o.status === "pending");
        setPendingOrders(pending);
      } catch (e) {
        console.error("Dashboard load error:", e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const extractRevenue = (s) => {
    if (!s) return 0;
    // Try every possible key name
    const candidates = [
      s.total_revenue, s.revenue, s.totalRevenue,
      s.total_sales, s.sales, s.amount,
      s.data?.total_revenue, s.data?.revenue,
    ];
    for (const v of candidates) {
      if (v !== undefined && v !== null && !isNaN(Number(v))) {
        return Number(v);
      }
    }
    // If it's a number itself
    if (typeof s === "number") return s;
    return 0;
  };

  const extractCount = (s, ...keys) => {
    if (!s) return 0;
    for (const k of keys) {
      if (s[k] !== undefined && s[k] !== null) return Number(s[k]) || 0;
      if (s.data?.[k] !== undefined) return Number(s.data[k]) || 0;
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <p className="text-red-600 dark:text-red-400 font-semibold">Dashboard Error</p>
          <p className="text-red-500 text-sm mt-1">{error}</p>
          <p className="text-gray-400 text-xs mt-2">Check browser console for details</p>
        </div>
      </div>
    );
  }

  const revenue = extractRevenue(stats);
  const invoiceCount = extractCount(stats, "total_invoices", "invoices", "invoice_count", "invoiceCount");
  const customerCount = extractCount(stats, "total_customers", "customers", "customer_count", "customerCount");
  const productCount = extractCount(stats, "total_products", "products", "product_count", "productCount");

  const cards = [
    {
      label: "Total Revenue",
      value: "Rs." + revenue.toLocaleString("en-IN"),
      icon: "💰",
      color: "from-blue-500 to-blue-600",
      click: () => navigate("/analytics"),
    },
    {
      label: "Invoices",
      value: invoiceCount,
      icon: "📄",
      color: "from-indigo-500 to-indigo-600",
      click: () => navigate("/invoices"),
    },
    {
      label: "Customers",
      value: customerCount,
      icon: "🏪",
      color: "from-purple-500 to-purple-600",
      click: () => navigate("/customers"),
    },
    {
      label: "Products",
      value: productCount,
      icon: "📦",
      color: "from-emerald-500 to-emerald-600",
      click: () => navigate("/inventory"),
    },
  ];

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Dashboard</h1>

      {/* TEMP DEBUG - remove after confirming revenue works */}
      {rawStats && revenue === 0 && (
        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-xl text-xs font-mono overflow-auto max-h-32">
          <p className="font-bold text-yellow-700 dark:text-yellow-400 mb-1">Debug: API returned (revenue=0)</p>
          <pre className="text-yellow-600 dark:text-yellow-300 whitespace-pre-wrap">{JSON.stringify(rawStats, null, 2)}</pre>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={c.click}
            className={`bg-gradient-to-br ${c.color} text-white rounded-2xl p-4 text-left shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95`}
          >
            <div className="text-2xl mb-1">{c.icon}</div>
            <div className="text-xl font-bold truncate">{c.value}</div>
            <div className="text-xs opacity-80 mt-1">{c.label}</div>
          </button>
        ))}
      </div>

      {/* Pending Orders */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-700 dark:text-gray-200">
            Pending Orders
            {pendingOrders.length > 0 && (
              <span className="ml-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {pendingOrders.length}
              </span>
            )}
          </h2>
          <button
            onClick={() => navigate("/orders")}
            className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
          >
            View all
          </button>
        </div>
        {pendingOrders.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 text-sm text-center py-4">
            No pending orders 🎉
          </p>
        ) : (
          <div className="space-y-2">
            {pendingOrders.slice(0, 5).map((o) => (
              <div
                key={o.id}
                onClick={() => navigate("/orders")}
                className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-900/30 transition"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {o.customer_name || o.shop_name || "Unknown"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span className="text-xs bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200 px-2 py-1 rounded-full">
                  Pending
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}