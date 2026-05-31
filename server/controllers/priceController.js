const supabase = require('../config/supabase');

const getGlobal = async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('id,name,category,buying_price,selling_price').eq('user_id', req.user.id).order('name');
    if (error) throw error;
    res.json(data||[]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const updateGlobal = async (req, res) => {
  try {
    const { selling_price } = req.body;
    const { data, error } = await supabase.from('products').update({ selling_price }).eq('id', req.params.id).eq('user_id', req.user.id).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getCustomer = async (req, res) => {
  try {
    const { data, error } = await supabase.from('customer_prices').select('*,products(name,selling_price)').eq('customer_id', req.params.id);
    if (error) throw error;
    res.json({ data: data||[] });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const setCustomer = async (req, res) => {
  try {
    const { customer_id, product_id, custom_price } = req.body;
    const { data, error } = await supabase.from('customer_prices').upsert({ customer_id, product_id, custom_price }, { onConflict: 'customer_id,product_id' }).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const removeCustomer = async (req, res) => {
  try {
    const { error } = await supabase.from('customer_prices').delete().eq('customer_id', req.params.cid).eq('product_id', req.params.pid);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { getGlobal, updateGlobal, getCustomer, setCustomer, removeCustomer };
