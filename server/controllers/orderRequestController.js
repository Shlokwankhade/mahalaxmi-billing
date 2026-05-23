const supabase = require('../config/supabase');

const getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = supabase.from('order_requests').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw error;
    res.json(data || []);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getMy = async (req, res) => {
  try {
    const { data, error } = await supabase.from('order_requests').select('*').eq('customer_id', req.customer.customer_id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const create = async (req, res) => {
  try {
    const { items, notes } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Items required' });

    // Enrich items with product details and calculate total
    const enrichedItems = await Promise.all(items.map(async (item) => {
      if (item.unit_price && item.product_name) return item;
      const { data: product } = await supabase.from('products').select('name,selling_price').eq('id', item.product_id).single();
      return {
        ...item,
        product_name: item.product_name || product?.name || 'Unknown',
        unit_price: item.unit_price || item.price || item.effective_price || product?.selling_price || 0,
      };
    }));

    const total_amount = req.body.total_amount ||
      enrichedItems.reduce((s, i) => s + (Number(i.quantity||1) * Number(i.unit_price||0)), 0);

    const customerId = req.customer.customer_id;

    const { data: customer } = await supabase
      .from('customers')
      .select('name,shop_name,user_id')
      .eq('id', customerId)
      .single();

    const { data, error } = await supabase
      .from('order_requests')
      .insert({
        customer_id:   customerId,
        customer_name: customer?.shop_name || customer?.name || 'Unknown',
        user_id:       customer?.user_id,
        items: enrichedItems,
        total_amount,
        notes,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (err) {
    console.error('Order create error:', err);
    res.status(500).json({ error: err.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    console.log('updateStatus body:', req.body, 'params:', req.params, 'user:', req.user?.id);
    const status = req.body.status || req.body;
    const invoice_id = req.body.invoice_id || null;

    if (!status || typeof status !== 'string') return res.status(400).json({ error: 'Status required' });

    let { data, error } = await supabase
      .from('order_requests')
      .update({ status, invoice_id, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (!data && !error) {
      const result = await supabase
        .from('order_requests')
        .update({ status, invoice_id, user_id: req.user.id, updated_at: new Date().toISOString() })
        .eq('id', req.params.id)
        .select()
        .single();
      data  = result.data;
      error = result.error;
    }

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Order not found' });

    res.json(data);
  } catch (err) {
    console.error('updateStatus error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAll, getMy, create, updateStatus };