import { useEffect, useState } from "react";
import { Plus, Search, Users, ShoppingBag, TrendingUp, X, Key } from "lucide-react";
import { customerAPI, customerAuthAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

function CreatePortalModal({ customer, onClose }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [form, setForm] = useState({ name:customer.name, email:"", password:"" });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.email || !form.password) return toast.error("Email and password required");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await customerAuthAPI.create({ customer_id:customer.id, name:form.name, email:form.email, password:form.password });
      toast.success("Portal access created!");
      onClose();
    } catch(e) { toast.error(e.response?.data?.message || "Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:16,width:"100%",maxWidth:420,boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"16px 20px",borderBottom:"0.5px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ fontSize:14,fontWeight:700,color:"var(--text)",margin:0 }}>Create Portal Access</p>
            <p style={{ fontSize:11,color:"var(--text-muted)",margin:"2px 0 0" }}>{customer.shop_name||customer.name}</p>
          </div>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:"var(--text-muted)",display:"flex" }}><X style={{ width:18,height:18 }} /></button>
        </div>
        <div style={{ padding:20,display:"flex",flexDirection:"column",gap:14 }}>
          <div style={{ background:"var(--brand-bg)",border:"0.5px solid var(--brand-border)",borderRadius:8,padding:"10px 12px",fontSize:11,color:"var(--brand)" }}>
            This creates login credentials for the customer portal at /customer/login
          </div>
          {[{l:"Name",k:"name",t:"text"},{l:"Email *",k:"email",t:"email"},{l:"Password *",k:"password",t:"password"}].map(f=>(
            <div key={f.k}>
              <label className="label">{f.l}</label>
              <input type={f.t} className="input" value={form[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} />
            </div>
          ))}
        </div>
        <div style={{ padding:"14px 20px",borderTop:"0.5px solid var(--border)",display:"flex",gap:10,justifyContent:"flex-end" }}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} disabled={loading} className="btn-primary">{loading?"Creating...":"Create Access"}</button>
        </div>
      </div>
    </div>
  );
}

function AddCustomerModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name:"",phone:"",shop_name:"",email:"",address:"",city:"",gst:"",type:"shop" });
  const handleAdd = async () => {
    if (!form.name || !form.phone) return toast.error("Name and phone required");
    try {
      await customerAPI.create(form);
      toast.success("Customer added!");
      onSave();
    } catch(e) { toast.error(e.response?.data?.message || "Error"); }
  };
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:16,width:"100%",maxWidth:480,maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"16px 20px",borderBottom:"0.5px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <p style={{ fontSize:15,fontWeight:700,color:"var(--text)",margin:0 }}>Add Customer</p>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:"var(--text-muted)",display:"flex" }}><X style={{ width:18,height:18 }} /></button>
        </div>
        <div style={{ padding:20,overflowY:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
          <div style={{ gridColumn:"1/-1" }}><label className="label">Name *</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Shop owner name" /></div>
          <div><label className="label">Phone *</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="9876543210" /></div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="shop@email.com" /></div>
          <div><label className="label">Shop Name</label><input className="input" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})} placeholder="Kumar Electronics" /></div>
          <div><label className="label">Type</label>
            <select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
              <option value="retail">Retail</option><option value="wholesale">Wholesale</option><option value="shop">Shop</option>
            </select>
          </div>
          <div><label className="label">City</label><input className="input" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="Pune" /></div>
          <div><label className="label">GST Number</label><input className="input" value={form.gst} onChange={e=>setForm({...form,gst:e.target.value})} placeholder="GST123456" /></div>
          <div style={{ gridColumn:"1/-1" }}><label className="label">Address</label><textarea className="input" rows={2} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} style={{ resize:"none" }} /></div>
        </div>
        <div style={{ padding:"14px 20px",borderTop:"0.5px solid var(--border)",display:"flex",gap:10,justifyContent:"flex-end" }}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleAdd} className="btn-primary">Add Customer</button>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [portalCustomer, setPortalCustomer] = useState(null);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  const load = async () => {
    setLoading(true);
    try {
      const res = await customerAPI.getAll(search ? { search } : {});
      setCustomers(res.data.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const totalDue = customers.reduce((s,c) => s + +c.total_due, 0);
  const totalSales = customers.reduce((s,c) => s + +c.total_purchased, 0);

  const statCards = [
    { label:"Total Customers", value:customers.length,                                  icon:Users,        color:"#a78bfa", colorBg:"rgba(167,139,250,0.12)", colorBdr:"rgba(167,139,250,0.2)" },
    { label:"Total Sales",     value:"Rs."+totalSales.toLocaleString("en-IN"),          icon:TrendingUp,   color:"var(--success)", colorBg:"var(--success-bg)", colorBdr:"var(--success-bdr)" },
    { label:"Total Due",       value:"Rs."+totalDue.toLocaleString("en-IN"),            icon:ShoppingBag,  color:"var(--danger)",  colorBg:"var(--danger-bg)",  colorBdr:"var(--danger-bdr)"  },
  ];

  return (
    <div style={{ padding:"clamp(12px, 3vw, 24px)", minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        .cust-row:hover { background:var(--bg-hover) !important; }
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:"var(--text)",margin:0 }}>Shops & Customers</h1>
          <p style={{ fontSize:12,color:"var(--text-muted)",margin:"4px 0 0" }}>{customers.length} customers</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-primary"><Plus style={{ width:15,height:15 }} /> Add Customer</button>
      </div>

      {/* Stat Cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background:"var(--bg-card)",border:`0.5px solid ${s.colorBdr}`,borderRadius:14,padding:16,display:"flex",gap:14,alignItems:"center",animation:"fadeUp 0.4s ease both" }}>
            <div style={{ width:40,height:40,background:s.colorBg,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              <s.icon style={{ width:18,height:18,color:s.color }} />
            </div>
            <div>
              <p style={{ fontSize:10,color:"var(--text-muted)",margin:0,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em" }}>{s.label}</p>
              <p style={{ fontSize:22,fontWeight:800,color:s.color,margin:"3px 0 0" }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center" }}>
        <Search style={{ width:15,height:15,color:"var(--text-muted)",flexShrink:0 }} />
        <input style={{ flex:1,border:"none",outline:"none",fontSize:13,background:"transparent",color:"var(--text)",fontFamily:"inherit" }} placeholder="Search customers, shops, phone..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,overflow:"hidden" }}>
        <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch", borderRadius:14 }}><table style={{ width:"100%",minWidth:600,borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"var(--bg-panel)",borderBottom:"0.5px solid var(--border)" }}>
              {["Customer","Phone","City","Type","Total Purchased","Due","Portal Access"].map((h,i) => (
                <th key={h} style={{ padding:"11px 16px",textAlign:["Total Purchased","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em",whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign:"center",padding:48,color:"var(--text-muted)" }}>
                <div style={{ width:28,height:28,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }} />
              </td></tr>
            ) : customers.length===0 ? (
              <tr><td colSpan={7} style={{ textAlign:"center",padding:48,color:"var(--text-muted)",fontSize:13 }}>No customers yet. Add your first customer!</td></tr>
            ) : customers.map((c,i) => (
              <tr key={c.id} className="cust-row" style={{ borderBottom:"0.5px solid var(--border)",transition:"background 0.15s",animation:`fadeUp 0.3s ease ${i*0.04}s both` }}>
                <td style={{ padding:"13px 16px" }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:32,height:32,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"white",flexShrink:0 }}>
                      {(c.shop_name||c.name)?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize:13,fontWeight:700,color:"var(--text)",margin:0 }}>{c.name}</p>
                      {c.shop_name && <p style={{ fontSize:11,color:"var(--text-muted)",margin:"2px 0 0" }}>{c.shop_name}</p>}
                    </div>
                  </div>
                </td>
                <td style={{ padding:"13px 16px",fontSize:12,color:"var(--text-sub)" }}>{c.phone}</td>
                <td style={{ padding:"13px 16px",fontSize:12,color:"var(--text-sub)" }}>{c.city||"—"}</td>
                <td style={{ padding:"13px 16px" }}>
                  <span style={{ background:"var(--bg-hover)",color:"var(--text-sub)",padding:"3px 10px",borderRadius:20,fontSize:10,textTransform:"capitalize",fontWeight:600,border:"0.5px solid var(--border-md)" }}>{c.type}</span>
                </td>
                <td style={{ padding:"13px 16px",textAlign:"right",fontWeight:700,color:"var(--success)",fontSize:13 }}>Rs.{Number(c.total_purchased).toLocaleString("en-IN")}</td>
                <td style={{ padding:"13px 16px",textAlign:"right",fontWeight:700,color:c.total_due>0?"var(--danger)":"var(--text-muted)",fontSize:13 }}>Rs.{Number(c.total_due).toLocaleString("en-IN")}</td>
                <td style={{ padding:"13px 16px" }}>
                  <button onClick={()=>setPortalCustomer(c)} style={{ display:"flex",alignItems:"center",gap:6,padding:"6px 12px",background:"rgba(124,58,237,0.12)",color:"#a78bfa",border:"0.5px solid rgba(124,58,237,0.25)",borderRadius:8,fontSize:11,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit" }}>
                    <Key style={{ width:12,height:12 }} /> Give Access
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>

      {showAdd && <AddCustomerModal onClose={()=>setShowAdd(false)} onSave={()=>{setShowAdd(false);load();}} />}
      {portalCustomer && <CreatePortalModal customer={portalCustomer} onClose={()=>setPortalCustomer(null)} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}