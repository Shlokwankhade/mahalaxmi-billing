require("dotenv").config();
const supabase = require("./config/supabase");
(async () => {
  for (const table of ["users", "customer_users"]) {
    const { data, error } = await supabase
      .from(table)
      .select("id, email, password, " + (table === "users" ? "role" : "is_active"));
    console.log("\n=== " + table + " ===");
    if (error) { console.log("ERROR:", error.message); continue; }
    if (!data || data.length === 0) { console.log("(no rows)"); continue; }
    data.forEach(r => {
      const pw = r.password || "";
      const state = pw.startsWith("$2a$") || pw.startsWith("$2b$")
        ? "bcrypt OK"
        : pw.length === 0 ? "EMPTY" : "NOT bcrypt (" + pw.slice(0,12) + "...)";
      console.log({ id: r.id, email: r.email, extra: r.role ?? r.is_active, pw_state: state });
    });
  }
})();
