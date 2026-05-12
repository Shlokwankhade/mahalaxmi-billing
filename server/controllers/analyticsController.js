const supabase = require("../config/supabase");

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const [{ data: allInv }, { data: monthInv }, { data: products }, { data: lowStock }, { data: customers }] = await Promise.all([
      supabase.from("invoices").select("grand_total, amount_due"),
      supabase.from("invoices").select("grand_total").gte("created_at", monthStart),
      supabase.from("products").select("id").eq("is_active", true),
      supabase.from("products").select("id").lte("available_stock", 10).eq("is_active", true),
      supabase.from("customers").select("id").eq("is_active", true)
    ]);
    const totalRevenue = allInv?.reduce((s, i) => s + +i.grand_total, 0) || 0;
    const monthRevenue = monthInv?.reduce((s, i) => s + +i.grand_total, 0) || 0;
    const pendingDue = allInv?.reduce((s, i) => s + +i.amount_due, 0) || 0;
    res.json({ success: true, data: { totalRevenue, monthRevenue, pendingDue, totalInvoices: allInv?.length || 0, totalProducts: products?.length || 0, lowStockCount: lowStock?.length || 0, totalCustomers: customers?.length || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRevenueChart = async (req, res) => {
  try {
    const last30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase.from("invoices").select("grand_total, created_at").gte("created_at", last30).order("created_at");
    if (error) throw error;
    const grouped = {};
    data.forEach(inv => { const date = inv.created_at.slice(0, 10); grouped[date] = (grouped[date] || 0) + +inv.grand_total; });
    res.json({ success: true, data: Object.entries(grouped).map(([date, revenue]) => ({ date, revenue })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTopProducts = async (req, res) => {
  const { data, error } = await supabase.from("products").select("name, sku, category, sold_quantity, available_stock, total_stock").eq("is_active", true).order("sold_quantity", { ascending: false }).limit(10);
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data });
};

exports.getShopWiseSales = async (req, res) => {
  const { data, error } = await supabase.from("invoices").select("customer_name, grand_total, created_at").order("grand_total", { ascending: false }).limit(20);
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data });
};
