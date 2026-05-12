const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(morgan("dev"));

app.get("/api/health", async (req, res) => {
  try {
    const supabase = require("./config/supabase");
    const { error } = await supabase.from("users").select("id").limit(1);
    res.json({
      status: error ? "DB Error" : "OK",
      app: "Mahalaxmi Mobile Accessories",
      timestamp: new Date()
    });
  } catch(e) { res.json({ status: "Error: " + e.message }); }
});

app.use("/api/auth",             require("./routes/authRoutes"));
app.use("/api/customer-auth",    require("./routes/customerAuthRoutes"));
app.use("/api/products",         require("./routes/productRoutes"));
app.use("/api/invoices",         require("./routes/invoiceRoutes"));
app.use("/api/customers",        require("./routes/customerRoutes"));
app.use("/api/analytics",        require("./routes/analyticsRoutes"));
app.use("/api/stock",            require("./routes/stockRoutes"));
app.use("/api/prices",           require("./routes/priceRoutes"));
app.use("/api/orders",           require("./routes/orderRoutes"));
app.use("/api/images",           require("./routes/imageRoutes"));
app.use("/api/reports",          require("./routes/reportsRoutes"));
app.use("/api/customer-products",require("./routes/customerProductRoutes"));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Mahalaxmi Mobile Accessories — Server on port " + PORT));

module.exports = app;