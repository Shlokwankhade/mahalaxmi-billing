const supabase = require('../config/supabase');

const getAll = async (req, res) => {
  try {
    const userId = req.user.id;
    const { search, category, page = 1, limit = 100 } = req.query;
    let query = supabase.from('products').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (search) query = query.ilike('name', '%'+search+'%');
    if (category && category !== 'all') query = query.eq('category', category);
    const { data, error } = await query.range((page-1)*limit, page*limit-1);
    if (error) throw error;
    res.json(data || []);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const create = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, sku, category, buying_price, selling_price, available_stock, brand, image_url } = req.body;
    if (!name || !selling_price) return res.status(400).json({ error: 'Name and selling price required' });
    const { data, error } = await supabase.from('products').insert({
      user_id: userId, name, sku, category, buying_price, selling_price, available_stock: available_stock||0, brand, image_url
    }).select().single();
    if (error) throw error;
    // Log stock ledger
    if (available_stock > 0) {
      await supabase.from('stock_ledger').insert({ product_id: data.id, type: 'in', quantity: available_stock, notes: 'Initial stock' });
    }
    res.status(201).json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const update = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { data, error } = await supabase.from('products').update(req.body).eq('id', id).eq('user_id', userId).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const remove = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { force } = req.query;
    if (force === 'true') {
      await supabase.from('stock_ledger').delete().eq('product_id', id);
      await supabase.from('invoice_items').delete().eq('product_id', id);
      await supabase.from('customer_prices').delete().eq('product_id', id);
    } else {
      const { data: used } = await supabase.from('invoice_items').select('id').eq('product_id', id).limit(1);
      if (used && used.length > 0) return res.status(409).json({ error: 'Product used in invoices', canForce: true });
    }
    const { error } = await supabase.from('products').delete().eq('id', id).eq('user_id', userId);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { getAll, create, update, remove };