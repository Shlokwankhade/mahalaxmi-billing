const bcrypt = require("bcryptjs");
require("dotenv").config();
const supabase = require("./config/supabase");

const [table, email, newPassword] = process.argv.slice(2);
if (!table || !email || !newPassword) {
  console.error("Usage: node reset-password.js <users|customer_users> <email> <new-password>");
  process.exit(1);
}
if (!["users", "customer_users"].includes(table)) {
  console.error("table must be 'users' or 'customer_users'");
  process.exit(1);
}

(async () => {
  const hash = await bcrypt.hash(newPassword, 12);
  console.log("Generated hash prefix:", hash.slice(0, 20) + "...");

  const { data, error } = await supabase
    .from(table)
    .update({ password: hash })
    .eq("email", email.toLowerCase().trim())
    .select("id, email");

  if (error) { console.error("DB error:", error); process.exit(1); }
  if (!data || data.length === 0) {
    console.error("No row updated — email not found in table:", table);
    process.exit(1);
  }
  console.log("Updated:", data);
})();
