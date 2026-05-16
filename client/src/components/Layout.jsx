import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Package, Users, LogOut, ShoppingBag, DollarSign, ClipboardList, ChevronRight } from "lucide-react";
import { AppLogo, AppLogoIcon } from "./AppLogo";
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
  const [collapsed, setCollapsed] = useState(false);
  const dk = theme === "dark";

  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/login"); };

  const pageTitle = () => {
    const map = {
      "/dashboard":"Dashboard","/billing":"New Invoice","/invoices":"All Invoices",
      "/inventory":"Inventory","/customers":"Shops & Customers",
      "/orders":"Order Requests","/pricing":"Price Manager"
    };
    return map[location.pathname] || "Dashboard";
  };

  // Sidebar colors
  const sb = {
    bg:          dk ? "#0d0d15"                  : "#ffffff",
    border:      dk ? "rgba(255,255,255,0.07)"   : "rgba(0,0,0,0.08)",
    groupLabel:  dk ? "rgba(255,255,255,0.2)"    : "rgba(0,0,0,0.3)",
    navText:     dk ? "rgba(255,255,255,0.45)"   : "#6b6b8a",
    navHover:    dk ? "rgba(255,255,255,0.06)"   : "rgba(232,93,36,0.06)",
    navActive:   "linear-gradient(135deg,#e85d24,#c2410c)",
    navActiveTx: "white",
    logoText:    dk ? "white"                    : "#111118",
    logoSub:     dk ? "rgba(255,255,255,0.35)"   : "#8888a8",
    userBg:      dk ? "rgba(255,255,255,0.04)"   : "rgba(0,0,0,0.04)",
    userText:    dk ? "white"                    : "#111118",
    userSub:     dk ? "rgba(255,255,255,0.35)"   : "#8888a8",
    colBtn:      dk ? "#1a1a28"                  : "#f0f0f8",
    colBorder:   dk ? "rgba(255,255,255,0.1)"    : "rgba(0,0,0,0.1)",
    colIcon:     dk ? "rgba(255,255,255,0.4)"    : "#8888a8",
  };

  // Topbar colors
  const tb = {
    bg:     dk ? "rgba(10,10,18,0.97)"   : "rgba(255,255,255,0.97)",
    border: dk ? "rgba(255,255,255,0.07)": "rgba(0,0,0,0.08)",
    title:  dk ? "#ffffff"               : "#111118",
    sub:    dk ? "rgba(255,255,255,0.35)": "#8888a8",
  };

  return (
    <div style={{ display:"flex",height:"100vh",overflow:"hidden",fontFamily:"Inter,system-ui,sans-serif",background:"var(--bg)" }}>
      <style>{`
        .nav-lnk { transition:all 0.15s; text-decoration:none; }
        .nav-lnk:hover { opacity:1 !important; }
        .logout-btn:hover { background:rgba(239,68,68,0.1) !important; color:#f87171 !important; }
        @keyframes slideIn{from{transform:translateX(-8px);opacity:0}to{transform:translateX(0);opacity:1}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{ width:collapsed?64:240, background:sb.bg, borderRight:`0.5px solid ${sb.border}`, display:"flex", flexDirection:"column", flexShrink:0, transition:"width 0.25s cubic-bezier(0.4,0,0.2,1)", overflow:"hidden", position:"relative", zIndex:10, boxShadow:dk?"none":"2px 0 16px rgba(0,0,0,0.06)" }}>

        {/* Logo */}
        <div style={{ padding:"16px 14px", borderBottom:`0.5px solid ${sb.border}`, minHeight:64, display:"flex", alignItems:"center", gap:10 }}>
          <AppLogoIcon size={collapsed?30:34} />
          {!collapsed && (
            <div style={{ minWidth:0, animation:"slideIn 0.2s ease" }}>
              <p style={{ fontSize:12, fontWeight:800, color:sb.logoText, margin:0, lineHeight:1.2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>Mahalaxmi</p>
              <p style={{ fontSize:9, color:sb.logoSub, margin:0 }}>Mobile Accessories</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"12px 8px", overflowY:"auto", overflowX:"hidden" }}>
          {navGroups.map(group => (
            <div key={group.label} style={{ marginBottom:6 }}>
              {!collapsed && (
                <p style={{ fontSize:9, fontWeight:700, color:sb.groupLabel, letterSpacing:"0.1em", textTransform:"uppercase", padding:"8px 10px 4px", margin:0 }}>{group.label}</p>
              )}
              {group.items.map(({ to, icon:Icon, label }) => (
                <NavLink key={to} to={to} className="nav-lnk"
                  style={({ isActive }) => ({
                    display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:9,
                    fontSize:12, fontWeight: isActive ? 700 : 500, marginBottom:2,
                    background: isActive ? sb.navActive : "transparent",
                    color: isActive ? sb.navActiveTx : sb.navText,
                    justifyContent: collapsed ? "center" : "flex-start",
                    boxShadow: isActive ? "0 2px 12px rgba(232,93,36,0.25)" : "none",
                  })}>
                  <Icon style={{ width:15, height:15, flexShrink:0 }} />
                  {!collapsed && (
                    <>
                      <span style={{ flex:1, animation:"slideIn 0.15s ease" }}>{label}</span>
                      <ChevronRight style={{ width:11, height:11, opacity:0.3 }} />
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding:"10px 8px", borderTop:`0.5px solid ${sb.border}` }}>
          {!collapsed && (
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px", marginBottom:6, background:sb.userBg, borderRadius:9 }}>
              <div style={{ width:30, height:30, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:800, color:"white", flexShrink:0 }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:11, fontWeight:700, color:sb.userText, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</p>
                <p style={{ fontSize:9, color:sb.userSub, margin:0, textTransform:"capitalize" }}>{user?.role}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="logout-btn"
            style={{ width:"100%", display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:9, border:"none", background:"transparent", color:sb.navText, fontSize:11, cursor:"pointer", justifyContent:collapsed?"center":"flex-start", transition:"all 0.2s", fontFamily:"inherit" }}>
            <LogOut style={{ width:14, height:14, flexShrink:0 }} />
            {!collapsed && "Sign out"}
          </button>
        </div>

        {/* Collapse button */}
        <button onClick={()=>setCollapsed(!collapsed)}
          style={{ position:"absolute", top:"50%", right:-12, transform:"translateY(-50%)", width:24, height:24, background:sb.colBtn, border:`0.5px solid ${sb.colBorder}`, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", zIndex:20, color:sb.colIcon, padding:0, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>
          <ChevronRight style={{ width:11, height:11, transform:collapsed?"none":"rotate(180deg)", transition:"transform 0.2s" }} />
        </button>
      </aside>

      {/* ── MAIN ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* Topbar */}
        <div style={{ height:56, background:tb.bg, borderBottom:`0.5px solid ${tb.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 24px", flexShrink:0, backdropFilter:"blur(12px)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <h1 style={{ fontSize:16, fontWeight:800, color:tb.title, margin:0 }}>{pageTitle()}</h1>
            <div style={{ display:"flex", alignItems:"center", gap:5, background:"rgba(34,197,94,0.12)", border:"0.5px solid rgba(34,197,94,0.25)", padding:"3px 10px", borderRadius:20 }}>
              <div style={{ width:5, height:5, background:"#22c55e", borderRadius:"50%", animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:10, fontWeight:700, color:"#22c55e" }}>Live</span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <ThemeToggle />
            <span style={{ fontSize:11, color:tb.sub, fontWeight:500 }}>Mahalaxmi Mobile Accessories</span>
          </div>
        </div>

        <main style={{ flex:1, overflowY:"auto", background:"var(--bg)" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}