const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

// ── Env validation ──────────────────────────────────────────
const REQUIRED_ENV = [
  "SUPABASE_URL","SUPABASE_SERVICE_KEY",
  "JWT_SECRET","CUSTOMER_JWT_SECRET","PORT"
];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length > 0) {
  console.error("\n❌ MISSING ENVIRONMENT VARIABLES:");
  missing.forEach(k => console.error("   →", k));
  console.error("\nAdd them to your .env file and restart.\n");
  process.exit(1);
}

const app = express();

app.use(helmet({ crossOriginResourcePolicy:{ policy:"cross-origin" } }));
app.use(cors({
  origin: [
    process.env.CLIENT_URL || "http://localhost:5173",
    /\.vercel\.app$/,
    /localhost/
  ],
  credentials: true
}));
app.use(rateLimit({ windowMs:15*60*1000, max:500, standardHeaders:true, legacyHeaders:false }));
app.use(express.json({ limit:"50mb" }));
app.use(express.urlencoded({ extended:true, limit:"50mb" }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

// ── Health check ────────────────────────────────────────────
app.get("/api/health", async (req, res) => {
  try {
    const supabase = require("./config/supabase");
    const { error } = await supabase.from("users").select("id").limit(1);
    res.json({
      status: error ? "DB Error: "+error.message : "OK",
      app: "Mahalaxmi Mobile Accessories",
      env: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  } catch(e) { res.json({ status:"Error: "+e.message }); }
});

// ── Routes ──────────────────────────────────────────────────
app.use("/api/auth",              require("./routes/authRoutes"));
app.use("/api/customer-auth",     require("./routes/customerAuthRoutes"));
app.use("/api/products",          require("./routes/productRoutes"));
app.use("/api/invoices",          require("./routes/invoiceRoutes"));
app.use("/api/customers",         require("./routes/customerRoutes"));
app.use("/api/analytics",         require("./routes/analyticsRoutes"));
app.use("/api/stock",             require("./routes/stockRoutes"));
app.use("/api/prices",            require("./routes/priceRoutes"));
app.use("/api/orders",            require("./routes/orderRoutes"));
// app.use("/api/images", require("./routes/imageRoutes")); // disabled
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/customer-products", require("./routes/customerProductRoutes"));

// ── Global error handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("API Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Internal server error" : err.message
  });
});

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success:false, message:"Route not found: "+req.method+" "+req.path });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("\n✅ Mahalaxmi Mobile Accessories — Server running");
  console.log("   Port:", PORT);
  console.log("   Mode:", process.env.NODE_ENV || "development");
  console.log("   DB:  ", process.env.SUPABASE_URL?.slice(0,40)+"...\n");
});

module.exports = app;