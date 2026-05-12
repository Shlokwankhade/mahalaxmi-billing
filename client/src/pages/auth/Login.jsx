import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Eye, EyeOff, Package, Shield, FileText, TrendingUp } from "lucide-react";
import { authAPI } from "../../services/api";
import useAuthStore from "../../store/authStore";

const APP = "Mahalaxmi Mobile Accessories";

export default function Login() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState:{errors} } = useForm();
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.login(data);
      setAuth(res.data.user, res.data.token);
      toast.success("Welcome back, " + res.data.user.name + "!");
      navigate("/dashboard");
    } catch(err) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",display:"flex",fontFamily:"Inter,system-ui,sans-serif"}}>
      {/* LEFT PANEL */}
      <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",padding:"48px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-100,right:-100,width:300,height:300,background:"radial-gradient(circle,rgba(232,93,36,0.1),transparent 70%)",pointerEvents:"none"}} />
        <Link to="/" style={{display:"flex",alignItems:"center",gap:10,marginBottom:48,textDecoration:"none"}}>
          <div style={{width:36,height:36,background:"#e85d24",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:18,height:18,color:"white"}} /></div>
          <span style={{fontSize:14,fontWeight:800,color:"white"}}>{APP}</span>
        </Link>
        <h1 style={{fontSize:32,fontWeight:900,color:"white",marginBottom:10,lineHeight:1.2}}>Welcome back,<br /><span style={{color:"#e85d24"}}>Owner</span></h1>
        <p style={{fontSize:13,color:"#9ca3af",marginBottom:36,lineHeight:1.7}}>Sign in to your owner dashboard to manage your U&i mobile accessories store</p>
        {[{icon:TrendingUp,text:"Real-time sales analytics and revenue tracking"},{icon:FileText,text:"Create and download professional PDF invoices"},{icon:Package,text:"Live inventory with camera photo capture"},{icon:Shield,text:"Custom pricing per shop, staff access control"}].map(f=>(
          <div key={f.text} style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{width:32,height:32,background:"rgba(232,93,36,0.12)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><f.icon style={{width:16,height:16,color:"#e85d24"}} /></div>
            <span style={{fontSize:12,color:"#9ca3af"}}>{f.text}</span>
          </div>
        ))}
        <div style={{marginTop:32,padding:16,background:"rgba(255,255,255,0.04)",borderRadius:10,border:"0.5px solid rgba(255,255,255,0.08)"}}>
          <p style={{fontSize:11,color:"#6b7280",marginBottom:4}}>Demo credentials</p>
          <p style={{fontSize:12,fontFamily:"monospace",color:"#9ca3af"}}>owner@mahalaxmi.com / Admin@123</p>
        </div>
      </div>

      {/* RIGHT PANEL - FORM */}
      <div style={{width:420,background:"white",display:"flex",alignItems:"center",justifyContent:"center",padding:"48px 40px"}}>
        <div style={{width:"100%"}}>
          <h2 style={{fontSize:22,fontWeight:800,color:"#111827",marginBottom:6}}>Owner Sign In</h2>
          <p style={{fontSize:12,color:"#9ca3af",marginBottom:28}}>Enter your credentials to access the owner panel</p>

          <form onSubmit={handleSubmit(onSubmit)} style={{display:"flex",flexDirection:"column",gap:16}}>
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="owner@mahalaxmi.com"
                {...register("email",{required:"Email required"})} />
              {errors.email && <p style={{color:"#ef4444",fontSize:11,marginTop:4}}>{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <div style={{position:"relative"}}>
                <input type={showPass?"text":"password"} className="input" placeholder="••••••••" style={{paddingRight:40}}
                  {...register("password",{required:"Password required"})} />
                <button type="button" onClick={()=>setShowPass(!showPass)}
                  style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",border:"none",background:"transparent",cursor:"pointer",color:"#9ca3af",display:"flex",padding:0}}>
                  {showPass ? <EyeOff style={{width:16,height:16}} /> : <Eye style={{width:16,height:16}} />}
                </button>
              </div>
              {errors.password && <p style={{color:"#ef4444",fontSize:11,marginTop:4}}>{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading}
              style={{width:"100%",padding:"12px",background:loading?"#f97316":"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s",marginTop:4}}>
              {loading ? "Signing in..." : "Sign in to Owner Panel"}
            </button>
          </form>

          <div style={{marginTop:24,padding:1,background:"linear-gradient(135deg,#e85d24,#f97316)",borderRadius:10}}>
            <div style={{background:"#f9fafb",borderRadius:9,padding:"14px 16px",textAlign:"center"}}>
              <p style={{fontSize:11,color:"#9ca3af",marginBottom:4}}>Are you a customer/shop owner?</p>
              <button onClick={()=>navigate("/customer/login")} style={{fontSize:12,fontWeight:700,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>
                Go to Customer Portal →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}