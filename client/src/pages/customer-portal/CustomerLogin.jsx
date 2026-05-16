import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Eye, EyeOff, ShoppingBag, FileText, Star, Package, ArrowRight } from "lucide-react";
import { customerAuthAPI } from "../../services/api";
import { useCustomerAuthStore } from "../../store/authStore";
import { AppLogo } from "../../components/AppLogo";

export default function CustomerLogin() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState:{errors} } = useForm();
  const { setAuth } = useCustomerAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await customerAuthAPI.login(data);
      setAuth(res.data.user, res.data.token);
      toast.success("Welcome!");
      navigate("/customer/products");
    } catch(err) {
      toast.error(err.response?.data?.message || "Invalid credentials. Contact Mahalaxmi store.");
    } finally { setLoading(false); }
  };

  const features = [
    { icon:ShoppingBag, text:"Browse complete U&i product catalog with photos" },
    { icon:Star,        text:"See your exclusive custom prices from Mahalaxmi" },
    { icon:FileText,    text:"View all invoices and download PDFs anytime" },
    { icon:Package,     text:"Place order requests and track status" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:"#060609", display:"flex", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}} @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}} @keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>

      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", padding:"48px 56px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)", backgroundSize:"48px 48px", pointerEvents:"none" }} />
        <div style={{ position:"absolute", top:"15%", right:"5%", width:220, height:220, borderRadius:"50%", background:"radial-gradient(circle,rgba(124,58,237,0.08) 0%,transparent 70%)", animation:"float 6s ease-in-out infinite", pointerEvents:"none" }} />

        <div style={{ marginBottom:40, animation:"fadeUp 0.5s ease both" }}>
          <AppLogo size={34} />
        </div>

        <h1 style={{ fontSize:32, fontWeight:900, color:"white", marginBottom:10, lineHeight:1.15, animation:"fadeUp 0.6s ease 0.1s both", letterSpacing:"-0.02em" }}>
          Customer<br /><span style={{ color:"#a78bfa" }}>Portal Login</span>
        </h1>
        <p style={{ fontSize:14, color:"rgba(255,255,255,0.4)", marginBottom:36, lineHeight:1.7, animation:"fadeUp 0.6s ease 0.15s both" }}>
          Access your shop portal to browse products, view your exclusive prices and track orders
        </p>

        <div style={{ display:"flex", flexDirection:"column", gap:12, animation:"fadeUp 0.6s ease 0.2s both" }}>
          {features.map(f => (
            <div key={f.text} style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:32, height:32, background:"rgba(124,58,237,0.1)", border:"0.5px solid rgba(124,58,237,0.2)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <f.icon style={{ width:15, height:15, color:"#a78bfa" }} />
              </div>
              <span style={{ fontSize:13, color:"rgba(255,255,255,0.5)" }}>{f.text}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop:36, padding:"14px 16px", background:"rgba(124,58,237,0.05)", border:"0.5px solid rgba(124,58,237,0.15)", borderRadius:10, animation:"fadeUp 0.6s ease 0.3s both" }}>
          <p style={{ fontSize:12, color:"rgba(255,255,255,0.35)", margin:0 }}>Do not have access? Contact Mahalaxmi store.</p>
          <p style={{ fontSize:13, fontWeight:700, color:"#a78bfa", margin:"4px 0 0" }}>Call: 9359540810</p>
        </div>
      </div>

      <div style={{ width:440, background:"#0d0d15", borderLeft:"0.5px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", padding:"48px 44px" }}>
        <div style={{ width:"100%" }}>
          <h2 style={{ fontSize:22, fontWeight:800, color:"white", marginBottom:6 }}>Shop Login</h2>
          <p style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginBottom:28 }}>Enter credentials provided by Mahalaxmi store</p>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div>
              <label style={{ fontSize:11, fontWeight:600, color:"rgba(255,255,255,0.5)", display:"block", marginBottom:7 }}>Email address</label>
              <input type="email" placeholder="yourshop@email.com"
                style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:"0.5px solid rgba(255,255,255,0.1)", borderRadius:9, padding:"11px 14px", fontSize:13, color:"white", outline:"none", fontFamily:"inherit", transition:"border-color 0.2s" }}
                onFocus={e=>e.target.style.borderColor="rgba(124,58,237,0.5)"}
                onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"}
                {...register("email",{required:"Email required"})} />
              {errors.email && <p style={{ color:"#f87171", fontSize:11, marginTop:5 }}>{errors.email.message}</p>}
            </div>
            <div>
              <label style={{ fontSize:11, fontWeight:600, color:"rgba(255,255,255,0.5)", display:"block", marginBottom:7 }}>Password</label>
              <div style={{ position:"relative" }}>
                <input type={showPass?"text":"password"} placeholder="••••••••"
                  style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:"0.5px solid rgba(255,255,255,0.1)", borderRadius:9, padding:"11px 44px 11px 14px", fontSize:13, color:"white", outline:"none", fontFamily:"inherit", transition:"border-color 0.2s" }}
                  onFocus={e=>e.target.style.borderColor="rgba(124,58,237,0.5)"}
                  onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"}
                  {...register("password",{required:"Password required"})} />
                <button type="button" onClick={()=>setShowPass(!showPass)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", border:"none", background:"transparent", cursor:"pointer", color:"rgba(255,255,255,0.3)", display:"flex", padding:0 }}>
                  {showPass ? <EyeOff style={{ width:16,height:16 }} /> : <Eye style={{ width:16,height:16 }} />}
                </button>
              </div>
              {errors.password && <p style={{ color:"#f87171", fontSize:11, marginTop:5 }}>{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading} style={{ width:"100%", padding:"12px", background:loading?"rgba(124,58,237,0.5)":"#7c3aed", color:"white", border:"none", borderRadius:10, fontSize:14, fontWeight:700, cursor:loading?"not-allowed":"pointer", transition:"all 0.2s", marginTop:4, fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, position:"relative", overflow:"hidden" }}>
              {!loading && <div style={{ position:"absolute", top:0, left:"-100%", width:"100%", height:"100%", background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)", animation:"shimmer 2s infinite" }} />}
              {loading ? "Signing in..." : <><ArrowRight style={{ width:16,height:16 }} /> Access My Shop Portal</>}
            </button>
          </form>

          <div style={{ marginTop:20, padding:14, background:"rgba(255,255,255,0.03)", border:"0.5px solid rgba(255,255,255,0.06)", borderRadius:10, textAlign:"center" }}>
            <p style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginBottom:6 }}>Are you the store owner?</p>
            <button onClick={()=>navigate("/login")} style={{ fontSize:13, fontWeight:700, color:"#e85d24", background:"none", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:4, margin:"0 auto" }}>
              Go to Owner Panel <ArrowRight style={{ width:13,height:13 }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}