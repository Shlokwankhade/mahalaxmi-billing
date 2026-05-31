import AppLogo from "./AppLogo";
import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Package, Users, LogOut, ShoppingBag, DollarSign, ClipboardList, Menu, X, BarChart2, ChevronRight , Receipt } from "lucide-react";
import { AppLogoIcon } from "./AppLogo";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import useAuthStore from "../store/authStore";
import useThemeStore from "../store/themeStore";
import toast from "react-hot-toast";

const NAV = [
  { to:"/dashboard", icon:LayoutDashboard, label:"Home",      short:"Home"      },
  { to:"/billing",   icon:FileText,        label:"Invoice",   short:"Invoice"   },
  { to:"/invoices",  icon:ShoppingBag,     label:"Invoices",  short:"Invoices"  },
  { to:"/inventory", icon:Package,         label:"Inventory", short:"Stock"     },
  { to:"/customers", icon:Users,           label:"Shops",     short:"Shops"     },
];

const NAV_MORE = [
  { to:"/orders",    icon:ClipboardList, label:"Order Requests" },
  { to:"/pricing",   icon:DollarSign,   label:"Price Manager"  },
  { to:"/analytics", icon:BarChart2,    label:"Analytics"      },
  { to:"/receipts",  icon:Receipt,      label:"Receipt"        },
];

