import { useEffect, useState } from "react";
import { Plus, Search, Users, Key, Phone, MapPin, X, Save } from "lucide-react";
import { customerAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

function AddCustomerModal({ onClose, onSave }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [form, setForm] = useState({ name:"", phone:"", email:"", shop_name:"", city:"", address:"", type:"retailer" });
  const [loading, setLoading] = useState(false);
  const cbg = dk?"#111120":"#fff"; const cbr = dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"; const tc = dk?"white":"#111118"; const mc = dk?"rgba(255,255,255,0.4)":"#8888a8";

  const save = async () => {
    if (!form.name || !form.phone) return toast.error("Name and phone required");
    setLoading(true);
    try { await customerAPI.create(form); toast.success("Customer added!"); onSave(); }
    catch(e) { toast.error(e.response?.data?.message||"Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div style={{ background:cbg,borderRadius:"20px 20px 0 0",width:"100%",maxWidth:520,maxHeight:"92vh",display:"flex",flexDirection:"column" }}>
        <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
          <p style={{ fontSize:16,fontWeight:700,color:tc,margin:0 }}>Add Customer</p>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,padding:4 }}><X style={{ width:20,height:20 }}/></button>
        </div>
        <div style={{ padding:"16px 20px",overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:12 }}>
          {[{label:"Shop Name",key:"shop_name",ph:"Kumar Electronics"},{label:"Owner Name *",key:"name",ph:"Ramesh Kumar"},{label:"Phone *",key:"phone",ph:"9876543210"},{label:"Email",key:"email",ph:"shop@email.com"},{label:"City",key:"city",ph:"Warud"},{label:"Address",key:"address",ph:"Main Market, Warud"}].map(f=>(
            <div key={f.key}>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>{f.label}</label>
              <input className="input" value={form[f.key]||""} onChange={e=>setForm({...form,[f.key]:e.target.value})} placeholder={f.ph} style={{ fontSize:15 }}/>
            </div>
          ))}
          <div>
            <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Type</label>
            <select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})} style={{ fontSize:15 }}>
              <option value="retailer">Retailer</option>
              <option value="wholesaler">Wholesaler</option>
            </select>
          </div>
        </div>
        <div style={{ padding:"14px 20px",borderTop:`0.5px solid ${cbr}`,flexShrink:0,display:"flex",gap:10 }}>
          <button onClick={onClose} className="btn-secondary" style={{ flex:1,justifyContent:"center" }}>Cancel</button>
          <button onClick={save} disabled={loading} className="btn-primary" style={{ flex:2,justifyContent:"center" }}>{loading?"Adding...":"Add Customer"}</button>
        </div>
      </div>
    </div>
  );
}

