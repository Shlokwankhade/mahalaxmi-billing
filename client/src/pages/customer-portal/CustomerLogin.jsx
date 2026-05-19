import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight, ShoppingBag } from "lucide-react";
import { customerAuthAPI } from "../../services/api";
import useCustomerAuthStore from "../../store/authStore";
import useThemeStore from "../../store/themeStore";
import ThemeToggle from "../../components/ThemeToggle";

export default function CustomerLogin() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState:{ errors } } = useForm();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const dk = theme === "dark";

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await customerAuthAPI.login(data);
      const store = useCustomerAuthStore.getState();
      if (store.setCustomerAuth) store.setCustomerAuth(res.data.customer, res.data.token);
      else {
        localStorage.setItem("customer_token", res.data.token);
        localStorage.setItem("customer_user", JSON.stringify(res.data.customer));
      }
      toast.success("Welcome!");
      navigate("/customer/products");
    } catch(err) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally { setLoading(false); }
  };

  const bg      = dk ? "#060609" : "#f2f2f8";
  const cardBg  = dk ? "#111120" : "#ffffff";
  const border  = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const text    = dk ? "white" : "#111118";
  const muted   = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const inputBg = dk ? "rgba(255,255,255,0.05)" : "#f9f9f9";
  const inputBdr= dk ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.12)";

  return (
    <div style={{ minHeight:"100vh", minHeight:"100dvh", background:bg, fontFamily:"Inter,system-ui,sans-serif", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"16px", overflowX:"hidden", width:"100%", boxSizing:"border-box" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .li:focus{border-color:rgba(124,58,237,0.5)!important;box-shadow:0 0 0 3px rgba(124,58,237,0.1)!important;outline:none!important}
        *{box-sizing:border-box}
      `}</style>

      {/* Theme toggle */}
      <div style={{ position:"fixed", top:14, right:16, zIndex:10 }}>
        <ThemeToggle size="sm" />
      </div>

      {/* Logo */}
      <div style={{ marginBottom:24, animation:"fadeUp 0.4s ease both", textAlign:"center" }}>
        <div style={{ width:60, height:60, background:"linear-gradient(135deg,#7c3aed,#6d28d9)", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px" }}>
          <ShoppingBag style={{ width:28, height:28, color:"white" }} />
        </div>
        <p style={{ fontSize:14, fontWeight:700, color:text, margin:0 }}>Mahalaxmi Mobile Accessories</p>
        <p style={{ fontSize:11, color:muted, margin:"4px 0 0" }}>Customer Portal</p>
      </div>

      {/* Card */}
      <div style={{ width:"100%", maxWidth:400, background:cardBg, border:`0.5px solid ${border}`, borderRadius:18, padding:24, boxShadow:dk?"0 20px 60px rgba(0,0,0,0.4)":"0 8px 40px rgba(0,0,0,0.08)", animation:"fadeUp 0.5s ease 0.1s both" }}>
        <h2 style={{ fontSize:20, fontWeight:800, color:text, margin:"0 0 4px" }}>Shop Login</h2>
        <p style={{ fontSize:12, color:muted, margin:"0 0 20px" }}>Enter credentials provided by Mahalaxmi store</p>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:muted, display:"block", marginBottom:7 }}>Email address</label>
            <input type="email" placeholder="yourshop@email.com" className="li"
              style={{ width:"100%", background:inputBg, border:`0.5px solid ${inputBdr}`, borderRadius:10, padding:"13px 14px", fontSize:16, color:text, outline:"none", fontFamily:"inherit" }}
              {...register("email", { required:"Email required" })} />
            {errors.email && <p style={{ color:"#ef4444", fontSize:11, marginTop:4 }}>{errors.email.message}</p>}
          </div>

          <div>
            <label style={{ fontSize:12, fontWeight:600, color:muted, display:"block", marginBottom:7 }}>Password</label>
            <div style={{ position:"relative" }}>
              <input type={showPass?"text":"password"} placeholder="••••••••" className="li"
                style={{ width:"100%", background:inputBg, border:`0.5px solid ${inputBdr}`, borderRadius:10, padding:"13px 48px 13px 14px", fontSize:16, color:text, outline:"none", fontFamily:"inherit" }}
                {...register("password", { required:"Password required" })} />
              <button type="button" onClick={()=>setShowPass(!showPass)}
                style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", border:"none", background:"transparent", cursor:"pointer", color:muted, display:"flex", padding:4 }}>
                {showPass ? <EyeOff style={{ width:18,height:18 }} /> : <Eye style={{ width:18,height:18 }} />}
              </button>
            </div>
            {errors.password && <p style={{ color:"#ef4444", fontSize:11, marginTop:4 }}>{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading}
            style={{ width:"100%", padding:"14px", background:loading?"rgba(124,58,237,0.5)":"#7c3aed", color:"white", border:"none", borderRadius:12, fontSize:15, fontWeight:800, cursor:loading?"not-allowed":"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:4 }}>
            {loading ? "Signing in..." : <><ArrowRight style={{ width:18,height:18 }} /> Access My Shop Portal</>}
          </button>
        </form>

        {/* Help */}
        <div style={{ marginTop:16, padding:"12px 14px", background:dk?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)", border:`0.5px solid ${border}`, borderRadius:10, textAlign:"center" }}>
          <p style={{ fontSize:11, color:muted, margin:0 }}>Do not have access?</p>
          <p style={{ fontSize:11, color:muted, margin:"2px 0 0" }}>Contact Mahalaxmi store.</p>
          <a href="tel:9359540810" style={{ fontSize:13, fontWeight:700, color:"#7c3aed", textDecoration:"none", display:"block", marginTop:4 }}>Call: 9359540810</a>
        </div>
      </div>

      {/* Owner link */}
      <button onClick={()=>navigate("/login")}
        style={{ marginTop:20, fontSize:13, fontWeight:600, color:muted, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", animation:"fadeUp 0.5s ease 0.2s both" }}>
        Are you the store owner? <span style={{ color:"#e85d24" }}>Go to Owner Panel →</span>
      </button>
    </div>
  );
}