function NavItem({ to, icon: Icon, label, collapsed, onClick }) {
  return (
    <NavLink to={to} onClick={onClick}
      style={({ isActive }) => ({
        display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10,
        fontSize:13, fontWeight:isActive?700:500, textDecoration:"none", marginBottom:3,
        background:isActive?"linear-gradient(135deg,#e85d24,#c2410c)":"transparent",
        color:isActive?"white":"inherit",
        boxShadow:isActive?"0 2px 12px rgba(232,93,36,0.25)":"none",
        transition:"all 0.15s",
        justifyContent:collapsed?"center":"flex-start",
      })}>
      <Icon style={{ width:18, height:18, flexShrink:0 }} />
      {!collapsed && <span style={{ flex:1 }}>{label}</span>}
    </NavLink>
  );
}

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [windowW, setWindowW] = useState(window.innerWidth);
  const dk = theme === "dark";

  useEffect(() => {
    const fn = () => setWindowW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => { setDrawerOpen(false); setMoreOpen(false); }, [location.pathname]);

  const isMobile = windowW < 768;
  const isTablet = windowW >= 768 && windowW < 1024;

  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/login"); };

  const pageTitle = () => {
    const map = {
      "/dashboard":"Dashboard","/billing":"New Invoice","/invoices":"All Invoices",
      "/inventory":"Inventory","/customers":"Shops","/orders":"Orders",
      "/pricing":"Prices","/analytics":"Analytics","/receipts":"Receipt Generator"
    };
    return map[location.pathname] || "Dashboard";
  };

  const sb = {
    bg:     dk ? "#0d0d15" : "#ffffff",
    border: dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    text:   dk ? "rgba(255,255,255,0.45)" : "#6b6b8a",
    head:   dk ? "white" : "#111118",
    sub:    dk ? "rgba(255,255,255,0.3)" : "#9999b8",
    userBg: dk ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
  };

  const tb = {
    bg:     dk ? "rgba(10,10,18,0.97)" : "rgba(255,255,255,0.97)",
    border: dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    title:  dk ? "#ffffff" : "#111118",
  };

  const bnav = {
    bg:     dk ? "#0d0d15" : "#ffffff",
    border: dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    active: "#e85d24",
    muted:  dk ? "rgba(255,255,255,0.35)" : "#9999b8",
  };

  // ── MOBILE LAYOUT ──
  if (isMobile) return (
    <div style={{ display:"flex", flexDirection:"column", height:"100dvh", minHeight:"100vh", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif", overflow:"hidden" }}>
      <style>{`
        @keyframes slideLeft{from{transform:translateX(-100%)}to{transform:translateX(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      `}</style>

      {/* Mobile Topbar */}
      <div style={{ height:52, background:tb.bg, borderBottom:`0.5px solid ${tb.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 14px", flexShrink:0, backdropFilter:"blur(12px)", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button onClick={()=>setDrawerOpen(true)} style={{ width:36, height:36, border:`0.5px solid ${sb.border}`, background:"transparent", borderRadius:9, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:tb.title }}>
            <Menu style={{ width:18, height:18 }} />
          </button>
          <h1 style={{ fontSize:16, fontWeight:800, color:tb.title, margin:0 }}>{pageTitle()}</h1>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <NotificationBell />
          <ThemeToggle size="sm" />
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <>
          <div onClick={()=>setDrawerOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:199, backdropFilter:"blur(4px)", animation:"fadeIn 0.2s ease" }} />
          <div style={{ position:"fixed", top:0, left:0, bottom:0, width:260, background:sb.bg, zIndex:200, display:"flex", flexDirection:"column", animation:"slideLeft 0.25s ease", boxShadow:"4px 0 24px rgba(0,0,0,0.3)" }}>
            {/* Drawer header */}
            <div style={{ padding:"14px 14px", borderBottom:`0.5px solid ${sb.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <AppLogoIcon size={30} />
                <div>
                  <p style={{ fontSize:12, fontWeight:800, color:sb.head, margin:0 }}>Mahalaxmi</p>
                  <p style={{ fontSize:9, color:sb.sub, margin:0 }}>Owner Panel</p>
                </div>
              </div>
              <button onClick={()=>setDrawerOpen(false)} style={{ border:"none", background:"transparent", cursor:"pointer", color:sb.text, display:"flex" }}>
                <X style={{ width:18, height:18 }} />
              </button>
            </div>

            {/* Nav items */}
            <nav style={{ flex:1, padding:"12px 10px", overflowY:"auto", color:sb.text }}>
              <p style={{ fontSize:9, fontWeight:700, color:sb.sub, textTransform:"uppercase", letterSpacing:"0.1em", padding:"6px 10px 4px", margin:0 }}>Main</p>
              {[...NAV, ...NAV_MORE].map(item => <NavItem key={item.to} {...item} onClick={()=>setDrawerOpen(false)} />)}
            </nav>

            {/* User */}
            <div style={{ padding:"10px", borderTop:`0.5px solid ${sb.border}` }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 12px", background:sb.userBg, borderRadius:10, marginBottom:6 }}>
                <div style={{ width:32, height:32, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:800, color:"white", flexShrink:0 }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:12, fontWeight:700, color:sb.head, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</p>
                  <p style={{ fontSize:9, color:sb.sub, margin:0 }}>Owner</p>
                </div>
              </div>
              <button onClick={handleLogout} style={{ width:"100%", display:"flex", alignItems:"center", gap:8, padding:"10px 12px", borderRadius:10, border:"none", background:"transparent", color:sb.text, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}
                onMouseEnter={e=>{e.currentTarget.style.color="#f87171"}}
                onMouseLeave={e=>{e.currentTarget.style.color=sb.text}}>
                <LogOut style={{ width:15, height:15 }} /> Sign out
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main content */}
      <main style={{ flex:1, overflowY:"auto", overflowX:"hidden", background:"var(--bg)", paddingBottom:"calc(70px + env(safe-area-inset-bottom, 16px))" }}><Outlet />
      </main>

      {/* Bottom Tab Bar */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, height:60, background:bnav.bg, borderTop:`0.5px solid ${bnav.border}`, display:"flex", zIndex:100, paddingBottom:"env(safe-area-inset-bottom, 16px)" }}>
        {NAV.slice(0,4).map(({ to, icon:Icon, short }) => (
          <NavLink key={to} to={to}
            style={({ isActive }) => ({
              flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
              gap:3, textDecoration:"none", padding:"6px 2px",
              color:isActive?bnav.active:bnav.muted,
              borderTop:isActive?`2px solid ${bnav.active}`:"2px solid transparent",
              transition:"all 0.15s",
            })}>
            <Icon style={{ width:20, height:20 }} />
            <span style={{ fontSize:10, fontWeight:600 }}>{short}</span>
          </NavLink>
        ))}
        {/* More button */}
        <button onClick={()=>setMoreOpen(!moreOpen)}
          style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3, border:"none", background:"transparent", cursor:"pointer", color:bnav.muted, padding:"6px 2px", borderTop:"2px solid transparent" }}>
          <Menu style={{ width:20, height:20 }} />
          <span style={{ fontSize:10, fontWeight:600, fontFamily:"inherit" }}>More</span>
        </button>
      </div>

      {/* More menu popup */}
      {moreOpen && (
        <>
          <div onClick={()=>setMoreOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:149 }} />
          <div style={{ position:"fixed", bottom:60, left:0, right:0, background:sb.bg, borderTop:`0.5px solid ${sb.border}`, zIndex:150, padding:12, display:"flex", gap:8, justifyContent:"space-around", flexWrap:"wrap" }}>
            {NAV_MORE.map(({ to, icon:Icon, label }) => (
              <NavLink key={to} to={to} onClick={()=>setMoreOpen(false)}
                style={({ isActive }) => ({
                  display:"flex", flexDirection:"column", alignItems:"center", gap:5,
                  padding:"10px 16px", borderRadius:12, textDecoration:"none",
                  background:isActive?"rgba(232,93,36,0.1)":"var(--bg-hover)",
                  color:isActive?"#e85d24":sb.text, border:`0.5px solid ${isActive?"rgba(232,93,36,0.3)":sb.border}`,
                  minWidth:80,
                })}>
                <Icon style={{ width:22, height:22 }} />
                <span style={{ fontSize:11, fontWeight:600 }}>{label}</span>
              </NavLink>
            ))}
            <button onClick={handleLogout}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, padding:"10px 16px", borderRadius:12, border:`0.5px solid ${sb.border}`, background:"var(--bg-hover)", color:"#f87171", cursor:"pointer", fontFamily:"inherit", minWidth:80 }}>
              <LogOut style={{ width:22, height:22 }} />
              <span style={{ fontSize:11, fontWeight:600 }}>Logout</span>
            </button>
          </div>
        </>
      )}
    </div>
  );

  // ── TABLET / DESKTOP LAYOUT ──
  const collapsed = isTablet;
  return (
    <div style={{ display:"flex", height:"100dvh", minHeight:"100vh", overflow:"hidden", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} .nav-hover:hover{background:var(--bg-hover) !important;opacity:1 !important;}`}</style>

      {/* Sidebar */}
      <aside style={{ width:collapsed?64:240, background:sb.bg, borderRight:`0.5px solid ${sb.border}`, display:"flex", flexDirection:"column", flexShrink:0, transition:"width 0.2s ease", overflow:"hidden" }}>
        <div style={{ padding:"14px 12px", borderBottom:`0.5px solid ${sb.border}`, display:"flex", alignItems:"center", gap:10, minHeight:58 }}>
          <AppLogoIcon size={32} />
          {!collapsed && <div><p style={{ fontSize:12, fontWeight:800, color:sb.head, margin:0 }}>Mahalaxmi</p><p style={{ fontSize:9, color:sb.sub, margin:0 }}>Mobile Accessories</p></div>}
        </div>
        <nav style={{ flex:1, padding:"10px 8px", overflowY:"auto", color:sb.text }}>
          {!collapsed && <p style={{ fontSize:9, fontWeight:700, color:sb.sub, textTransform:"uppercase", letterSpacing:"0.1em", padding:"6px 10px 4px", margin:0 }}>Main</p>}
          {NAV.map(item => <NavItem key={item.to} {...item} collapsed={collapsed} />)}
          {!collapsed && <p style={{ fontSize:9, fontWeight:700, color:sb.sub, textTransform:"uppercase", letterSpacing:"0.1em", padding:"14px 10px 4px", margin:0 }}>More</p>}
          {NAV_MORE.map(item => <NavItem key={item.to} {...item} collapsed={collapsed} />)}
        </nav>
        <div style={{ padding:"10px 8px", borderTop:`0.5px solid ${sb.border}` }}>
          {!collapsed && (
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px", background:sb.userBg, borderRadius:9, marginBottom:6 }}>
              <div style={{ width:28, height:28, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, color:"white", flexShrink:0 }}>{user?.name?.[0]?.toUpperCase()}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:11, fontWeight:700, color:sb.head, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</p>
                <p style={{ fontSize:9, color:sb.sub, margin:0 }}>Owner</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            style={{ width:"100%", display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:9, border:"none", background:"transparent", color:sb.text, fontSize:11, cursor:"pointer", justifyContent:collapsed?"center":"flex-start", fontFamily:"inherit" }}
            onMouseEnter={e=>{e.currentTarget.style.color="#f87171"}}
            onMouseLeave={e=>{e.currentTarget.style.color=sb.text}}>
            <LogOut style={{ width:14, height:14, flexShrink:0 }} />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>
        <div style={{ height:56, background:tb.bg, borderBottom:`0.5px solid ${tb.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 20px", flexShrink:0, backdropFilter:"blur(12px)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <h1 style={{ fontSize:16, fontWeight:800, color:tb.title, margin:0 }}>{pageTitle()}</h1>
            <div style={{ display:"flex", alignItems:"center", gap:5, background:"rgba(34,197,94,0.12)", border:"0.5px solid rgba(34,197,94,0.25)", padding:"3px 10px", borderRadius:20 }}>
              <div style={{ width:5, height:5, background:"#22c55e", borderRadius:"50%", animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:9, fontWeight:700, color:"#22c55e" }}>Live</span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <NotificationBell />
            <ThemeToggle size="sm" />
            {!collapsed && <span style={{ fontSize:11, color:sb.sub }}>Mahalaxmi Mobile Accessories</span>}
          </div>
        </div>
        <main style={{ flex:1, overflowY:"auto", overflowX:"hidden", background:"var(--bg)" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}