function CreatePortalModal({ customer, onClose, onSuccess }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [form, setForm] = useState({ email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const cbg = dk?"#111120":"#fff"; const cbr = dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"; const tc = dk?"white":"#111118"; const mc = dk?"rgba(255,255,255,0.4)":"#8888a8";

  const save = async () => {
    if (!form.email || !form.password) return toast.error("Email and password required");
    if (form.password.length < 6) return toast.error("Min 6 characters");
    setLoading(true);
    try { await customerAPI.createPortalAccess(customer.id, { ...form, name: customer.shop_name || customer.name }); toast.success("Portal access created!"); onClose(); if(onSuccess) onSuccess(); }
    catch(e) { toast.error(e.response?.data?.message||"Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div style={{ background:cbg,borderRadius:"20px 20px 0 0",width:"100%",maxWidth:480 }}>
        <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ fontSize:15,fontWeight:700,color:tc,margin:0 }}>Give Portal Access</p>
            <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>{customer.shop_name||customer.name}</p>
          </div>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,padding:4 }}><X style={{ width:20,height:20 }}/></button>
        </div>
        <div style={{ padding:"16px 20px",display:"flex",flexDirection:"column",gap:12 }}>
          <div>
            <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Portal Email</label>
            <input type="email" className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="shop@email.com" style={{ fontSize:15 }}/>
          </div>
          <div>
            <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Password</label>
            <input type="password" className="input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 characters" style={{ fontSize:15 }}/>
          </div>
        </div>
        <div style={{ padding:"14px 20px",borderTop:`0.5px solid ${cbr}`,display:"flex",gap:10 }}>
          <button onClick={onClose} className="btn-secondary" style={{ flex:1,justifyContent:"center" }}>Cancel</button>
          <button onClick={save} disabled={loading} style={{ flex:2,padding:"12px",background:"#a78bfa",color:"white",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>{loading?"Creating...":"Give Access"}</button>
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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const cancelAccess = async (customerId, customerName) => {
    if (!window.confirm(`Remove portal access for ${customerName}?`)) return;
    try {
      await customerAPI.revokeAccess(customerId);
      toast.success("Portal access removed!");
      load();
    } catch(e) { toast.error(e.response?.data?.message || "Failed to remove access"); }
  };

  const load = async () => {
    setLoading(true);
    try {
      const [custRes, portalRes] = await Promise.all([
        customerAPI.getAll(),
        customerAPI.getPortalList()
      ]);
      const portalIds = new Set((portalRes.data.data || []).map(p => p.customer_id));
      setCustomers((custRes.data.data || []).map(c => ({ ...c, hasPortalAccess: portalIds.has(c.id) })));
    } catch {
      try {
        const res = await customerAPI.getAll();
        setCustomers(res.data.data || []);
      } catch { toast.error("Failed to load"); }
    }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.shop_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>

      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14, gap:10 }}>
        <div>
          <h1 style={{ fontSize:isMobile?18:20, fontWeight:800, color:tc, margin:0 }}>Shops & Customers</h1>
          <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>{customers.length} shops · Total due: Rs.{customers.reduce((s,c)=>s+Number(c.total_due),0).toLocaleString("en-IN")}</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-primary" style={{ flexShrink:0, padding:"10px 16px", fontSize:13 }}>
          <Plus style={{ width:15,height:15 }}/> Add
        </button>
      </div>

      {/* Search */}
      <div style={{ display:"flex", alignItems:"center", gap:10, background:cbg, border:`0.5px solid ${cbr}`, borderRadius:12, padding:"10px 14px", marginBottom:14 }}>
        <Search style={{ width:15, height:15, color:mc, flexShrink:0 }} />
        <input style={{ flex:1, border:"none", outline:"none", fontSize:14, background:"transparent", color:tc, fontFamily:"inherit" }} placeholder="Search by name, shop or phone..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Customer Cards */}
      {loading ? (
        <div style={{ textAlign:"center", padding:48 }}><div style={{ width:28, height:28, border:"2px solid rgba(232,93,36,0.3)", borderTopColor:"#e85d24", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto" }}/></div>
      ) : filtered.length===0 ? (
        <div style={{ textAlign:"center", padding:48, color:mc, background:cbg, borderRadius:14, border:`0.5px solid ${cbr}` }}>
          <Users style={{ width:40, height:40, margin:"0 auto 12px", display:"block", opacity:0.3 }}/>
          <p style={{ fontSize:14, color:tc, margin:0 }}>No customers yet</p>
        </div>
      ) : isMobile ? (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {filtered.map((c,i) => (
            <div key={c.id} style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:14, animation:`fadeUp 0.3s ease ${Math.min(i*0.05,0.3)}s both` }}>
              <div style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:12 }}>
                <div style={{ width:44, height:44, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:800, color:"white", flexShrink:0 }}>
                  {(c.shop_name||c.name)?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:14, fontWeight:800, color:tc, margin:0 }}>{c.shop_name||c.name}</p>
                  <p style={{ fontSize:12, color:mc, margin:"2px 0 0" }}>{c.name}</p>
                  <div style={{ display:"flex", gap:10, marginTop:4, flexWrap:"wrap" }}>
                    {c.phone && <span style={{ fontSize:11, color:mc, display:"flex", alignItems:"center", gap:4 }}><Phone style={{ width:11,height:11 }}/>{c.phone}</span>}
                    {c.city && <span style={{ fontSize:11, color:mc, display:"flex", alignItems:"center", gap:4 }}><MapPin style={{ width:11,height:11 }}/>{c.city}</span>}
                  </div>
                </div>
                <span style={{ background:"var(--bg-hover)", color:mc, padding:"3px 8px", borderRadius:20, fontSize:10, fontWeight:600, textTransform:"capitalize", flexShrink:0 }}>{c.type}</span>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                <div style={{ background:"rgba(34,197,94,0.08)", border:"0.5px solid rgba(34,197,94,0.15)", borderRadius:10, padding:"8px 12px" }}>
                  <p style={{ fontSize:9, color:mc, margin:0, textTransform:"uppercase", fontWeight:600 }}>Total Purchased</p>
                  <p style={{ fontSize:14, fontWeight:700, color:"#22c55e", margin:"3px 0 0" }}>Rs.{Number(c.total_purchased).toLocaleString("en-IN")}</p>
                </div>
                <div style={{ background:c.total_due>0?"rgba(248,113,113,0.08)":"rgba(34,197,94,0.08)", border:`0.5px solid ${c.total_due>0?"rgba(248,113,113,0.15)":"rgba(34,197,94,0.15)"}`, borderRadius:10, padding:"8px 12px" }}>
                  <p style={{ fontSize:9, color:mc, margin:0, textTransform:"uppercase", fontWeight:600 }}>Pending Due</p>
                  <p style={{ fontSize:14, fontWeight:700, color:c.total_due>0?"#f87171":"#22c55e", margin:"3px 0 0" }}>Rs.{Number(c.total_due).toLocaleString("en-IN")}</p>
                </div>
              </div>
              <button onClick={()=>setPortalCustomer(c)} style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"11px", background:"rgba(167,139,250,0.1)", color:"#a78bfa", border:"0.5px solid rgba(167,139,250,0.25)", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
                <Key style={{ width:14,height:14 }}/> Give Portal Access
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* Desktop table */
        <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", minWidth:700, fontSize:12 }}>
              <thead>
                <tr style={{ background:"var(--bg-panel)", borderBottom:`0.5px solid ${cbr}` }}>
                  {["Shop/Customer","Phone","City","Type","Purchased","Due","Portal"].map(h=>(
                    <th key={h} style={{ padding:"10px 16px", textAlign:["Purchased","Due"].includes(h)?"right":"left", fontSize:10, fontWeight:700, color:mc, textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c=>(
                  <tr key={c.id} style={{ borderBottom:`0.5px solid ${cbr}` }}>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                        <div style={{ width:32,height:32,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"white",flexShrink:0 }}>{(c.shop_name||c.name)?.[0]?.toUpperCase()}</div>
                        <div><p style={{ fontSize:13,fontWeight:700,color:tc,margin:0 }}>{c.name}</p>{c.shop_name&&<p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>{c.shop_name}</p>}</div>
                      </div>
                    </td>
                    <td style={{ padding:"13px 16px",fontSize:12,color:mc }}>{c.phone}</td>
                    <td style={{ padding:"13px 16px",fontSize:12,color:mc }}>{c.city||"â€”"}</td>
                    <td style={{ padding:"13px 16px" }}><span style={{ background:"var(--bg-hover)",color:mc,padding:"3px 10px",borderRadius:20,fontSize:10,textTransform:"capitalize",fontWeight:600 }}>{c.type}</span></td>
                    <td style={{ padding:"13px 16px",textAlign:"right",fontWeight:700,color:"var(--success)",fontSize:13 }}>Rs.{Number(c.total_purchased).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"13px 16px",textAlign:"right",fontWeight:700,color:c.total_due>0?"var(--danger)":"var(--text-muted)",fontSize:13 }}>Rs.{Number(c.total_due).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",gap:6,flexWrap:"wrap",alignItems:"center" }}>
                        {c.hasPortalAccess ? (
                          <>
                            <span style={{ fontSize:10,color:"#22c55e",fontWeight:700,display:"flex",alignItems:"center",gap:4 }}>
                              <div style={{ width:6,height:6,borderRadius:"50%",background:"#22c55e" }}/> Active
                            </span>
                            <button onClick={()=>cancelAccess(c.id, c.shop_name||c.name)} style={{ display:"flex",alignItems:"center",gap:6,padding:"6px 12px",background:"rgba(239,68,68,0.1)",color:"#ef4444",border:"0.5px solid rgba(239,68,68,0.25)",borderRadius:8,fontSize:11,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit" }}>
                              <X style={{ width:12,height:12 }}/> Cancel Access
                            </button>
                          </>
                        ) : (
                          <>
                            <span style={{ fontSize:10,color:"#6b7280",fontWeight:600 }}>No Access</span>
                            <button onClick={()=>setPortalCustomer(c)} style={{ display:"flex",alignItems:"center",gap:6,padding:"6px 12px",background:"rgba(124,58,237,0.12)",color:"#a78bfa",border:"0.5px solid rgba(124,58,237,0.25)",borderRadius:8,fontSize:11,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit" }}>
                              <Key style={{ width:12,height:12 }}/> Give Access
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {showAdd && <AddCustomerModal onClose={()=>setShowAdd(false)} onSave={()=>{ setShowAdd(false); load(); }} />}
      {portalCustomer && <CreatePortalModal customer={portalCustomer} onClose={()=>setPortalCustomer(null)} onSuccess={()=>{ setPortalCustomer(null); load(); }} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
