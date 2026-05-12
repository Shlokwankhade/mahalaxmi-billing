import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Eye, EyeOff, Package, ShoppingBag, FileText, Star } from "lucide-react";
import { customerAuthAPI } from "../../services/api";
import { useCustomerAuthStore } from "../../store/authStore";

const APP = "Mahalaxmi Mobile Accessories";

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
      toast.success("Welcome, " + res.data.user.name + "!");
      navigate("/customer/products");
    } catch(err) {
      toast.error(err.response?.data?.message || "Invalid credentials. Contact Mahalaxmi store.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",display:"flex",fontFamily:"Inter,system-ui,sans-serif"}}>
      <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",padding:"48px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-100,right:-100,width:300,height:300,background:"radial-gradient(circle,rgba(124,58,237,0.1),transparent 70%)",pointerEvents:"none"}} />
        <Link to="/" style={{display:"flex",alignItems:"center",gap:10,marginBottom:48,textDecoration:"none"}}>
          <div style={{width:36,height:36,background:"#e85d24",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:18,height:18,color:"white"}} /></div>
          <span style={{fontSize:14,fontWeight:800,color:"white"}}>{APP}</span>
        </Link>
        <h1 style={{fontSize:32,fontWeight:900,color:"white",marginBottom:10,lineHeight:1.2}}>Customer<br /><span style={{color:"#a78bfa"}}>Portal Login</span></h1>
        <p style={{fontSize:13,color:"#9ca3af",marginBottom:36,lineHeight:1.7}}>Access your shop portal to browse products, view your exclusive prices, and track your orders</p>
        {[{icon:ShoppingBag,text:"Browse complete U&i product catalog with photos"},{icon:Star,text:"See your exclusive custom prices from Mahalaxmi"},{icon:FileText,text:"View all past invoices and download PDFs anytime"},{icon:Package,text:"Place order requests and track status"}].map(f=>(
          <div key={f.text} style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{width:32,height:32,background:"rgba(124,58,237,0.12)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><f.icon style={{width:16,height:16,color:"#a78bfa"}} /></div>
            <span style={{fontSize:12,color:"#9ca3af"}}>{f.text}</span>
          </div>
        ))}
        <div style={{marginTop:24,padding:14,background:"rgba(124,58,237,0.08)",borderRadius:10,border:"0.5px solid rgba(124,58,237,0.2)"}}>
          <p style={{fontSize:11,color:"#9ca3af"}}>Don't have access? Contact Mahalaxmi store to get your login credentials.</p>
          <p style={{fontSize:12,fontWeight:700,color:"#a78bfa",marginTop:4}}>Call: 9359540810</p>
        </div>
      </div>

      <div style={{width:420,background:"white",display:"flex",alignItems:"center",justifyContent:"center",padding:"48px 40px"}}>
        <div style={{width:"100%"}}>
          <h2 style={{fontSize:22,fontWeight:800,color:"#111827",marginBottom:6}}>Shop Login</h2>
          <p style={{fontSize:12,color:"#9ca3af",marginBottom:28}}>Enter credentials provided by Mahalaxmi store</p>

          <form onSubmit={handleSubmit(onSubmit)} style={{display:"flex",flexDirection:"column",gap:16}}>
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="yourshop@email.com"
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
              style={{width:"100%",padding:"12px",background:loading?"#9333ea":"#7c3aed",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s",marginTop:4}}>
              {loading ? "Signing in..." : "Access My Shop Portal"}
            </button>
          </form>

          <div style={{marginTop:24,padding:14,background:"#f9fafb",borderRadius:10,border:"0.5px solid #e5e7eb",textAlign:"center"}}>
            <p style={{fontSize:11,color:"#9ca3af",marginBottom:4}}>Are you the store owner?</p>
            <button onClick={()=>navigate("/login")} style={{fontSize:12,fontWeight:700,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>
              Go to Owner Panel →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}