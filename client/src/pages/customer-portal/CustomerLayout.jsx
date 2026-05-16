import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, Package, FileText, User, LogOut, Menu, X } from "lucide-react";
import { useCustomerAuthStore } from "../../store/authStore";
import { AppLogoIcon } from "../../components/AppLogo";
import ThemeToggle from "../../components/ThemeToggle";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

const navItems = [
  { to:"/customer/products", icon:Package,     label:"Products"  },
  { to:"/customer/orders",   icon:ShoppingBag, label:"Orders"    },
  { to:"/customer/invoices", icon:FileText,    label:"Invoices"  },
  { to:"/customer/account",  icon:User,        label:"Account"   },
];

export default function CustomerLayout() {
  const { customer, logout } = useCustomerAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const dk = theme === "dark";
  const shopName = customer?.customers?.shop_name || customer?.name || "My Shop";

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/customer/login"); };

  const nav = {
    bg:     dk ? "#0d0d15"                 : "#ffffff",
    border: dk ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    text:   dk ? "white"                   : "#111118",
    sub:    dk ? "rgba(255,255,255,0.35)"  : "#8888a8",
    active: dk ? "rgba(255,255,255,0.12)"  : "rgba(232,93,36,0.08)",
    actTxt: dk ? "white"                   : "#e85d24",
  };

  return (
    <div style={{ minHeight:"100vh",background:"var(--bg)",fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .c-link{transition:all 0.15s;text-decoration:none;}
      `}</style>

      {/* TOP NAV */}
      <nav style={{ background:nav.bg,borderBottom:`0.5px solid ${nav.border}`,padding:`0 ${isMobile?14:24}px`,height:isMobile?52:58,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,backdropFilter:"blur(12px)" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={28} />
          {!isMobile && (
            <div>
              <p style={{ fontSize:12,fontWeight:800,color:nav.text,margin:0 }}>Mahalaxmi</p>
              <p style={{ fontSize:9,color:nav.sub,margin:0 }}>Customer Portal</p>
            </div>
          )}
        </div>

        {/* Desktop nav links */}
        {!isMobile && (
          <div style={{ display:"flex",gap:2 }}>
            {navItems.map(n => (
              <NavLink key={n.to} to={n.to} className="c-link"
                style={({ isActive }) => ({
                  display:"flex",alignItems:"center",gap:6,padding:"7px 14px",borderRadius:9,
                  fontSize:12,fontWeight:isActive?700:500,
                  background:isActive?nav.active:"transparent",
                  color:isActive?nav.actTxt:nav.sub,
                  opacity:isActive?1:0.75,
                })}>
                <n.icon style={{ width:14,height:14 }} />{n.label}
              </NavLink>
            ))}
          </div>
        )}

        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <ThemeToggle size="sm" />
          {!isMobile && (
            <div style={{ textAlign:"right" }}>
              <p style={{ fontSize:11,fontWeight:700,color:nav.text,margin:0 }}>{shopName}</p>
              <div style={{ display:"flex",alignItems:"center",gap:4,justifyContent:"flex-end" }}>
                <div style={{ width:5,height:5,background:"#22c55e",borderRadius:"50%",animation:"pulse 2s infinite" }} />
                <p style={{ fontSize:9,color:nav.sub,margin:0 }}>Customer</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={{ display:"flex",alignItems:"center",gap:5,padding:"6px 10px",background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)",color:nav.sub,border:`0.5px solid ${nav.border}`,borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.color="#f87171"}}
            onMouseLeave={e=>{e.currentTarget.style.color=nav.sub}}>
            <LogOut style={{ width:13,height:13 }} />
            {!isMobile && "Logout"}
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth:1280,margin:"0 auto",padding:isMobile?"12px 14px":"24px" }}>
        <Outlet />
      </main>

      {/* MOBILE BOTTOM NAV */}
      {isMobile && (
        <nav style={{ position:"fixed",bottom:0,left:0,right:0,background:nav.bg,borderTop:`0.5px solid ${nav.border}`,display:"flex",zIndex:100,paddingBottom:"env(safe-area-inset-bottom,0px)" }}>
          {navItems.map(n => (
            <NavLink key={n.to} to={n.to} className="c-link"
              style={({ isActive }) => ({
                flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                padding:"10px 4px 8px",gap:4,
                color:isActive?"#e85d24":nav.sub,
                borderTop:isActive?"2px solid #e85d24":"2px solid transparent",
                background:"transparent",
              })}>
              <n.icon style={{ width:20,height:20 }} />
              <span style={{ fontSize:10,fontWeight:600 }}>{n.label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      {/* Add bottom padding for mobile nav */}
      {isMobile && <div style={{ height:70 }} />}
    </div>
  );
}