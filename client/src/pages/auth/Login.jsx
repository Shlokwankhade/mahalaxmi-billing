import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { authAPI } from "../../services/api";
import useAuthStore from "../../store/authStore";
import useThemeStore from "../../store/themeStore";
import { AppLogo, AppLogoIcon } from "../../components/AppLogo";
import ThemeToggle from "../../components/ThemeToggle";

export default function Login() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState:{ errors } } = useForm();
  const { setAuth } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const dk = theme === "dark";

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.login(data);
      setAuth(res.data.user, res.data.token);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch(err) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally { setLoading(false); }
  };

  const bg      = dk ? "#060609" : "#f2f2f8";
  const cardBg  = dk ? "#111120" : "#ffffff";
  const border  = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const text    = dk ? "white" : "#111118";
  const muted   = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const inputBg = dk ? "rgba(255,255,255,0.05)" : "#ffffff";
  const inputBdr= dk ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.12)";

  return (
    <div style={{ minHeight:"100vh", background:bg, fontFamily:"Inter,system-ui,sans-serif", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16 }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .li:focus{border-color:rgba(232,93,36,0.5) !important;box-shadow:0 0 0 3px rgba(232,93,36,0.1) !important;}
      `}</style>

      {/* Theme toggle top right */}
      <div style={{ position:"fixed", top:14, right:16, zIndex:10 }}>
        <ThemeToggle size="sm" />
      </div>

      {/* Logo */}
      <div style={{ marginBottom:24, animation:"fadeUp 0.4s ease both", textAlign:"center" }}>
        <AppLogoIcon size={56} />
        <p style={{ fontSize:13, fontWeight:700, color:text, margin:"10px 0 2px" }}>Mahalaxmi Mobile Accessories</p>
        <p style={{ fontSize:10, color:muted, margin:0 }}>U&i Authorised Distributor</p>
      </div>

      {/* Card */}
      <div style={{ width:"100%", maxWidth:400, background:cardBg, border:`0.5px solid ${border}`, borderRadius:18, padding:24, boxShadow:dk?"0 20px 60px rgba(0,0,0,0.4)":"0 8px 40px rgba(0,0,0,0.08)", animation:"fadeUp 0.5s ease 0.1s both" }}>
        <h2 style={{ fontSize:20, fontWeight:800, color:text, margin:"0 0 4px" }}>Owner Sign In</h2>
        <p style={{ fontSize:12, color:muted, margin:"0 0 20px" }}>Access your billing dashboard</p>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:muted, display:"block", marginBottom:7 }}>Email</label>
            <input type="email" placeholder="owner@mahalaxmi.com" className="li"
              style={{ width:"100%", background:inputBg, border:`0.5px solid ${inputBdr}`, borderRadius:10, padding:"13px 14px", fontSize:14, color:text, outline:"none", fontFamily:"inherit", transition:"all 0.2s" }}
              {...register("email", { required:"Email required" })} />
            {errors.email && <p style={{ color:"#ef4444", fontSize:11, marginTop:4 }}>{errors.email.message}</p>}
          </div>

          <div>
            <label style={{ fontSize:12, fontWeight:600, color:muted, display:"block", marginBottom:7 }}>Password</label>
            <div style={{ position:"relative" }}>
              <input type={showPass?"text":"password"} placeholder="••••••••" className="li"
                style={{ width:"100%", background:inputBg, border:`0.5px solid ${inputBdr}`, borderRadius:10, padding:"13px 48px 13px 14px", fontSize:14, color:text, outline:"none", fontFamily:"inherit", transition:"all 0.2s" }}
                {...register("password", { required:"Password required" })} />
              <button type="button" onClick={()=>setShowPass(!showPass)}
                style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", border:"none", background:"transparent", cursor:"pointer", color:muted, display:"flex", padding:4 }}>
                {showPass ? <EyeOff style={{ width:18,height:18 }} /> : <Eye style={{ width:18,height:18 }} />}
              </button>
            </div>
            {errors.password && <p style={{ color:"#ef4444", fontSize:11, marginTop:4 }}>{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading}
            style={{ width:"100%", padding:"14px", background:loading?"rgba(232,93,36,0.5)":"#e85d24", color:"white", border:"none", borderRadius:12, fontSize:15, fontWeight:800, cursor:loading?"not-allowed":"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:4 }}>
            {loading ? "Signing in..." : <><ArrowRight style={{ width:18,height:18 }} /> Sign In</>}
          </button>
        </form>

        {/* Demo credentials */}
        <div style={{ marginTop:16, padding:"10px 14px", background:dk?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)", border:`0.5px solid ${border}`, borderRadius:10 }}>
          <p style={{ fontSize:10, color:muted, margin:"0 0 3px", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>Demo</p>
          <p style={{ fontSize:12, fontFamily:"monospace", color:text, margin:0 }}>owner@mahalaxmi.com / Admin@123</p>
        </div>
      </div>

      {/* Customer portal link */}
      <button onClick={()=>navigate("/customer/login")}
        style={{ marginTop:20, fontSize:13, fontWeight:600, color:"#e85d24", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", animation:"fadeUp 0.5s ease 0.2s both" }}>
        Customer Portal → 
      </button>
    </div>
  );
}