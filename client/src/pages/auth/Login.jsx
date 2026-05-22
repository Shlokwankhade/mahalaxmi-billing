import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "https://mahalaxmi-billing-api.onrender.com/api";

export default function Login() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const { data } = await axios.post(API + "/auth/login", { email, password });
      setAuth(data.user, data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password");
    } finally { setLoading(false); }
  };

  const S = {
    page: { minHeight:"100vh", background:"var(--bg)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px 16px", fontFamily:"Inter,system-ui,sans-serif" },
    card: { width:"100%", maxWidth:420, background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:20, padding:"36px 32px", boxShadow:"0 20px 60px rgba(0,0,0,0.2)" },
    inp:  { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"13px 14px", color:"var(--text)", fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"inherit", transition:"border-color 0.15s" },
    lbl:  { fontSize:12, fontWeight:600, color:"var(--text-muted)", marginBottom:6, display:"block" },
  };

  return (
    <div style={S.page}>

      {/* Logo */}
      <div style={{ textAlign:"center", marginBottom:28 }}>
        <div style={{ width:56,height:56,borderRadius:16,background:"var(--brand)",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:28,marginBottom:14,boxShadow:"0 8px 24px rgba(234,88,12,0.4)" }}>
          M
        </div>
        <h2 style={{ fontSize:16,fontWeight:800,color:"var(--text)",margin:"0 0 4px" }}>Mahalaxmi Mobile Accessories</h2>
        <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>U&amp;i Authorised Distributor</p>
      </div>

      <div style={S.card}>
        <h1 style={{ fontSize:22,fontWeight:900,color:"var(--text)",margin:"0 0 6px",letterSpacing:"-0.4px" }}>Owner Sign In</h1>
        <p style={{ fontSize:13,color:"var(--text-muted)",margin:"0 0 24px" }}>Access your billing dashboard</p>

        {error && (
          <div style={{ background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",borderRadius:10,padding:"10px 14px",marginBottom:18,fontSize:13,color:"var(--danger)",fontWeight:500 }}>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div style={{ marginBottom:16 }}>
            <label style={S.lbl}>Email</label>
            <input
              style={S.inp}
              type="email"
              placeholder="owner@mahalaxmi.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom:24 }}>
            <label style={S.lbl}>Password</label>
            <div style={{ position:"relative" }}>
              <input
                style={{ ...S.inp, paddingRight:44 }}
                type={showPwd ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",padding:4,display:"flex",alignItems:"center" }}
              >
                {showPwd ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ width:"100%",padding:"13px",borderRadius:12,background:"var(--brand)",border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:loading?"not-allowed":"pointer",fontFamily:"inherit",opacity:loading?0.75:1,boxShadow:"0 4px 14px rgba(234,88,12,0.4)",transition:"all 0.15s" }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={{ marginTop:20, display:"flex", flexDirection:"column", gap:10, alignItems:"center" }}>
          <Link to="/register" style={{ fontSize:13,color:"var(--text-muted)",textDecoration:"none" }}>
            New business? <span style={{ color:"var(--brand)",fontWeight:700 }}>Start free trial</span>
          </Link>
          <Link to="/customer/login" style={{ fontSize:13,color:"var(--brand)",fontWeight:600,textDecoration:"none" }}>
            Customer Portal
          </Link>
        </div>
      </div>
    </div>
  );
}