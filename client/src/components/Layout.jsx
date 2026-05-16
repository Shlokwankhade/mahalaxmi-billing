import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Package, Users, LogOut, ShoppingBag, DollarSign, Menu, X, ClipboardList, ChevronRight } from "lucide-react";
import { AppLogo, AppLogoIcon } from "./AppLogo";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

const navGroups = [
  { label:"Main", items:[
    { to:"/dashboard", icon:LayoutDashboard, label:"Dashboard" },
    { to:"/billing",   icon:FileText,        label:"New Invoice" },
    { to:"/invoices",  icon:ShoppingBag,     label:"All Invoices" },
  ]},
  { label:"Store", items:[
    { to:"/inventory", icon:Package,       label:"Inventory" },
    { to:"/customers", icon:Users,         label:"Shops & Customers" },
    { to:"/orders",    icon:ClipboardList, label:"Order Requests" },
  ]},
  { label:"Controls", items:[
    { to:"/pricing", icon:DollarSign, label:"Price Manager" },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  const pageTitle = () => {
    const map = { "/dashboard":"Dashboard", "/billing":"New Invoice", "/invoices":"All Invoices", "/inventory":"Inventory", "/customers":"Shops & Customers", "/orders":"Order Requests", "/pricing":"Price Manager" };
    return map[location.pathname] || "Dashboard";
  };

  return (
    <div style={{ display:"flex", height:"100vh", overflow:"hidden", fontFamily:"Inter,system-ui,sans-serif", background:"#060609" }}>
      <style>{`
        @keyframes slideIn { from{transform:translateX(-8px);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .nav-item-active { background:linear-gradient(135deg,rgba(232,93,36,0.9),rgba(194,65,12,0.9)) !important; color:white !important; }
        .nav-item { transition:all 0.15s; }
        .nav-item:hover { background:rgba(255,255,255,0.06) !important; color:rgba(255,255,255,0.9) !important; }
        .logout-btn:hover { background:rgba(239,68,68,0.12) !important; color:#f87171 !important; }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width:collapsed?64:240, background:"#0d0d15", borderRight:"0.5px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", flexShrink:0, transition:"width 0.25s cubic-bezier(0.4,0,0.2,1)", overflow:"hidden", position:"relative", zIndex:10 }}>

        {/* Logo */}
        <div style={{ padding:"16px 12px", borderBottom:"0.5px solid rgba(255,255,255,0.06)", minHeight:64, display:"flex", alignItems:"center", gap:10 }}>
          <AppLogoIcon size={collapsed?32:34} />
          {!collapsed && (
            <div style={{ minWidth:0, animation:"slideIn 0.2s ease" }}>
              <p style={{ fontSize:12, fontWeight:800, color:"white", margin:0, lineHeight:1.2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>Mahalaxmi</p>
              <p style={{ fontSize:9, color:"rgba(255,255,255,0.35)", margin:0 }}>Mobile Accessories</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"12px 8px", overflowY:"auto", overflowX:"hidden" }}>
          {navGroups.map(group => (
            <div key={group.label} style={{ marginBottom:8 }}>
              {!collapsed && (
                <p style={{ fontSize:9, fontWeight:700, color:"rgba(255,255,255,0.2)", letterSpacing:"0.1em", textTransform:"uppercase", padding:"6px 10px 4px", margin:0 }}>{group.label}</p>
              )}
              {group.items.map(({ to, icon:Icon, label }) => (
                <NavLink key={to} to={to} style={({ isActive }) => ({
                  display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:9,
                  fontSize:12, fontWeight:500, textDecoration:"none", marginBottom:2,
                  background: isActive ? "linear-gradient(135deg,rgba(232,93,36,0.85),rgba(194,65,12,0.85))" : "transparent",
                  color: isActive ? "white" : "rgba(255,255,255,0.45)",
                  justifyContent: collapsed ? "center" : "flex-start",
                  transition:"all 0.15s",
                  boxShadow: isActive ? "0 2px 12px rgba(232,93,36,0.25)" : "none",
                })}
                className={({ isActive }) => isActive ? "nav-item nav-item-active" : "nav-item"}>
                  <Icon style={{ width:15, height:15, flexShrink:0 }} />
                  {!collapsed && <span style={{ animation:"fadeIn 0.2s ease" }}>{label}</span>}
                  {!collapsed && <ChevronRight style={{ width:11, height:11, marginLeft:"auto", opacity:0.3 }} />}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding:"10px 8px", borderTop:"0.5px solid rgba(255,255,255,0.06)" }}>
          {!collapsed && (
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px", marginBottom:4, background:"rgba(255,255,255,0.03)", borderRadius:9 }}>
              <div style={{ width:28, height:28, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"white", flexShrink:0 }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:11, fontWeight:600, color:"white", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</p>
                <p style={{ fontSize:9, color:"rgba(255,255,255,0.3)", margin:0, textTransform:"capitalize" }}>{user?.role} · Owner</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="logout-btn"
            style={{ width:"100%", display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:9, border:"none", background:"transparent", color:"rgba(255,255,255,0.3)", fontSize:11, cursor:"pointer", justifyContent:collapsed?"center":"flex-start", transition:"all 0.2s", fontFamily:"inherit" }}>
            <LogOut style={{ width:14, height:14, flexShrink:0 }} />
            {!collapsed && "Sign out"}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          style={{ position:"absolute", top:"50%", right:-12, transform:"translateY(-50%)", width:22, height:22, background:"#1a1a28", border:"0.5px solid rgba(255,255,255,0.1)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", zIndex:20, color:"rgba(255,255,255,0.5)", transition:"all 0.2s", padding:0 }}>
          {collapsed ? <ChevronRight style={{ width:11, height:11 }} /> : <X style={{ width:10, height:10 }} />}
        </button>
      </aside>

      {/* MAIN */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", background:"#060609" }}>
        {/* Topbar */}
        <div style={{ height:56, background:"rgba(13,13,21,0.95)", borderBottom:"0.5px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 24px", flexShrink:0, backdropFilter:"blur(12px)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <h1 style={{ fontSize:16, fontWeight:800, color:"white", margin:0 }}>{pageTitle()}</h1>
            <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(34,197,94,0.1)", border:"0.5px solid rgba(34,197,94,0.2)", padding:"3px 10px", borderRadius:20 }}>
              <div style={{ width:6, height:6, background:"#22c55e", borderRadius:"50%", animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:10, fontWeight:600, color:"#22c55e" }}>Live</span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:8, height:8, background:"#22c55e", borderRadius:"50%" }} />
            <span style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>Mahalaxmi Mobile Accessories</span>
          </div>
        </div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
        <main style={{ flex:1, overflowY:"auto", background:"#0a0a12" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}