const supabase = require("../config/supabase");

exports.createOrderRequest = async (req, res) => {
  try {
    const { items, notes } = req.body;
    const customer_id = req.customer.customer_id;

    const { data: customer } = await supabase
      .from("customers").select("name, shop_name").eq("id", customer_id).single();

    let total_amount = 0;
    const processedItems = [];

    for (const item of items) {
      const { data: product } = await supabase
        .from("products").select("id, name, sku, selling_price, available_stock").eq("id", item.product_id).single();
      if (!product) continue;

      const { data: customPrice } = await supabase
        .from("customer_prices").select("custom_price")
        .eq("customer_id", customer_id).eq("product_id", item.product_id).single();

      const price = customPrice?.custom_price || product.selling_price;
      const itemTotal = price * item.quantity;
      total_amount += itemTotal;

      processedItems.push({
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unit_price: price,
        total: itemTotal
      });
    }

    const { data, error } = await supabase
      .from("order_requests")
      .insert({
        customer_id,
        customer_name: customer.shop_name || customer.name,
        items: processedItems,
        total_amount,
        notes,
        status: "pending"
      }).select().single();

    if (error) throw error;

    await supabase.from("notifications").insert({
      type: "order_request",
      title: "New Order Request",
      message: `${customer.shop_name || customer.name} placed an order of Rs.${total_amount.toFixed(2)}`,
      data: { order_id: data.id, customer_id }
    });

    res.status(201).json({ success: true, data, message: "Order request sent to Mahalaxmi store!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("order_requests")
      .select("*")
      .eq("customer_id", req.customer.customer_id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllOrderRequests = async (req, res) => {
  try {
    const { status } = req.query;
    let query = supabase.from("order_requests").select("*, customers(name, shop_name, phone)");
    if (status) query = query.eq("status", status);
    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, invoice_id } = req.body;
    const { data, error } = await supabase
      .from("order_requests")
      .update({ status, invoice_id, updated_at: new Date().toISOString() })
      .eq("id", req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};