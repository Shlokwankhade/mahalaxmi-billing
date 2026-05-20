import { useEffect, useState, useRef } from "react";
import { Plus, Search, AlertTriangle, Camera, Package, TrendingUp, Edit2, Trash2, X, ChevronDown } from "lucide-react";
import { productAPI, imageAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

const CATS = ["all","earphone","cable","battery","cover","charger","speaker","other"];

function AddProductModal({ onClose, onSave, editProduct }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [form, setForm] = useState(editProduct || { name:"",brand:"U&i",sku:"",category:"earphone",buying_price:"",selling_price:"",available_stock:"",low_stock_alert:10,description:"" });
  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [preview, setPreview] = useState(editProduct?.image_url||null);
  const fileRef = useRef();

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(file);
      const fd = new FormData(); fd.append("image", file);
      const res = await imageAPI.upload(fd);
      setForm(f => ({ ...f, image_url: res.data.url }));
      toast.success("Photo uploaded!");
    } catch { toast.error("Upload failed"); }
    finally { setImgLoading(false); }
  };

  const handleSave = async () => {
    if (!form.name || !form.sku || !form.selling_price) return toast.error("Name, SKU and price required");
    setLoading(true);
    try {
      if (editProduct) await productAPI.update(editProduct.id, form);
      else await productAPI.create(form);
      toast.success(editProduct ? "Product updated!" : "Product added!");
      onSave();
    } catch(e) { toast.error(e.response?.data?.message || "Error"); }
    finally { setLoading(false); }
  };

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div style={{ background:cbg,borderRadius:"20px 20px 0 0",width:"100%",maxWidth:520,maxHeight:"92vh",display:"flex",flexDirection:"column",boxShadow:"0 -8px 32px rgba(0,0,0,0.3)",animation:"slideUp 0.3s ease" }}>
        <style>{`@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
        <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
          <p style={{ fontSize:16,fontWeight:700,color:tc,margin:0 }}>{editProduct?"Edit Product":"Add Product"}</p>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,display:"flex",padding:4 }}><X style={{ width:20,height:20 }}/></button>
        </div>
        <div style={{ padding:"16px 20px",overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:14 }}>
          {/* Photo */}
          <div style={{ display:"flex",alignItems:"center",gap:14 }}>
            <div onClick={()=>fileRef.current?.click()} style={{ width:72,height:72,borderRadius:14,border:`2px dashed ${cbr}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",overflow:"hidden",flexShrink:0,background:dk?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)" }}>
              {imgLoading?<div style={{ width:20,height:20,border:"2px solid #e85d24",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite" }}/>
              :preview?<img src={preview} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
              :<Camera style={{ width:24,height:24,color:mc }}/>}
            </div>
            <div>
              <p style={{ fontSize:13,fontWeight:600,color:tc,margin:0 }}>Product Photo</p>
              <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>Tap to take photo or upload</p>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display:"none" }} onChange={handleImage}/>
            </div>
          </div>
          {/* Form fields */}
          {[
            { label:"Product Name *", key:"name", placeholder:"U&i Neckband X1" },
            { label:"Brand", key:"brand", placeholder:"U&i" },
            { label:"SKU *", key:"sku", placeholder:"UNK-X1" },
          ].map(f=>(
            <div key={f.key}>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>{f.label}</label>
              <input className="input" value={form[f.key]||""} onChange={e=>setForm({...form,[f.key]:e.target.value})} placeholder={f.placeholder} style={{ fontSize:15 }} />
            </div>
          ))}
          <div>
            <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Category</label>
            <select className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={{ fontSize:15 }}>
              {["earphone","cable","battery","cover","charger","speaker","other"].map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
            </select>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Buying Price (Rs.)</label>
              <input type="number" className="input" value={form.buying_price||""} onChange={e=>setForm({...form,buying_price:e.target.value})} placeholder="0" style={{ fontSize:15 }} />
            </div>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Selling Price (Rs.) *</label>
              <input type="number" className="input" value={form.selling_price||""} onChange={e=>setForm({...form,selling_price:e.target.value})} placeholder="0" style={{ fontSize:15 }} />
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Stock Quantity</label>
              <input type="number" className="input" value={form.available_stock||""} onChange={e=>setForm({...form,available_stock:e.target.value})} placeholder="0" style={{ fontSize:15 }} />
            </div>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:mc,display:"block",marginBottom:6 }}>Low Stock Alert</label>
              <input type="number" className="input" value={form.low_stock_alert||10} onChange={e=>setForm({...form,low_stock_alert:+e.target.value})} style={{ fontSize:15 }} />
            </div>
          </div>
        </div>
        <div style={{ padding:"14px 20px",borderTop:`0.5px solid ${cbr}`,flexShrink:0,display:"flex",gap:10 }}>
          <button onClick={onClose} className="btn-secondary" style={{ flex:1,justifyContent:"center" }}>Cancel</button>
          <button onClick={handleSave} disabled={loading} className="btn-primary" style={{ flex:2,justifyContent:"center",fontSize:14 }}>
            {loading?"Saving...":(editProduct?"Save Changes":"Add Product")}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll();
      setProducts(res.data.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const deleteProduct = async (id, force = false) => {
    if (!force && !window.confirm("Delete this product?")) return;
    try {
      await productAPI.remove(id, force);
      toast.success("Product deleted!");
      load();
    } catch(e) {
      const msg = e.response?.data?.message || "";
      const canForce = e.response?.data?.canForce;
      if (canForce) {
        // Show force delete option
        const yes = window.confirm(
          "This product is used in existing invoices.\n\nForce delete anyway?\n(Invoice history will be kept but product link removed)"
        );
        if (yes) deleteProduct(id, true);
      } else {
        toast.error(msg || "Cannot delete");
      }
    }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "all" || p.category === category || (category === "low_stock" && p.available_stock <= (p.low_stock_alert||10));
    return matchSearch && matchCat;
  });

  const totalValue = products.reduce((s,p) => s+(p.available_stock*p.buying_price), 0);
  const lowStock   = products.filter(p => p.available_stock <= (p.low_stock_alert||10)).length;

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:14,gap:10 }}>
        <div>
          <h1 style={{ fontSize:isMobile?18:20,fontWeight:800,color:tc,margin:0 }}>Inventory</h1>
          <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>{products.length} products · Stock value: Rs.{totalValue.toLocaleString("en-IN")}</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-primary" style={{ flexShrink:0,padding:"10px 16px",fontSize:13 }}>
          <Plus style={{ width:15,height:15 }}/> Add
        </button>
      </div>

      {/* Stat Cards - horizontal scroll on mobile */}
      <div style={{ display:"flex",gap:10,overflowX:"auto",WebkitOverflowScrolling:"touch",marginBottom:14,paddingBottom:4 }}>
        {[
          { label:"Total Products", value:products.length,                           color:"#a78bfa", bg:"rgba(167,139,250,0.1)", icon:"📦" },
          { label:"Low Stock",      value:lowStock,                                  color:"#fbbf24", bg:"rgba(251,191,36,0.1)",  icon:"⚠️" },
          { label:"Stock Value",    value:`Rs.${(totalValue/1000).toFixed(1)}K`,     color:"#22c55e", bg:"rgba(34,197,94,0.1)",   icon:"📈" },
          { label:"Out of Stock",   value:products.filter(p=>p.available_stock===0).length, color:"#f87171", bg:"rgba(248,113,113,0.1)",icon:"🚫" },
        ].map(s=>(
          <div key={s.label} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:12,padding:"12px 14px",flexShrink:0,minWidth:isMobile?130:160 }}>
            <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
              <span style={{ fontSize:20 }}>{s.icon}</span>
              <p style={{ fontSize:10,color:mc,margin:0,fontWeight:500 }}>{s.label}</p>
            </div>
            <p style={{ fontSize:isMobile?20:22,fontWeight:900,color:s.color,margin:0 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:12,padding:"10px 14px",marginBottom:10 }}>
        <div style={{ display:"flex",gap:10,alignItems:"center",marginBottom:10 }}>
          <Search style={{ width:15,height:15,color:mc,flexShrink:0 }} />
          <input style={{ flex:1,border:"none",outline:"none",fontSize:14,background:"transparent",color:tc,fontFamily:"inherit" }} placeholder="Search by name or SKU..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        {/* Category filter - single row horizontal scroll */}
        <div style={{ display:"flex",gap:6,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:2 }}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCategory(c)}
              style={{ padding:"6px 14px",borderRadius:20,border:"0.5px solid",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0,transition:"all 0.15s",background:category===c?"#e85d24":"transparent",color:category===c?"white":mc,borderColor:category===c?"#e85d24":cbr,textTransform:"capitalize",whiteSpace:"nowrap" }}>
              {c==="all"?"All":c==="low_stock"?"⚠️ Low":c.charAt(0).toUpperCase()+c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      {loading ? (
        <div style={{ textAlign:"center",padding:40 }}><div style={{ width:28,height:28,border:"2px solid rgba(232,93,36,0.3)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }}/></div>
      ) : filtered.length===0 ? (
        <div style={{ textAlign:"center",padding:48,color:mc,background:cbg,borderRadius:14,border:`0.5px solid ${cbr}` }}>
          <Package style={{ width:40,height:40,margin:"0 auto 12px",opacity:0.3 }}/>
          <p style={{ fontSize:14,color:tc,margin:0 }}>No products found</p>
        </div>
      ) : isMobile ? (
        /* Mobile: Card view */
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {filtered.map((p,i)=>(
            <div key={p.id} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:14,animation:`fadeUp 0.3s ease ${Math.min(i*0.04,0.3)}s both` }}>
              <div style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
                {/* Image */}
                <div style={{ width:56,height:56,borderRadius:12,overflow:"hidden",background:dk?"rgba(255,255,255,0.05)":"#f4f4f8",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  {p.image_url?<img src={p.image_url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<Package style={{ width:24,height:24,color:mc }}/>}
                </div>
                {/* Info */}
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8 }}>
                    <div style={{ flex:1,minWidth:0 }}>
                      <p style={{ fontSize:14,fontWeight:700,color:tc,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{p.name}</p>
                      <div style={{ display:"flex",gap:6,alignItems:"center",marginTop:3,flexWrap:"wrap" }}>
                        <span style={{ fontSize:10,fontFamily:"monospace",color:mc }}>{p.sku}</span>
                        <span style={{ background:"rgba(232,93,36,0.1)",color:"#e85d24",padding:"1px 7px",borderRadius:20,fontSize:9,fontWeight:700,textTransform:"capitalize" }}>{p.category}</span>
                      </div>
                    </div>
                    {/* Actions */}
                    <div style={{ display:"flex",gap:6,flexShrink:0 }}>
                      <button onClick={()=>setEditProduct(p)} style={{ width:32,height:32,borderRadius:8,border:`0.5px solid ${cbr}`,background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:mc }}>
                        <Edit2 style={{ width:14,height:14 }}/>
                      </button>
                      <button onClick={()=>deleteProduct(p.id)} style={{ width:32,height:32,borderRadius:8,border:"0.5px solid rgba(248,113,113,0.3)",background:"rgba(248,113,113,0.05)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#f87171" }}>
                        <Trash2 style={{ width:14,height:14 }}/>
                      </button>
                    </div>
                  </div>
                  {/* Price + Stock row */}
                  <div style={{ display:"flex",gap:12,marginTop:10 }}>
                    <div style={{ flex:1,background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",borderRadius:8,padding:"6px 10px" }}>
                      <p style={{ fontSize:9,color:mc,margin:0,textTransform:"uppercase",fontWeight:600 }}>Buy</p>
                      <p style={{ fontSize:13,fontWeight:700,color:mc,margin:"2px 0 0" }}>Rs.{p.buying_price}</p>
                    </div>
                    <div style={{ flex:1,background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",borderRadius:8,padding:"6px 10px" }}>
                      <p style={{ fontSize:9,color:mc,margin:0,textTransform:"uppercase",fontWeight:600 }}>Sell</p>
                      <p style={{ fontSize:13,fontWeight:800,color:tc,margin:"2px 0 0" }}>Rs.{p.selling_price}</p>
                    </div>
                    <div style={{ flex:1,background:p.available_stock<=0?"rgba(248,113,113,0.08)":p.available_stock<=(p.low_stock_alert||10)?"rgba(251,191,36,0.08)":"rgba(34,197,94,0.08)",borderRadius:8,padding:"6px 10px",border:`0.5px solid ${p.available_stock<=0?"rgba(248,113,113,0.2)":p.available_stock<=(p.low_stock_alert||10)?"rgba(251,191,36,0.2)":"rgba(34,197,94,0.2)"}` }}>
                      <p style={{ fontSize:9,color:mc,margin:0,textTransform:"uppercase",fontWeight:600 }}>Stock</p>
                      <p style={{ fontSize:13,fontWeight:800,color:p.available_stock<=0?"#f87171":p.available_stock<=(p.low_stock_alert||10)?"#fbbf24":"#22c55e",margin:"2px 0 0" }}>{p.available_stock}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Desktop: Table view */
        <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:700 }}>
              <thead>
                <tr style={{ background:"var(--bg-panel)",borderBottom:`0.5px solid ${cbr}` }}>
                  {["Photo","Product","SKU","Category","Buy Price","Sell Price","Stock","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px",textAlign:"left",fontSize:10,fontWeight:700,color:mc,textTransform:"uppercase",letterSpacing:"0.05em",whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p,i)=>(
                  <tr key={p.id} style={{ borderBottom:`0.5px solid ${cbr}` }}>
                    <td style={{ padding:"10px 14px" }}>
                      <div style={{ width:36,height:36,borderRadius:8,overflow:"hidden",background:dk?"rgba(255,255,255,0.05)":"#f4f4f8",display:"flex",alignItems:"center",justifyContent:"center" }}>
                        {p.image_url?<img src={p.image_url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<Package style={{ width:16,height:16,color:mc }}/>}
                      </div>
                    </td>
                    <td style={{ padding:"10px 14px" }}>
                      <p style={{ fontSize:13,fontWeight:700,color:tc,margin:0 }}>{p.name}</p>
                      <p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>{p.brand}</p>
                    </td>
                    <td style={{ padding:"10px 14px",fontFamily:"monospace",fontSize:11,color:mc }}>{p.sku}</td>
                    <td style={{ padding:"10px 14px" }}>
                      <span style={{ background:"rgba(232,93,36,0.1)",color:"#e85d24",padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:600,textTransform:"capitalize" }}>{p.category}</span>
                    </td>
                    <td style={{ padding:"10px 14px",fontSize:13,color:mc }}>Rs.{p.buying_price}</td>
                    <td style={{ padding:"10px 14px",fontSize:13,fontWeight:700,color:tc }}>Rs.{p.selling_price}</td>
                    <td style={{ padding:"10px 14px",fontWeight:700,color:p.available_stock<=0?"#f87171":p.available_stock<=(p.low_stock_alert||10)?"#fbbf24":"#22c55e" }}>{p.available_stock}</td>
                    <td style={{ padding:"10px 14px" }}>
                      <div style={{ display:"flex",gap:6 }}>
                        <button onClick={()=>setEditProduct(p)} style={{ padding:"5px 10px",background:"var(--bg-hover)",color:mc,border:`0.5px solid ${cbr}`,borderRadius:7,fontSize:11,cursor:"pointer",fontFamily:"inherit" }}>Edit</button>
                        <button onClick={()=>deleteProduct(p.id)} style={{ padding:"5px 10px",background:"var(--danger-bg)",color:"var(--danger)",border:"0.5px solid var(--danger-bdr)",borderRadius:7,fontSize:11,cursor:"pointer",fontFamily:"inherit" }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(showAdd || editProduct) && (
        <AddProductModal
          editProduct={editProduct}
          onClose={()=>{ setShowAdd(false); setEditProduct(null); }}
          onSave={()=>{ setShowAdd(false); setEditProduct(null); load(); }}
        />
      )}
    </div>
  );
}