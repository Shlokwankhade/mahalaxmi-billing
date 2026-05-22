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
    const { items, total_amount, notes } = req.body;
    const customerId = req.customer.customer_id;
    const { data: customer } = await supabase.from('customers').select('name,shop_name,user_id').eq('id', customerId).single();
    const { data, error } = await supabase.from('order_requests').insert({
      customer_id: customerId,
      customer_name: customer?.shop_name || customer?.name || 'Unknown',
      user_id: customer?.user_id,
      items, total_amount, notes, status: 'pending'
    }).select().single();
    if (error) throw error;
    // Create notification for owner
    await supabase.from('notifications').insert({
      user_id: customer?.user_id,
      type: 'new_order',
      title: 'New Order Request',
      message: (customer?.shop_name||customer?.name) + ' placed an order for Rs.' + total_amount,
      data: { order_id: data.id }
    });
    res.status(201).json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const updateStatus = async (req, res) => {
  try {
    const { status, invoice_id } = req.body;
    const { data, error } = await supabase.from('order_requests').update({ status, invoice_id, updated_at: new Date().toISOString() }).eq('id', req.params.id).eq('user_id', req.user.id).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { getAll, getMy, create, updateStatus };