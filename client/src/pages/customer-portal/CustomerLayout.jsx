import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Package, FileText, User, LogOut } from "lucide-react";
import { useCustomerAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";

const APP = "Mahalaxmi Mobile Accessories";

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
    <div style={{minHeight:"100vh",background:"#f9fafb",fontFamily:"Inter,system-ui,sans-serif"}}>
      {/* Top Nav */}
      <nav style={{background:"#e85d24",padding:"0 24px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 8px rgba(232,93,36,0.3)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,background:"rgba(255,255,255,0.2)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Package style={{width:15,height:15,color:"white"}} />
          </div>
          <div>
            <p style={{fontSize:12,fontWeight:800,color:"white",margin:0}}>{APP}</p>
            <p style={{fontSize:9,color:"rgba(255,255,255,0.7)",margin:0}}>Customer Portal</p>
          </div>
        </div>

        <div style={{display:"flex",gap:4}}>
          {[{to:"/customer/products",icon:Package,label:"Products"},{to:"/customer/orders",icon:ShoppingBag,label:"My Orders"},{to:"/customer/invoices",icon:FileText,label:"Invoices"},{to:"/customer/account",icon:User,label:"Account"}].map(n=>(
            <NavLink key={n.to} to={n.to} style={({isActive})=>({
              display:"flex",alignItems:"center",gap:6,padding:"6px 14px",borderRadius:8,fontSize:11,fontWeight:600,textDecoration:"none",transition:"all 0.15s",
              background:isActive?"rgba(255,255,255,0.2)":"transparent",color:"white",opacity:isActive?1:0.8
            })}>
              <n.icon style={{width:13,height:13}} />
              {n.label}
            </NavLink>
          ))}
        </div>

        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{textAlign:"right"}}>
            <p style={{fontSize:11,fontWeight:700,color:"white",margin:0}}>{shopName}</p>
            <p style={{fontSize:9,color:"rgba(255,255,255,0.7)",margin:0}}>Customer</p>
          </div>
          <button onClick={handleLogout} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 12px",background:"rgba(255,255,255,0.15)",color:"white",border:"none",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer"}}>
            <LogOut style={{width:12,height:12}} /> Logout
          </button>
        </div>
      </nav>

      <main style={{maxWidth:1200,margin:"0 auto",padding:24}}>
        <Outlet />
      </main>
    </div>
  );
}