const supabase = require('../config/supabase');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const [invRes, cusRes, proRes] = await Promise.all([
      supabase.from('invoices').select('id,grand_total,subtotal').eq('user_id', userId),
      supabase.from('customers').select('id').eq('user_id', userId),
      supabase.from('products').select('id,available_stock').eq('user_id', userId),
    ]);
    const invoices = invRes.data || [];
    const total_revenue = invoices.reduce((s,i) => s + Number(i.grand_total||i.subtotal||0), 0);
    const low_stock = (proRes.data||[]).filter(p => Number(p.available_stock||0) < 5).length;
    const inv = invoices.length;
    const cus = (cusRes.data||[]).length;
    const pro = (proRes.data||[]).length;
    console.log("Dashboard response:", { total_revenue, inv, cus, pro });
    res.json({
      total_revenue, revenue: total_revenue,
      total_invoices: inv, invoices: inv, invoice_count: inv,
      total_customers: cus, customers: cus, customer_count: cus,
      total_products: pro, products: pro, product_count: pro,
      low_stock,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getRevenueChart = async (req, res) => {
  try {
    const { data, error } = await supabase.from('invoices').select('total_amount,created_at').eq('user_id', req.user.id).order('created_at', { ascending: true });
    if (error) throw error;
    const monthly = {};
    (data||[]).forEach(inv => {
      const d = new Date(inv.created_at);
      const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
      monthly[key] = (monthly[key]||0) + Number(inv.total_amount||0);
    });
    const chart = Object.entries(monthly).sort(([a],[b])=>a.localeCompare(b)).slice(-6).map(([month,revenue])=>({month,revenue}));
    res.json(chart);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getTopProducts = async (req, res) => {
  try {
    const { data, error } = await supabase.from('invoice_items').select('product_name,quantity,total_price,invoices!inner(user_id)').eq('invoices.user_id', req.user.id);
    if (error) throw error;
    const agg = {};
    (data||[]).forEach(item => {
      const k = item.product_name;
      if (!agg[k]) agg[k] = { name:k, quantity:0, revenue:0 };
      agg[k].quantity += Number(item.quantity||0);
      agg[k].revenue  += Number(item.total_price||0);
    });
    res.json(Object.values(agg).sort((a,b)=>b.revenue-a.revenue).slice(0,5));
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getCategoryBreakdown = async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('category').eq('user_id', req.user.id);
    if (error) throw error;
    const agg = {};
    (data||[]).forEach(p => { agg[p.category||'Other'] = (agg[p.category||'Other']||0)+1; });
    res.json(Object.entries(agg).map(([category,count])=>({category,count})));
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getShopSales = async (req, res) => {
  try {
    const { data, error } = await supabase.from('invoices').select('customer_name,total_amount').eq('user_id', req.user.id);
    if (error) throw error;
    const agg = {};
    (data||[]).forEach(inv => { const k=inv.customer_name||'Walk-in'; agg[k]=(agg[k]||0)+Number(inv.total_amount||0); });
    res.json(Object.entries(agg).map(([name,revenue])=>({name,revenue})).sort((a,b)=>b.revenue-a.revenue).slice(0,10));
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { getDashboard, getRevenueChart, getTopProducts, getCategoryBreakdown, getShopSales };