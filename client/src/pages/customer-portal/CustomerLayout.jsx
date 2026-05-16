import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Package, FileText, User, LogOut } from "lucide-react";
import { useCustomerAuthStore } from "../../store/authStore";
import { AppLogoIcon } from "../../components/AppLogo";
import toast from "react-hot-toast";

export default function CustomerLayout() {
  const { customer, logout } = useCustomerAuthStore();
  const navigate = useNavigate();
  const shopName = customer?.customers?.shop_name || customer?.name || "My Shop";

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/customer/login");
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a12", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .cust-nav-link { transition:all 0.15s; opacity:0.6; }
        .cust-nav-link:hover { opacity:1 !important; background:rgba(255,255,255,0.08) !important; }
        .cust-nav-active { opacity:1 !important; background:rgba(255,255,255,0.12) !important; }
      `}</style>

      <nav style={{ background:"#0d0d15", borderBottom:"0.5px solid rgba(255,255,255,0.07)", padding:"0 24px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, backdropFilter:"blur(12px)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <AppLogoIcon size={32} />
          <div>
            <p style={{ fontSize:12, fontWeight:800, color:"white", margin:0 }}>Mahalaxmi</p>
            <p style={{ fontSize:9, color:"rgba(255,255,255,0.3)", margin:0 }}>Customer Portal</p>
          </div>
        </div>

        <div style={{ display:"flex", gap:4 }}>
          {[
            { to:"/customer/products", icon:Package,     label:"Products"  },
            { to:"/customer/orders",   icon:ShoppingBag, label:"My Orders" },
            { to:"/customer/invoices", icon:FileText,    label:"Invoices"  },
            { to:"/customer/account",  icon:User,        label:"Account"   },
          ].map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => isActive ? "cust-nav-link cust-nav-active" : "cust-nav-link"}
              style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 14px", borderRadius:9, fontSize:12, fontWeight:600, textDecoration:"none", color:"white" }}>
              <n.icon style={{ width:14, height:14 }} />
              {n.label}
            </NavLink>
          ))}
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ textAlign:"right" }}>
            <p style={{ fontSize:12, fontWeight:700, color:"white", margin:0 }}>{shopName}</p>
            <div style={{ display:"flex", alignItems:"center", gap:4, justifyContent:"flex-end" }}>
              <div style={{ width:5, height:5, background:"#22c55e", borderRadius:"50%", animation:"pulse 2s infinite" }} />
              <p style={{ fontSize:9, color:"rgba(255,255,255,0.35)", margin:0 }}>Customer</p>
            </div>
          </div>
          <button onClick={handleLogout} style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 12px", background:"rgba(255,255,255,0.05)", color:"rgba(255,255,255,0.6)", border:"0.5px solid rgba(255,255,255,0.08)", borderRadius:8, fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(248,113,113,0.1)";e.currentTarget.style.color="#f87171"}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.color="rgba(255,255,255,0.6)"}}>
            <LogOut style={{ width:13, height:13 }} /> Logout
          </button>
        </div>
      </nav>

      <main style={{ maxWidth:1280, margin:"0 auto", padding:24 }}>
        <Outlet />
      </main>
    </div>
  );
}