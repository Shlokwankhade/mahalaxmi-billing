const jwt = require("jsonwebtoken");
const supabase = require("../config/supabase");

exports.customerProtect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) return res.status(401).json({ success: false, message: "Customer not authorized" });
  try {
    const decoded = jwt.verify(token, process.env.CUSTOMER_JWT_SECRET);
    if (decoded.type !== "customer") return res.status(401).json({ success: false, message: "Invalid token type" });
    const { data: user } = await supabase.from("customer_users")
      .select("id, name, email, customer_id, is_active").eq("id", decoded.id).single();
    if (!user || !user.is_active) return res.status(401).json({ success: false, message: "Access revoked" });
    req.customer = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalid" });
  }
};