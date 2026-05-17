const supabase = require("../config/supabase");

exports.getDashboardStats = async (req, res) => {
  try {
    const [invoices, products, customers, orders] = await Promise.all([
      supabase.from("invoices").select("grand_total,amount_paid,amount_due,payment_status,created_at"),
      supabase.from("products").select("id,name,available_stock,sold_quantity,selling_price,buying_price,category,low_stock_alert"),
      supabase.from("customers").select("id,total_purchased,total_due"),
      supabase.from("order_requests").select("id,status,total_amount,created_at"),
    ]);

    const inv = invoices.data || [];
    const prod = products.data || [];
    const cust = customers.data || [];
    const ord = orders.data || [];

    const now = new Date();
    const thisMonth = inv.filter(i => new Date(i.created_at).getMonth() === now.getMonth() && new Date(i.created_at).getFullYear() === now.getFullYear());
    const lastMonth = inv.filter(i => {
      const d = new Date(i.created_at);
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
    });

    res.json({
      success: true,
      data: {
        totalRevenue:    inv.reduce((s,i) => s + Number(i.grand_total), 0),
        monthRevenue:    thisMonth.reduce((s,i) => s + Number(i.grand_total), 0),
        lastMonthRev:    lastMonth.reduce((s,i) => s + Number(i.grand_total), 0),
        totalCollected:  inv.reduce((s,i) => s + Number(i.amount_paid), 0),
        pendingDue:      inv.reduce((s,i) => s + Number(i.amount_due), 0),
        totalInvoices:   inv.length,
        paidInvoices:    inv.filter(i => i.payment_status === "paid").length,
        unpaidInvoices:  inv.filter(i => i.payment_status === "unpaid").length,
        partialInvoices: inv.filter(i => i.payment_status === "partial").length,
        totalProducts:   prod.length,
        lowStockCount:   prod.filter(p => p.available_stock <= (p.low_stock_alert || 10)).length,
        outOfStock:      prod.filter(p => p.available_stock === 0).length,
        totalStockValue: prod.reduce((s,p) => s + (p.available_stock * p.buying_price), 0),
        totalRetailValue:prod.reduce((s,p) => s + (p.available_stock * p.selling_price), 0),
        totalCustomers:  cust.length,
        pendingOrders:   ord.filter(o => o.status === "pending").length,
        totalOrders:     ord.length,
      }
    });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getRevenueChart = async (req, res) => {
  try {
    const { data: inv } = await supabase.from("invoices")
      .select("grand_total,amount_paid,created_at")
      .order("created_at", { ascending: true });

    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString("en-IN", { month:"short", year:"2-digit" });
      const filtered = (inv||[]).filter(inv => {
        const id = new Date(inv.created_at);
        return id.getMonth() === d.getMonth() && id.getFullYear() === d.getFullYear();
      });
      months.push({
        month: label,
        revenue:   filtered.reduce((s,i) => s + Number(i.grand_total), 0),
        collected: filtered.reduce((s,i) => s + Number(i.amount_paid), 0),
        count:     filtered.length,
      });
    }

    // Daily for current month
    const daily = [];
    const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const dayInvs = (inv||[]).filter(i => {
        const id = new Date(i.created_at);
        return id.getDate() === d && id.getMonth() === now.getMonth() && id.getFullYear() === now.getFullYear();
      });
      daily.push({ day: d, revenue: dayInvs.reduce((s,i) => s + Number(i.grand_total), 0), count: dayInvs.length });
    }

    res.json({ success:true, data:{ monthly: months, daily } });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getTopProducts = async (req, res) => {
  try {
    const { data: items } = await supabase.from("invoice_items")
      .select("product_id,product_name,sku,quantity,unit_price,total_price");
    const { data: products } = await supabase.from("products")
      .select("id,name,sku,available_stock,selling_price,buying_price,category,image_url");

    const grouped = {};
    (items||[]).forEach(item => {
      if (!grouped[item.product_id]) {
        grouped[item.product_id] = { id:item.product_id, name:item.product_name, sku:item.sku, sold_quantity:0, revenue:0, orders:0 };
      }
      grouped[item.product_id].sold_quantity += Number(item.quantity);
      grouped[item.product_id].revenue += Number(item.total_price || item.unit_price * item.quantity);
      grouped[item.product_id].orders += 1;
    });

    const top = Object.values(grouped)
      .sort((a,b) => b.revenue - a.revenue)
      .slice(0,10)
      .map(p => {
        const prod = (products||[]).find(pr => pr.id === p.id);
        return { ...p, available_stock: prod?.available_stock || 0, category: prod?.category || "", buying_price: prod?.buying_price || 0, selling_price: prod?.selling_price || 0, image_url: prod?.image_url || null };
      });

    res.json({ success:true, data:top });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getCategoryBreakdown = async (req, res) => {
  try {
    const { data: items } = await supabase.from("invoice_items").select("product_id,quantity,total_price,unit_price");
    const { data: products } = await supabase.from("products").select("id,category,selling_price,buying_price,available_stock");

    const cats = {};
    (items||[]).forEach(item => {
      const prod = (products||[]).find(p => p.id === item.product_id);
      const cat  = prod?.category || "other";
      if (!cats[cat]) cats[cat] = { category:cat, revenue:0, quantity:0, profit:0 };
      const rev = Number(item.total_price || item.unit_price * item.quantity);
      cats[cat].revenue   += rev;
      cats[cat].quantity  += Number(item.quantity);
      cats[cat].profit    += rev - (Number(prod?.buying_price||0) * Number(item.quantity));
    });

    res.json({ success:true, data: Object.values(cats).sort((a,b) => b.revenue - a.revenue) });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getShopSales = async (req, res) => {
  try {
    const { data: inv } = await supabase.from("invoices")
      .select("customer_id,customer_name,grand_total,amount_paid,amount_due,payment_status,created_at,customers(shop_name,phone,city)");
    const grouped = {};
    (inv||[]).forEach(i => {
      if (!grouped[i.customer_id]) {
        grouped[i.customer_id] = { id:i.customer_id, name:i.customer_name, shop:i.customers?.shop_name||i.customer_name, phone:i.customers?.phone||"", city:i.customers?.city||"", total:0, collected:0, due:0, count:0 };
      }
      grouped[i.customer_id].total     += Number(i.grand_total);
      grouped[i.customer_id].collected += Number(i.amount_paid);
      grouped[i.customer_id].due       += Number(i.amount_due);
      grouped[i.customer_id].count     += 1;
    });
    res.json({ success:true, data: Object.values(grouped).sort((a,b) => b.total - a.total) });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};