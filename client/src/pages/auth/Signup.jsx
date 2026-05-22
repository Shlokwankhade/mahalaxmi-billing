import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";


export default function Signup() {
  const [form, setForm] = useState({ name:"", email:"", password:"", business_name:"", business_phone:"", business_city:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch(import.meta.env.VITE_API_URL.replace("/api","") + "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setAuth(data.user, data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const S = {
    page: { minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", padding:"24px 16px", fontFamily:"Inter,system-ui,sans-serif" },
    box:  { width:"100%", maxWidth:460, background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:20, padding:"36px 32px" },
    inp:  { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:10, padding:"12px 14px", color:"var(--text)", fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"inherit" },
    lbl:  { fontSize:12, fontWeight:600, color:"var(--text-muted)", marginBottom:6, display:"block" },
  };

  return (
    <div style={S.page}>
      <div style={S.box}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ width:52,height:52,borderRadius:14,background:"var(--brand)",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:26,marginBottom:12,boxShadow:"0 6px 20px rgba(234,88,12,0.35)" }}>🏪</div>
          <h1 style={{ fontSize:22,fontWeight:900,color:"var(--text)",margin:"0 0 4px",letterSpacing:"-0.5px" }}>Start your free trial</h1>
          <p style={{ fontSize:13,color:"var(--text-muted)",margin:0 }}>14 days free · No credit card required</p>
        </div>

        {error && (
          <div style={{ background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",borderRadius:10,padding:"10px 14px",marginBottom:20,fontSize:13,color:"var(--danger)",fontWeight:500 }}>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
            <div>
              <label style={S.lbl}>Your Name *</label>
              <input style={S.inp} name="name" placeholder="Ramesh Kumar" value={form.name} onChange={handle} required/>
            </div>
            <div>
              <label style={S.lbl}>Business Name</label>
              <input style={S.inp} name="business_name" placeholder="Kumar Mobile Store" value={form.business_name} onChange={handle}/>
            </div>
          </div>

          <div style={{ marginBottom:12 }}>
            <label style={S.lbl}>Email Address *</label>
            <input style={S.inp} name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handle} required/>
          </div>

          <div style={{ marginBottom:12 }}>
            <label style={S.lbl}>Password *</label>
            <input style={S.inp} name="password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={handle} required minLength={6}/>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
            <div>
              <label style={S.lbl}>Phone</label>
              <input style={S.inp} name="business_phone" placeholder="9876543210" value={form.business_phone} onChange={handle}/>
            </div>
            <div>
              <label style={S.lbl}>City</label>
              <input style={S.inp} name="business_city" placeholder="Pune" value={form.business_city} onChange={handle}/>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{ width:"100%",padding:"13px",borderRadius:12,background:"var(--brand)",border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:loading?"not-allowed":"pointer",fontFamily:"inherit",opacity:loading?0.7:1 }}>
            {loading ? "Creating account..." : "Create Free Account →"}
          </button>
        </form>

        <p style={{ textAlign:"center",fontSize:13,color:"var(--text-muted)",marginTop:20,margin:"20px 0 0" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color:"var(--brand)",fontWeight:700,textDecoration:"none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}