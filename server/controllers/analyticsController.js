const supabase = require("../config/supabase");

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("getDashboard called for user:", userId);

    const [invoicesRes, customersRes, productsRes] = await Promise.all([
      supabase.from("invoices").select("id, total_amount").eq("user_id", userId),
      supabase.from("customers").select("id").eq("user_id", userId),
      supabase.from("products").select("id").eq("user_id", userId),
    ]);

    if (invoicesRes.error) console.error("invoices error:", invoicesRes.error);
    if (customersRes.error) console.error("customers error:", customersRes.error);
    if (productsRes.error) console.error("products error:", productsRes.error);

    const invoices = invoicesRes.data || [];
    const total_revenue = invoices.reduce((s, inv) => {
      const amt = Number(inv.total_amount || 0);
      return s + amt;
    }, 0);

    console.log("Revenue calculated:", total_revenue, "from", invoices.length, "invoices");

    const result = {
      total_revenue,
      revenue: total_revenue,
      total_invoices: invoices.length,
      invoices: invoices.length,
      total_customers: (customersRes.data || []).length,
      customers: (customersRes.data || []).length,
      total_products: (productsRes.data || []).length,
      products: (productsRes.data || []).length,
    };

    console.log("getDashboard response:", JSON.stringify(result));
    res.json(result);
  } catch (err) {
    console.error("getDashboard error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getRevenueChart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("invoices")
      .select("total_amount, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const monthly = {};
    (data || []).forEach((inv) => {
      const d = new Date(inv.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthly[key] = (monthly[key] || 0) + Number(inv.total_amount || 0);
    });

    const chart = Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, revenue]) => ({ month, revenue }));

    res.json(chart);
  } catch (err) {
    console.error("getRevenueChart error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("invoice_items")
      .select("product_name, quantity, total_price, invoices!inner(user_id)")
      .eq("invoices.user_id", userId);

    if (error) throw error;

    const agg = {};
    (data || []).forEach((item) => {
      const k = item.product_name;
      if (!agg[k]) agg[k] = { name: k, quantity: 0, revenue: 0 };
      agg[k].quantity += Number(item.quantity || 0);
      agg[k].revenue += Number(item.total_price || 0);
    });

    res.json(Object.values(agg).sort((a, b) => b.revenue - a.revenue).slice(0, 5));
  } catch (err) {
    console.error("getTopProducts error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getCategoryBreakdown = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("invoice_items")
      .select("product_name, total_price, invoices!inner(user_id)")
      .eq("invoices.user_id", userId);

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error("getCategoryBreakdown error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getShopSales = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("invoices")
      .select("customer_name, total_amount")
      .eq("user_id", userId);

    if (error) throw error;

    const agg = {};
    (data || []).forEach((inv) => {
      const k = inv.customer_name || "Walk-in";
      agg[k] = (agg[k] || 0) + Number(inv.total_amount || 0);
    });

    res.json(
      Object.entries(agg)
        .map(([name, revenue]) => ({ name, revenue }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10)
    );
  } catch (err) {
    console.error("getShopSales error:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDashboard, getRevenueChart, getTopProducts, getCategoryBreakdown, getShopSales };