import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Package, Users, LogOut, ShoppingBag, DollarSign, ClipboardList, ChevronRight, Menu, X } from "lucide-react";
import { AppLogoIcon } from "./AppLogo";
import ThemeToggle from "./ThemeToggle";
import useAuthStore from "../store/authStore";
import useThemeStore from "../store/themeStore";
import toast from "react-hot-toast";

const navGroups = [
  { label:"Main", items:[
    { to:"/dashboard", icon:LayoutDashboard, label:"Dashboard"       },
    { to:"/billing",   icon:FileText,        label:"New Invoice"     },
    { to:"/invoices",  icon:ShoppingBag,     label:"All Invoices"    },
  ]},
  { label:"Store", items:[
    { to:"/inventory", icon:Package,       label:"Inventory"         },
    { to:"/customers", icon:Users,         label:"Shops & Customers" },
    { to:"/orders",    icon:ClipboardList, label:"Order Requests"    },
  ]},
  { label:"Controls", items:[
    { to:"/pricing", icon:DollarSign, label:"Price Manager" },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const dk = theme === "dark";

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Close mobile sidebar on navigation
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/login"); };

  const pageTitle = () => {
    const map = { "/dashboard":"Dashboard","/billing":"New Invoice","/invoices":"All Invoices","/inventory":"Inventory","/customers":"Shops & Customers","/orders":"Order Requests","/pricing":"Price Manager" };
    return map[location.pathname] || "Dashboard";
  };

  const sb = {
    bg:       dk ? "#0d0d15"                 : "#ffffff",
    border:   dk ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    grpLbl:   dk ? "rgba(255,255,255,0.2)"   : "rgba(0,0,0,0.3)",
    navTxt:   dk ? "rgba(255,255,255,0.45)"  : "#6b6b8a",
    logoTxt:  dk ? "white"                   : "#111118",
    logoSub:  dk ? "rgba(255,255,255,0.35)"  : "#8888a8",
    userBg:   dk ? "rgba(255,255,255,0.04)"  : "rgba(0,0,0,0.04)",
    userTxt:  dk ? "white"                   : "#111118",
    colBtn:   dk ? "#1a1a28"                 : "#f0f0f8",
  };

  const tb = {
    bg:     dk ? "rgba(10,10,18,0.97)"  : "rgba(255,255,255,0.97)",
    border: dk ? "rgba(255,255,255,0.07)": "rgba(0,0,0,0.08)",
    title:  dk ? "#ffffff"               : "#111118",
    sub:    dk ? "rgba(255,255,255,0.35)": "#8888a8",
  };

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div style={{ padding:"16px 14px",borderBottom:`0.5px solid ${sb.border}`,minHeight:60,display:"flex",alignItems:"center",gap:10,justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={32} />
          <div style={{ minWidth:0 }}>
            <p style={{ fontSize:12,fontWeight:800,color:sb.logoTxt,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>Mahalaxmi</p>
            <p style={{ fontSize:9,color:sb.logoSub,margin:0 }}>Mobile Accessories</p>
          </div>
        </div>
        {isMobile && (
          <button onClick={()=>setMobileOpen(false)} style={{ border:"none",background:"transparent",cursor:"pointer",color:sb.navTxt,display:"flex",padding:4 }}>
            <X style={{ width:18,height:18 }} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex:1,padding:"12px 8px",overflowY:"auto" }}>
        {navGroups.map(group => (
          <div key={group.label} style={{ marginBottom:6 }}>
            <p style={{ fontSize:9,fontWeight:700,color:sb.grpLbl,letterSpacing:"0.1em",textTransform:"uppercase",padding:"8px 10px 4px",margin:0 }}>{group.label}</p>
            {group.items.map(({ to, icon:Icon, label }) => (
              <NavLink key={to} to={to}
                style={({ isActive }) => ({
                  display:"flex",alignItems:"center",gap:10,padding:"11px 12px",borderRadius:10,
                  fontSize:13,fontWeight:isActive?700:500,textDecoration:"none",marginBottom:3,
                  background:isActive?"linear-gradient(135deg,#e85d24,#c2410c)":"transparent",
                  color:isActive?"white":sb.navTxt,
                  boxShadow:isActive?"0 2px 12px rgba(232,93,36,0.25)":"none",
                  transition:"all 0.15s",
                })}>
                <Icon style={{ width:17,height:17,flexShrink:0 }} />
                <span style={{ flex:1 }}>{label}</span>
                {!isActive && <ChevronRight style={{ width:12,height:12,opacity:0.3 }} />}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding:"10px 8px",borderTop:`0.5px solid ${sb.border}` }}>
        <div style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 12px",marginBottom:6,background:sb.userBg,borderRadius:10 }}>
          <div style={{ width:32,height:32,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:"white",flexShrink:0 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex:1,minWidth:0 }}>
            <p style={{ fontSize:12,fontWeight:700,color:sb.userTxt,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{user?.name}</p>
            <p style={{ fontSize:9,color:sb.logoSub,margin:0,textTransform:"capitalize" }}>{user?.role}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          style={{ width:"100%",display:"flex",alignItems:"center",gap:8,padding:"10px 12px",borderRadius:10,border:"none",background:"transparent",color:sb.navTxt,fontSize:12,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }}
          onMouseEnter={e=>{e.currentTarget.style.background="rgba(239,68,68,0.1)";e.currentTarget.style.color="#f87171"}}
          onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color=sb.navTxt}}>
          <LogOut style={{ width:15,height:15,flexShrink:0 }} /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div style={{ display:"flex",height:"100vh",overflow:"hidden",fontFamily:"Inter,system-ui,sans-serif",background:"var(--bg)" }}>
      <style>{`
        @keyframes slideInLeft{from{transform:translateX(-100%)}to{transform:translateX(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .nav-link-hover:hover{background:var(--bg-hover) !important;}
      `}</style>

      {/* ── DESKTOP SIDEBAR ── */}
      {!isMobile && (
        <aside style={{ width:240,background:sb.bg,borderRight:`0.5px solid ${sb.border}`,display:"flex",flexDirection:"column",flexShrink:0,boxShadow:dk?"none":"2px 0 16px rgba(0,0,0,0.06)" }}>
          <SidebarContent />
        </aside>
      )}

      {/* ── MOBILE SIDEBAR DRAWER ── */}
      {isMobile && mobileOpen && (
        <>
          <div onClick={()=>setMobileOpen(false)} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:199,backdropFilter:"blur(4px)" }} />
          <aside style={{ position:"fixed",top:0,left:0,bottom:0,width:260,background:sb.bg,borderRight:`0.5px solid ${sb.border}`,display:"flex",flexDirection:"column",zIndex:200,animation:"slideInLeft 0.25s ease",boxShadow:"4px 0 24px rgba(0,0,0,0.3)" }}>
            <SidebarContent />
          </aside>
        </>
      )}

      {/* ── MAIN ── */}
      <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0 }}>
        {/* Topbar */}
        <div style={{ height:isMobile?52:56,background:tb.bg,borderBottom:`0.5px solid ${tb.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:`0 ${isMobile?14:24}px`,flexShrink:0,backdropFilter:"blur(12px)" }}>
          <div style={{ display:"flex",alignItems:"center",gap:isMobile?8:12 }}>
            {/* Hamburger on mobile */}
            {isMobile && (
              <button onClick={()=>setMobileOpen(true)} style={{ border:"none",background:"transparent",cursor:"pointer",color:tb.title,display:"flex",alignItems:"center",padding:4 }}>
                <Menu style={{ width:20,height:20 }} />
              </button>
            )}
            <h1 style={{ fontSize:isMobile?14:16,fontWeight:800,color:tb.title,margin:0 }}>{pageTitle()}</h1>
            <div style={{ display:"flex",alignItems:"center",gap:5,background:"rgba(34,197,94,0.12)",border:"0.5px solid rgba(34,197,94,0.25)",padding:"2px 8px",borderRadius:20 }}>
              <div style={{ width:5,height:5,background:"#22c55e",borderRadius:"50%",animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:9,fontWeight:700,color:"#22c55e" }}>Live</span>
            </div>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <ThemeToggle size="sm" />
            {!isMobile && <span style={{ fontSize:11,color:tb.sub }}>Mahalaxmi Mobile Accessories</span>}
          </div>
        </div>

        <main style={{ flex:1,overflowY:"auto",overflowX:"hidden",background:"var(--bg)" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}