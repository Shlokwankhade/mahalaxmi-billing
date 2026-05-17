const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { customerProtect } = require("../middleware/customerAuth");
const supabase = require("../config/supabase");
router.post("/", customerProtect, async (req,res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ success:false,message:"Message required" });
    const { data,error } = await supabase.from("messages").insert({ customer_id:req.customer.customer_id,customer_name:req.customer.name,message:message.trim(),sender:"customer",read_by_owner:false }).select().single();
    if (error) throw error;
    res.status(201).json({ success:true,data });
  } catch(err) { res.status(500).json({ success:false,message:err.message }); }
});
router.get("/my", customerProtect, async (req,res) => {
  try {
    const { data,error } = await supabase.from("messages").select("*").eq("customer_id",req.customer.customer_id).order("created_at",{ascending:true});
    if (error) throw error;
    res.json({ success:true,data });
  } catch(err) { res.status(500).json({ success:false,message:err.message }); }
});
router.get("/", protect, async (req,res) => {
  try {
    const { data,error } = await supabase.from("messages").select("*").order("created_at",{ascending:false});
    if (error) throw error;
    res.json({ success:true,data });
  } catch(err) { res.status(500).json({ success:false,message:err.message }); }
});
router.post("/reply", protect, async (req,res) => {
  try {
    const { customer_id,message } = req.body;
    const { data,error } = await supabase.from("messages").insert({ customer_id,message:message.trim(),sender:"owner",customer_name:"Mahalaxmi Store",read_by_owner:true }).select().single();
    if (error) throw error;
    res.status(201).json({ success:true,data });
  } catch(err) { res.status(500).json({ success:false,message:err.message }); }
});
router.patch("/read/:customer_id", protect, async (req,res) => {
  try {
    await supabase.from("messages").update({ read_by_owner:true }).eq("customer_id",req.params.customer_id).eq("sender","customer");
    res.json({ success:true });
  } catch(err) { res.status(500).json({ success:false,message:err.message }); }
});
module.exports = router;