import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, Package, Users, LogOut, ShoppingBag, DollarSign, Menu, X, ClipboardList } from "lucide-react";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

const APP = "Mahalaxmi Mobile Accessories";

const navGroups = [
  { label: "Main", items: [
    { to:"/dashboard", icon:LayoutDashboard, label:"Dashboard"       },
    { to:"/billing",   icon:FileText,        label:"New Invoice"     },
    { to:"/invoices",  icon:ShoppingBag,     label:"All Invoices"   },
  ]},
  { label: "Store", items: [
    { to:"/inventory", icon:Package,         label:"Inventory"      },
    { to:"/customers", icon:Users,           label:"Shops & Customers"},
    { to:"/orders",    icon:ClipboardList,   label:"Order Requests" },
  ]},
  { label: "Controls", items: [
    { to:"/pricing",   icon:DollarSign,      label:"Price Manager"  },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div style={{display:"flex",height:"100vh",overflow:"hidden",fontFamily:"Inter,system-ui,sans-serif"}}>
      <aside style={{width:collapsed?64:220,background:"#111827",display:"flex",flexDirection:"column",flexShrink:0,transition:"width 0.2s",overflow:"hidden"}}>
        <div style={{padding:"16px 12px",borderBottom:"0.5px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",gap:10,minHeight:56}}>
          <div style={{width:32,height:32,background:"#e85d24",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <Package style={{width:16,height:16,color:"white"}} />
          </div>
          {!collapsed && (
            <div style={{minWidth:0}}>
              <p style={{fontSize:11,fontWeight:800,color:"white",margin:0,lineHeight:1.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{APP}</p>
              <p style={{fontSize:9,color:"#6b7280",margin:0}}>Owner Panel</p>
            </div>
          )}
        </div>

        <nav style={{flex:1,padding:"10px 8px",overflowY:"auto",overflowX:"hidden"}}>
          {navGroups.map(group => (
            <div key={group.label}>
              {!collapsed && <p style={{fontSize:9,fontWeight:700,color:"#4b5563",letterSpacing:"0.08em",textTransform:"uppercase",padding:"8px 8px 4px",margin:0}}>{group.label}</p>}
              {group.items.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} style={({ isActive }) => ({
                  display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:8,
                  fontSize:12,fontWeight:500,textDecoration:"none",marginBottom:2,transition:"all 0.15s",
                  background: isActive ? "#e85d24" : "transparent",
                  color: isActive ? "white" : "#9ca3af",
                  justifyContent: collapsed ? "center" : "flex-start"
                })}>
                  <Icon style={{width:15,height:15,flexShrink:0}} />
                  {!collapsed && label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div style={{padding:"10px 8px",borderTop:"0.5px solid rgba(255,255,255,0.08)"}}>
          {!collapsed && (
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",marginBottom:4}}>
              <div style={{width:28,height:28,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"white",flexShrink:0}}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:11,fontWeight:600,color:"white",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.name}</p>
                <p style={{fontSize:9,color:"#6b7280",margin:0,textTransform:"capitalize"}}>{user?.role}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:8,border:"none",background:"transparent",color:"#6b7280",fontSize:11,cursor:"pointer",justifyContent:collapsed?"center":"flex-start"}}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(239,68,68,0.1)";e.currentTarget.style.color="#f87171"}}
            onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#6b7280"}}>
            <LogOut style={{width:14,height:14,flexShrink:0}} />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>

      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{height:52,background:"white",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 20px",flexShrink:0}}>
          <button onClick={()=>setCollapsed(!collapsed)} style={{border:"none",background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",color:"#6b7280",padding:4}}>
            {collapsed ? <Menu style={{width:18,height:18}} /> : <X style={{width:18,height:18}} />}
          </button>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:7,height:7,background:"#22c55e",borderRadius:"50%"}} />
            <span style={{fontSize:11,color:"#9ca3af"}}>Live · Connected</span>
          </div>
        </div>
        <main style={{flex:1,overflowY:"auto",background:"#f9fafb"}}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}