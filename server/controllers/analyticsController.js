const supabase = require('../config/supabase');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth()-1, 1).toISOString();

    const [invRes, cusRes, proRes] = await Promise.all([
      supabase.from('invoices').select('id,grand_total,subtotal,amount_paid,amount_due,payment_status,created_at').eq('user_id', userId),
      supabase.from('customers').select('id').eq('user_id', userId),
      supabase.from('products').select('id,available_stock,buying_price,selling_price').eq('user_id', userId),
    ]);

    const invoices = invRes.data || [];
    const products = proRes.data || [];

    const totalRevenue    = invoices.reduce((s,i) => s + Number(i.grand_total||i.subtotal||0), 0);
    const totalCollected  = invoices.reduce((s,i) => s + Number(i.amount_paid||0), 0);
    const pendingDue      = invoices.reduce((s,i) => s + Number(i.amount_due||0), 0);
    const monthRevenue    = invoices.filter(i => i.created_at >= monthStart).reduce((s,i) => s + Number(i.grand_total||0), 0);
    const lastMonthRev    = invoices.filter(i => i.created_at >= lastMonthStart && i.created_at < monthStart).reduce((s,i) => s + Number(i.grand_total||0), 0);
    const paidInvoices    = invoices.filter(i => i.payment_status === 'paid').length;
    const unpaidInvoices  = invoices.filter(i => i.payment_status === 'unpaid').length;
    const partialInvoices = invoices.filter(i => i.payment_status === 'partial').length;

    const totalStockValue  = products.reduce((s,p) => s + Number(p.buying_price||0)*Number(p.available_stock||0), 0);
    const totalRetailValue = products.reduce((s,p) => s + Number(p.selling_price||0)*Number(p.available_stock||0), 0);
    const lowStockCount    = products.filter(p => Number(p.available_stock||0) <= 5 && Number(p.available_stock||0) > 0).length;
    const outOfStock       = products.filter(p => Number(p.available_stock||0) === 0).length;

    const result = {
      totalRevenue, total_revenue: totalRevenue, revenue: totalRevenue,
      totalCollected, total_collected: totalCollected,
      pendingDue, pending_due: pendingDue,
      monthRevenue, month_revenue: monthRevenue,
      lastMonthRev,
      totalInvoices: invoices.length, total_invoices: invoices.length, invoices: invoices.length,
      paidInvoices, paid_invoices: paidInvoices,
      unpaidInvoices, unpaid_invoices: unpaidInvoices,
      partialInvoices, partial_invoices: partialInvoices,
      totalCustomers: (cusRes.data||[]).length, total_customers: (cusRes.data||[]).length, customers: (cusRes.data||[]).length,
      totalProducts: products.length, total_products: products.length, products: products.length,
      totalStockValue, totalRetailValue, lowStockCount, outOfStock,
      low_stock: lowStockCount,
    };

    res.json({ data: result });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getRevenueChart = async (req, res) => {
  try {
    const { data, error } = await supabase.from('invoices').select('grand_total,subtotal,amount_paid,created_at').eq('user_id', req.user.id).order('created_at', { ascending: true });
    if (error) throw error;
    const monthly = {};
    (data||[]).forEach(inv => {
      const d = new Date(inv.created_at);
      const key = d.toLocaleString('en-IN', { month:'short', year:'2-digit' });
      if (!monthly[key]) monthly[key] = { month:key, revenue:0, collected:0 };
      monthly[key].revenue   += Number(inv.grand_total||inv.subtotal||0);
      monthly[key].collected += Number(inv.amount_paid||0);
    });
    const chart = Object.values(monthly).slice(-6);
    res.json({ data: { monthly: chart } });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getTopProducts = async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('*').eq('user_id', req.user.id).order('sold_quantity', { ascending: false }).limit(20);
    if (error) throw error;
    const products = (data||[]).map(p => ({
      ...p,
      revenue: Number(p.sold_quantity||0) * Number(p.selling_price||0)
    }));
    res.json({ data: products });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getCategoryBreakdown = async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('category,selling_price,sold_quantity').eq('user_id', req.user.id);
    if (error) throw error;
    const agg = {};
    (data||[]).forEach(p => {
      const k = p.category||'Other';
      if (!agg[k]) agg[k] = { category:k, revenue:0, quantity:0 };
      agg[k].revenue  += Number(p.sold_quantity||0) * Number(p.selling_price||0);
      agg[k].quantity += Number(p.sold_quantity||0);
    });
    res.json({ data: Object.values(agg).sort((a,b) => b.revenue-a.revenue) });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getShopSales = async (req, res) => {
  try {
    const { data, error } = await supabase.from('invoices').select('customer_id,customer_name,grand_total,subtotal,amount_paid,amount_due').eq('user_id', req.user.id);
    if (error) throw error;
    const agg = {};
    (data||[]).forEach(inv => {
      const k = inv.customer_id;
      if (!agg[k]) agg[k] = { id:k, shop:inv.customer_name, total:0, collected:0, due:0, count:0 };
      agg[k].total     += Number(inv.grand_total||inv.subtotal||0);
      agg[k].collected += Number(inv.amount_paid||0);
      agg[k].due       += Number(inv.amount_due||0);
      agg[k].count     += 1;
    });
    res.json({ data: Object.values(agg).sort((a,b) => b.total-a.total) });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { getDashboard, getRevenueChart, getTopProducts, getCategoryBreakdown, getShopSales };