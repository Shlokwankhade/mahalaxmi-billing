import { useEffect, useState } from "react";
import { Plus, Search, Users, ShoppingBag, TrendingUp, X, Key } from "lucide-react";
import { customerAPI, customerAuthAPI } from "../../services/api";
import toast from "react-hot-toast";

function CreatePortalModal({ customer, onClose }) {
  const [form, setForm] = useState({ name:customer.name, email:"", password:"" });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.email||!form.password) return toast.error("Email and password required");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await customerAuthAPI.create({ customer_id: customer.id, name: form.name, email: form.email, password: form.password });
      toast.success("Portal access created for "+customer.name+"!");
      onClose();
    } catch(e) { toast.error(e.response?.data?.message||"Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#111120",borderRadius:16,width:"100%",maxWidth:420}}>
        <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <p style={{fontSize:14,fontWeight:700,color:"white",margin:0}}>Create Portal Access</p>
            <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{customer.shop_name||customer.name}</p>
          </div>
          <button onClick={onClose} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:18,height:18}} /></button>
        </div>
        <div style={{padding:20,display:"flex",flexDirection:"column",gap:14}}>
          <div style={{background:"#fff7f3",border:"0.5px solid #fed7aa",borderRadius:8,padding:"10px 12px",fontSize:11,color:"#c2410c"}}>
            This will create login credentials for the customer to access their portal at /customer/login
          </div>
          <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Email *</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="shop@email.com" /></div>
          <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Password *</label><input className="input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 characters" /></div>
        </div>
        <div style={{padding:"14px 20px",borderTop:"0.5px solid #f0f0f0",display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} disabled={loading} className="btn-primary">{loading?"Creating...":"Create Portal Access"}</button>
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
  const [form, setForm] = useState({name:"",phone:"",shop_name:"",email:"",address:"",city:"",gst:"",type:"shop"});

  const load = async () => {
    setLoading(true);
    try {
      const res = await customerAPI.getAll(search?{search}:{});
      setCustomers(res.data.data||[]);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[search]);

  const handleAdd = async () => {
    if (!form.name||!form.phone) return toast.error("Name and phone required");
    try {
      await customerAPI.create(form);
      toast.success("Customer added!");
      setShowAdd(false);
      setForm({name:"",phone:"",shop_name:"",email:"",address:"",city:"",gst:"",type:"shop"});
      load();
    } catch(e) { toast.error(e.response?.data?.message||"Error"); }
  };

  const totalDue = customers.reduce((s,c)=>s+ +c.total_due,0);
  const totalSales = customers.reduce((s,c)=>s+ +c.total_purchased,0);

  return (
    <div style={{padding:24,maxWidth:1200,fontFamily:"Inter,system-ui,sans-serif",background:"#0a0a12",minHeight:"100%",color:"white"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>Shops & Customers</h1>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>{customers.length} customers</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-primary"><Plus style={{width:15,height:15}} /> Add Customer</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#ede9fe",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><Users style={{width:17,height:17,color:"#7c3aed"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Total Customers</p><p style={{fontSize:20,fontWeight:800,color:"white",margin:"2px 0 0"}}>{customers.length}</p></div>
        </div>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#dcfce7",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><TrendingUp style={{width:17,height:17,color:"#15803d"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Total Sales</p><p style={{fontSize:20,fontWeight:800,color:"#15803d",margin:"2px 0 0"}}>Rs.{(totalSales/1000).toFixed(1)}K</p></div>
        </div>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#fee2e2",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><ShoppingBag style={{width:17,height:17,color:"#b91c1c"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Total Due</p><p style={{fontSize:20,fontWeight:800,color:"#b91c1c",margin:"2px 0 0"}}>Rs.{(totalDue/1000).toFixed(1)}K</p></div>
        </div>
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:12,marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
        <Search style={{width:14,height:14,color:"rgba(255,255,255,0.35)"}} />
        <input style={{flex:1,border:"none",outline:"none",fontSize:13,background:"transparent"}} placeholder="Search customers, shops, phone..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
          <thead>
            <tr style={{background:"rgba(255,255,255,0.03)",borderBottom:"0.5px solid #f0f0f0"}}>
              {["Customer","Phone","City","Type","Total Purchased","Due","Portal Access"].map(h=>(
                <th key={h} style={{padding:"10px 14px",textAlign:["Total Purchased","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={7} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</td></tr>
            : customers.length===0 ? <tr><td colSpan={7} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>No customers yet</td></tr>
            : customers.map(c=>(
              <tr key={c.id} style={{borderBottom:"0.5px solid #f9fafb",transition:"background 0.1s"}}
                onMouseEnter={e=>e.currentTarget.style.background="#fafafa"}
                onMouseLeave={e=>e.currentTarget.style.background="white"}>
                <td style={{padding:"12px 14px"}}>
                  <p style={{fontSize:12,fontWeight:700,color:"white",margin:0}}>{c.name}</p>
                  {c.shop_name && <p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{c.shop_name}</p>}
                </td>
                <td style={{padding:"12px 14px",color:"rgba(255,255,255,0.4)"}}>{c.phone}</td>
                <td style={{padding:"12px 14px",color:"rgba(255,255,255,0.4)"}}>{c.city||"—"}</td>
                <td style={{padding:"12px 14px"}}><span style={{background:"#f3f4f6",color:"rgba(255,255,255,0.4)",padding:"2px 8px",borderRadius:20,fontSize:10,textTransform:"capitalize",fontWeight:600}}>{c.type}</span></td>
                <td style={{padding:"12px 14px",textAlign:"right",fontWeight:700,color:"#15803d"}}>Rs.{Number(c.total_purchased).toLocaleString("en-IN")}</td>
                <td style={{padding:"12px 14px",textAlign:"right",fontWeight:700,color:c.total_due>0?"#b91c1c":"#9ca3af"}}>Rs.{Number(c.total_due).toLocaleString("en-IN")}</td>
                <td style={{padding:"12px 14px"}}>
                  <button onClick={()=>setPortalCustomer(c)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",background:"#ede9fe",color:"#7c3aed",border:"0.5px solid #c4b5fd",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer"}}>
                    <Key style={{width:11,height:11}} /> Give Access
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div style={{background:"#111120",borderRadius:16,width:"100%",maxWidth:480,maxHeight:"90vh",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <p style={{fontSize:14,fontWeight:700,color:"white",margin:0}}>Add Customer</p>
              <button onClick={()=>setShowAdd(false)} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:18,height:18}} /></button>
            </div>
            <div style={{padding:20,overflowY:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <div style={{gridColumn:"1/-1"}}><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Name *</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Phone *</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Email</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Shop Name</label><input className="input" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})} /></div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Type</label>
                <select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                  <option value="retail">Retail</option><option value="wholesale">Wholesale</option><option value="shop">Shop</option>
                </select>
              </div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>City</label><input className="input" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} /></div>
              <div><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>GST Number</label><input className="input" value={form.gst} onChange={e=>setForm({...form,gst:e.target.value})} /></div>
              <div style={{gridColumn:"1/-1"}}><label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Address</label><textarea className="input" rows={2} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} style={{resize:"none"}} /></div>
            </div>
            <div style={{padding:"14px 20px",borderTop:"0.5px solid #f0f0f0",display:"flex",gap:10,justifyContent:"flex-end"}}>
              <button onClick={()=>setShowAdd(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleAdd} className="btn-primary">Add Customer</button>
            </div>
          </div>
        </div>
      )}

      {portalCustomer && <CreatePortalModal customer={portalCustomer} onClose={()=>setPortalCustomer(null)} />}
    </div>
  );
}