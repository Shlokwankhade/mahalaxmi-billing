const supabase = require("../config/supabase");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });

    const { data: user, error } = await supabase
      .from("customer_users")
      .select("*, customers(id, name, shop_name, phone, city, type, total_purchased, total_due)")
      .eq("email", email.toLowerCase())
      .single();

    if (error || !user) return res.status(401).json({ success: false, message: "Invalid credentials" });
    if (!user.is_active) return res.status(403).json({ success: false, message: "Account disabled. Contact Mahalaxmi store." });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, customer_id: user.customer_id, type: "customer" },
      process.env.CUSTOMER_JWT_SECRET,
      { expiresIn: process.env.CUSTOMER_JWT_EXPIRE }
    );

    const { password: _, ...safeUser } = user;
    res.json({ success: true, token, user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCustomerUser = async (req, res) => {
  try {
    const { customer_id, name, email, password } = req.body;
    if (!customer_id || !name || !email || !password)
      return res.status(400).json({ success: false, message: "All fields required" });

    const { data: existing } = await supabase
      .from("customer_users").select("id").eq("email", email).single();
    if (existing) return res.status(400).json({ success: false, message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 12);
    const { data, error } = await supabase
      .from("customer_users")
      .insert({ customer_id, name, email: email.toLowerCase(), password: hashed })
      .select("id, name, email, customer_id, is_active").single();

    if (error) throw error;
    res.status(201).json({ success: true, data, message: "Customer portal access created" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCustomerProfile = async (req, res) => {
  try {
    const { data } = await supabase
      .from("customer_users")
      .select("id, name, email, customers(id, name, shop_name, phone, city, type, total_purchased, total_due, gst, address)")
      .eq("id", req.customer.id).single();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.revokeAccess = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from("customer_users")
      .delete()
      .eq("customer_id", id);
    if (error) throw error;
    res.json({ success: true, message: "Portal access revoked successfully" });
  } catch(err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPortalList = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("customer_users")
      .select("customer_id, email, is_active, created_at");
    if (error) throw error;
    res.json({ success: true, data });
  } catch(err) {
    res.status(500).json({ success: false, message: err.message });
  }
};