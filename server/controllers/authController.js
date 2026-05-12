const supabase = require("../config/supabase");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role = "staff", phone } = req.body;
    const { data: existing } = await supabase.from("users").select("id").eq("email", email).single();
    if (existing) return res.status(400).json({ success: false, message: "Email already registered" });
    const hashedPw = await bcrypt.hash(password, 12);
    const { data: user, error } = await supabase.from("users").insert({ name, email, password: hashedPw, role, phone }).select("id, name, email, role, phone").single();
    if (error) throw error;
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });
    const { data: user, error } = await supabase.from("users").select("*").eq("email", email.toLowerCase()).single();
    if (error || !user) return res.status(401).json({ success: false, message: "Invalid credentials" });
    if (!user.is_active) return res.status(403).json({ success: false, message: "Account disabled" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    const { password: _, ...safeUser } = user;
    res.json({ success: true, token, user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  const { data: user } = await supabase.from("users").select("id, name, email, role, phone").eq("id", req.user.id).single();
  res.json({ success: true, user });
};
