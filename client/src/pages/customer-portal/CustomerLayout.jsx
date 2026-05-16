import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Package, FileText, User, LogOut } from "lucide-react";
import { useCustomerAuthStore } from "../../store/authStore";
import { AppLogoIcon } from "../../components/AppLogo";
import ThemeToggle from "../../components/ThemeToggle";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function CustomerLayout() {
  const { customer, logout } = useCustomerAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const dk = theme === "dark";
  const shopName = customer?.customers?.shop_name || customer?.name || "My Shop";

  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/customer/login"); };

  const nav = dk
    ? { bg:"#0d0d15", border:"rgba(255,255,255,0.06)", text:"white", sub:"rgba(255,255,255,0.3)" }
    : { bg:"#ffffff", border:"rgba(0,0,0,0.08)", text:"#0f0f1a", sub:"rgba(0,0,0,0.4)" };

  return (
    <div style={{ minHeight:"100vh",background:"var(--bg)",fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .c-nav { transition:all 0.15s;text-decoration:none;display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:9px;font-size:12px;font-weight:600;color:${nav.text};opacity:0.5; }
        .c-nav:hover { opacity:1 !important; background:${dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.04)"} !important; }
        .c-nav-active { opacity:1 !important; background:${dk?"rgba(255,255,255,0.1)":"rgba(232,93,36,0.08)"} !important; color:${dk?"white":"#e85d24"} !important; }
      `}</style>
      <nav style={{ background:nav.bg,borderBottom:`0.5px solid ${nav.border}`,padding:"0 24px",height:58,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,backdropFilter:"blur(12px)" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={32} />
          <div>
            <p style={{ fontSize:12,fontWeight:800,color:nav.text,margin:0 }}>Mahalaxmi</p>
            <p style={{ fontSize:9,color:nav.sub,margin:0 }}>Customer Portal</p>
          </div>
        </div>
        <div style={{ display:"flex",gap:2 }}>
          {[{ to:"/customer/products",icon:Package,label:"Products"},{ to:"/customer/orders",icon:ShoppingBag,label:"My Orders"},{ to:"/customer/invoices",icon:FileText,label:"Invoices"},{ to:"/customer/account",icon:User,label:"Account"}].map(n=>(
            <NavLink key={n.to} to={n.to} className={({isActive})=>isActive?"c-nav c-nav-active":"c-nav"}>
              <n.icon style={{ width:14,height:14 }} />{n.label}
            </NavLink>
          ))}
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <ThemeToggle size="sm" />
          <div style={{ textAlign:"right" }}>
            <p style={{ fontSize:12,fontWeight:700,color:nav.text,margin:0 }}>{shopName}</p>
            <div style={{ display:"flex",alignItems:"center",gap:4,justifyContent:"flex-end" }}>
              <div style={{ width:5,height:5,background:"#22c55e",borderRadius:"50%",animation:"pulse 2s infinite" }} />
              <p style={{ fontSize:9,color:nav.sub,margin:0 }}>Customer</p>
            </div>
          </div>
          <button onClick={handleLogout} style={{ display:"flex",alignItems:"center",gap:5,padding:"6px 12px",background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)",color:nav.sub,border:`0.5px solid ${nav.border}`,borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(248,113,113,0.1)";e.currentTarget.style.color="#f87171"}}
            onMouseLeave={e=>{e.currentTarget.style.background=dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)";e.currentTarget.style.color=nav.sub}}>
            <LogOut style={{ width:13,height:13 }} />Logout
          </button>
        </div>
      </nav>
      <main style={{ maxWidth:1280,margin:"0 auto",padding:24 }}>
        <Outlet />
      </main>
    </div>
  );
}