const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const { data: users, error } = await supabase
      .from('users').select('*').eq('email', email.toLowerCase().trim()).limit(1);
    if (error) throw error;
    if (!users || users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role, business_name:user.business_name, plan:user.plan, trial_ends_at:user.trial_ends_at } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
};

const register = async (req, res) => {
  try {
    const { name, email, password, business_name, business_phone, business_city } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

    // Check if email exists
    const { data: existing } = await supabase.from('users').select('id').eq('email', email.toLowerCase().trim()).limit(1);
    if (existing && existing.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 12);
    const trialEnds = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const { data: user, error } = await supabase.from('users').insert({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
      role: 'owner',
      business_name: business_name || name.trim(),
      business_phone: business_phone || null,
      business_city: business_city || null,
      plan: 'trial',
      trial_ends_at: trialEnds,
    }).select().single();

    if (error) throw error;

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(201).json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role, business_name:user.business_name, plan:user.plan, trial_ends_at:user.trial_ends_at } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
};

const getMe = async (req, res) => {
  try {
    const { data: user, error } = await supabase.from('users').select('id,name,email,role,business_name,business_phone,business_city,plan,trial_ends_at').eq('id', req.user.id).single();
    if (error) throw error;
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { login, register, getMe };