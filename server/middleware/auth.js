const jwt = require("jsonwebtoken");
const supabase = require("../config/supabase");

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) return res.status(401).json({ success: false, message: "Not authorized" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { data: user } = await supabase.from("users").select("id, name, email, role").eq("id", decoded.id).single();
    if (!user) return res.status(401).json({ success: false, message: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalid" });
  }
};

exports.ownerOnly = (req, res, next) => {
  if (req.user.role !== "owner")
    return res.status(403).json({ success: false, message: "Owner access only" });
  next();
};
