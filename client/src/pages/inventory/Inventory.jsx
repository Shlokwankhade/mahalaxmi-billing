import { useEffect, useState, useRef } from "react";
import { Search, Plus, Package, AlertTriangle, TrendingUp, Trash2, PlusCircle, Camera, X, Upload, Eye } from "lucide-react";
import { productAPI, imageAPI, stockAPI } from "../../services/api";
import toast from "react-hot-toast";
import useAuthStore from "../../store/authStore";

const CATS = ["all","earphone","cable","battery","cover","charger","speaker","other"];

function CameraModal({ productId, productName, onClose, onUploaded }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [captured, setCaptured] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState("camera");
  const fileRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode:"environment" }, audio: false });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch {
      toast.error("Camera not available. Use file upload instead.");
      setMode("file");
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
  };

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    setCaptured(canvas.toDataURL("image/jpeg", 0.85));
    stopCamera();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCaptured(ev.target.result);
    reader.readAsDataURL(file);
  };

  const uploadImage = async () => {
    if (!captured) return;
    setUploading(true);
    try {
      await imageAPI.upload({ product_id: productId, image_base64: captured, file_type: "jpeg" });
      toast.success("Photo saved!");
      onUploaded();
      onClose();
    } catch(e) {
      toast.error(e.response?.data?.message || "Upload failed");
    } finally { setUploading(false); }
  };

  const retake = async () => {
    setCaptured(null);
    await startCamera();
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#111120",borderRadius:16,width:"100%",maxWidth:480,overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <p style={{fontSize:14,fontWeight:700,color:"white",margin:0}}>Add Product Photo</p>
            <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{productName}</p>
          </div>
          <button onClick={()=>{stopCamera();onClose();}} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:20,height:20}} /></button>
        </div>

        <div style={{padding:20}}>
          {!captured ? (
            <>
              {mode==="camera" ? (
                <div style={{position:"relative",borderRadius:12,overflow:"hidden",background:"#000",marginBottom:16}}>
                  <video ref={videoRef} autoPlay playsInline style={{width:"100%",height:280,objectFit:"cover",display:"block"}} />
                  <canvas ref={canvasRef} style={{display:"none"}} />
                </div>
              ) : (
                <div style={{height:280,border:"2px dashed #e5e7eb",borderRadius:12,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,marginBottom:16,background:"rgba(255,255,255,0.03)",cursor:"pointer"}} onClick={()=>fileRef.current?.click()}>
                  <Upload style={{width:36,height:36,color:"#d1d5db"}} />
                  <p style={{fontSize:13,color:"rgba(255,255,255,0.35)",margin:0}}>Click to select photo</p>
                  <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleFileUpload} />
                </div>
              )}
              <div style={{display:"flex",gap:8}}>
                {mode==="camera" && (
                  <button onClick={capture} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"11px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer"}}>
                    <Camera style={{width:16,height:16}} /> Capture Photo
                  </button>
                )}
                <button onClick={()=>{setMode(m=>m==="camera"?"file":"camera");setCaptured(null);}} style={{flex:mode==="camera"?0:1,padding:"11px 16px",background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.6)",border:"none",borderRadius:10,fontSize:12,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}>
                  <Upload style={{width:14,height:14}} />{mode==="camera"?"File":"Camera"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{borderRadius:12,overflow:"hidden",marginBottom:16}}>
                <img src={captured} alt="captured" style={{width:"100%",height:280,objectFit:"cover",display:"block"}} />
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={retake} style={{flex:1,padding:"11px",background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.6)",border:"none",borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer"}}>Retake</button>
                <button onClick={uploadImage} disabled={uploading} style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"11px",background:uploading?"#f3f4f6":"#e85d24",color:uploading?"#9ca3af":"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:uploading?"not-allowed":"pointer"}}>
                  {uploading ? "Saving..." : <><Upload style={{width:16,height:16}} /> Save Photo</>}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AddProductModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name:"",sku:"",brand:"U&i",category:"earphone",buying_price:"",selling_price:"",total_stock:"0",low_stock_alert:"10",unit:"piece",description:"" });
  const [loading, setLoading] = useState(false);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async () => {
    if (!form.name||!form.sku||!form.buying_price||!form.selling_price) return toast.error("Fill all required fields");
    setLoading(true);
    try {
      await productAPI.create({ ...form, buying_price:+form.buying_price, selling_price:+form.selling_price, total_stock:+form.total_stock||0, low_stock_alert:+form.low_stock_alert||10 });
      toast.success("Product added!");
      onSave();
    } catch(e) { toast.error(e.response?.data?.message||"Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#111120",borderRadius:16,width:"100%",maxWidth:520,maxHeight:"90vh",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <p style={{fontSize:15,fontWeight:700,color:"white",margin:0}}>Add New Product</p>
          <button onClick={onClose} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:18,height:18}} /></button>
        </div>
        <div style={{padding:20,overflowY:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div style={{gridColumn:"1/-1"}}>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Product Name *</label>
            <input className="input" value={form.name} onChange={e=>set("name",e.target.value)} placeholder="U&i Unity-3 Neckband" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>SKU *</label>
            <input className="input" value={form.sku} onChange={e=>set("sku",e.target.value)} placeholder="UINB-5652" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Brand</label>
            <input className="input" value={form.brand} onChange={e=>set("brand",e.target.value)} />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Category *</label>
            <select className="input" value={form.category} onChange={e=>set("category",e.target.value)}>
              {["earphone","cable","battery","cover","charger","speaker","other"].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Unit</label>
            <input className="input" value={form.unit} onChange={e=>set("unit",e.target.value)} placeholder="piece" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Buying Price (Rs.) *</label>
            <input className="input" type="number" value={form.buying_price} onChange={e=>set("buying_price",e.target.value)} placeholder="0" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Selling Price (Rs.) *</label>
            <input className="input" type="number" value={form.selling_price} onChange={e=>set("selling_price",e.target.value)} placeholder="0" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Opening Stock</label>
            <input className="input" type="number" value={form.total_stock} onChange={e=>set("total_stock",e.target.value)} placeholder="0" />
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Low Stock Alert</label>
            <input className="input" type="number" value={form.low_stock_alert} onChange={e=>set("low_stock_alert",e.target.value)} placeholder="10" />
          </div>
          <div style={{gridColumn:"1/-1"}}>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={e=>set("description",e.target.value)} style={{resize:"none"}} />
          </div>
        </div>
        <div style={{padding:"14px 20px",borderTop:"0.5px solid #f0f0f0",display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} disabled={loading} className="btn-primary">{loading?"Saving...":"Add Product"}</button>
        </div>
      </div>
    </div>
  );
}

function AddStockModal({ product, onClose, onSave }) {
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    stockAPI.getLedger(product.id).then(r=>setLedger(r.data.data||[])).catch(()=>{});
  }, [product.id]);

  const submit = async () => {
    if (!qty||+qty<=0) return toast.error("Enter valid quantity");
    setLoading(true);
    try {
      await productAPI.addStock(product.id, { quantity:+qty, note });
      toast.success("Added "+qty+" units to "+product.name);
      onSave();
    } catch(e) { toast.error(e.response?.data?.message||"Error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#111120",borderRadius:16,width:"100%",maxWidth:440}}>
        <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <p style={{fontSize:14,fontWeight:700,color:"white",margin:0}}>Add Stock</p>
            <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{product.name}</p>
          </div>
          <button onClick={onClose} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:18,height:18}} /></button>
        </div>
        <div style={{padding:20}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}}>
            {[{label:"Total Stock",value:product.total_stock,color:"white",bg:"#f9fafb"},{label:"Available",value:product.available_stock,color:"#15803d",bg:"#f0fdf4"},{label:"Sold",value:product.sold_quantity,color:"#2563eb",bg:"#eff6ff"}].map(s=>(
              <div key={s.label} style={{background:s.bg,borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
                <p style={{fontSize:9,color:"rgba(255,255,255,0.35)",margin:0,fontWeight:600,textTransform:"uppercase"}}>{s.label}</p>
                <p style={{fontSize:20,fontWeight:800,color:s.color,margin:"4px 0 0"}}>{s.value}</p>
              </div>
            ))}
          </div>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Quantity to Add *</label>
            <input className="input" type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)} placeholder="Enter quantity" autoFocus style={{fontSize:16,fontWeight:700}} />
          </div>
          <div style={{marginBottom:16}}>
            <label style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>Note (optional)</label>
            <input className="input" value={note} onChange={e=>setNote(e.target.value)} placeholder="From supplier, batch no..." />
          </div>
          {ledger.length>0 && (
            <div style={{background:"rgba(255,255,255,0.03)",borderRadius:10,padding:12,maxHeight:120,overflowY:"auto"}}>
              <p style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.35)",margin:"0 0 8px",textTransform:"uppercase"}}>Recent Stock History</p>
              {ledger.slice(0,5).map(l=>(
                <div key={l.id} style={{display:"flex",justifyContent:"space-between",fontSize:10,padding:"3px 0",color:"rgba(255,255,255,0.4)"}}>
                  <span style={{textTransform:"capitalize"}}>{l.type} — {l.note||"—"}</span>
                  <span style={{fontWeight:700,color:l.type==="sale"?"#b91c1c":"#15803d"}}>{l.type==="sale"?"-":"+"}{l.quantity}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{padding:"14px 20px",borderTop:"0.5px solid #f0f0f0",display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} disabled={loading} className="btn-primary">{loading?"Adding...":"Add Stock"}</button>
        </div>
      </div>
    </div>
  );
}

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [stockProduct, setStockProduct] = useState(null);
  const [cameraProduct, setCameraProduct] = useState(null);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [previewImg, setPreviewImg] = useState(null);
  const { user } = useAuthStore();

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category!=="all") params.category = category;
      if (lowStockOnly) params.lowStock = "true";
      const res = await productAPI.getAll(params);
      setProducts(res.data.data||[]);
    } catch { toast.error("Failed to load products"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[search,category,lowStockOnly]);

  const handleDelete = async (id,name) => {
    if (!confirm("Deactivate \""+name+"\"?")) return;
    try { await productAPI.remove(id); toast.success("Deactivated"); load(); }
    catch { toast.error("Failed"); }
  };

  const totalValue = products.reduce((s,p)=>s+(p.available_stock*p.selling_price),0);
  const lowCount = products.filter(p=>p.available_stock<=p.low_stock_alert).length;

  return (
    <div style={{padding:24,maxWidth:1400,fontFamily:"Inter,system-ui,sans-serif",background:"#0a0a12",minHeight:"100%",color:"white"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>Inventory</h1>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>{products.length} products · Stock value: Rs.{totalValue.toLocaleString("en-IN")}</p>
        </div>
        {user?.role==="owner" && (
          <button onClick={()=>setShowAdd(true)} className="btn-primary"><Plus style={{width:15,height:15}} /> Add Product</button>
        )}
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#ede9fe",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:17,height:17,color:"#7c3aed"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Total Products</p><p style={{fontSize:20,fontWeight:800,color:"white",margin:"2px 0 0"}}>{products.length}</p></div>
        </div>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#fef9c3",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><AlertTriangle style={{width:17,height:17,color:"#a16207"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Low Stock Items</p><p style={{fontSize:20,fontWeight:800,color:"#a16207",margin:"2px 0 0"}}>{lowCount}</p></div>
        </div>
        <div className="stat-card" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:36,height:36,background:"#dcfce7",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}><TrendingUp style={{width:17,height:17,color:"#15803d"}} /></div>
          <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>Stock Value</p><p style={{fontSize:20,fontWeight:800,color:"#15803d",margin:"2px 0 0"}}>Rs.{(totalValue/1000).toFixed(1)}K</p></div>
        </div>
      </div>

      {/* Filters */}
      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:12,marginBottom:12,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:1,minWidth:200}}>
          <Search style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"rgba(255,255,255,0.35)"}} />
          <input style={{width:"100%",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"8px 12px 8px 32px",fontSize:12,outline:"none",background:"rgba(255,255,255,0.03)"}} placeholder="Search by name or SKU..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCategory(c)} style={{padding:"6px 12px",borderRadius:7,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",textTransform:"capitalize",transition:"all 0.15s",background:category===c?"#e85d24":"white",color:category===c?"white":"#6b7280",borderColor:category===c?"#e85d24":"#e5e7eb"}}>{c}</button>
          ))}
          <button onClick={()=>setLowStockOnly(!lowStockOnly)} style={{padding:"6px 12px",borderRadius:7,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:5,transition:"all 0.15s",background:lowStockOnly?"#a16207":"white",color:lowStockOnly?"white":"#6b7280",borderColor:lowStockOnly?"#a16207":"#e5e7eb"}}>
            <AlertTriangle style={{width:11,height:11}} /> Low Stock
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead>
              <tr style={{background:"rgba(255,255,255,0.03)",borderBottom:"0.5px solid #f0f0f0"}}>
                <th style={{padding:"10px 16px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",width:52}}>Photo</th>
                <th style={{padding:"10px 8px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Product</th>
                <th style={{padding:"10px 8px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>SKU</th>
                <th style={{padding:"10px 8px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Category</th>
                <th style={{padding:"10px 8px",textAlign:"right",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Buy Price</th>
                <th style={{padding:"10px 8px",textAlign:"right",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Sell Price</th>
                <th style={{padding:"10px 8px",textAlign:"right",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Total</th>
                <th style={{padding:"10px 8px",textAlign:"right",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Sold</th>
                <th style={{padding:"10px 8px",textAlign:"right",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Available</th>
                <th style={{padding:"10px 16px",textAlign:"center",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={10} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</td></tr>
              : products.length===0 ? <tr><td colSpan={10} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>No products. Add your first product!</td></tr>
              : products.map(p=>(
                <tr key={p.id} style={{borderBottom:"0.5px solid #f9fafb",transition:"background 0.1s"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#fafafa"}
                  onMouseLeave={e=>e.currentTarget.style.background="white"}>
                  <td style={{padding:"10px 16px"}}>
                    <div style={{width:36,height:36,borderRadius:8,overflow:"hidden",background:"rgba(255,255,255,0.06)",display:"flex",alignItems:"center",justifyContent:"center",cursor:p.image_url?"pointer":"default",flexShrink:0}} onClick={()=>p.image_url&&setPreviewImg(p.image_url)}>
                      {p.image_url ? <img src={p.image_url} alt={p.name} style={{width:"100%",height:"100%",objectFit:"cover"}} /> : <Package style={{width:16,height:16,color:"#d1d5db"}} />}
                    </div>
                  </td>
                  <td style={{padding:"10px 8px"}}>
                    <p style={{fontWeight:700,color:"white",margin:0}}>{p.name}</p>
                    <p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{p.brand}</p>
                  </td>
                  <td style={{padding:"10px 8px",fontFamily:"monospace",fontSize:11,color:"rgba(255,255,255,0.4)"}}>{p.sku}</td>
                  <td style={{padding:"10px 8px"}}><span style={{background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.4)",padding:"2px 8px",borderRadius:20,fontSize:10,textTransform:"capitalize"}}>{p.category}</span></td>
                  <td style={{padding:"10px 8px",textAlign:"right",color:"rgba(255,255,255,0.35)"}}>Rs.{p.buying_price}</td>
                  <td style={{padding:"10px 8px",textAlign:"right",fontWeight:700,color:"white"}}>Rs.{p.selling_price}</td>
                  <td style={{padding:"10px 8px",textAlign:"right",color:"rgba(255,255,255,0.4)"}}>{p.total_stock}</td>
                  <td style={{padding:"10px 8px",textAlign:"right",color:"#2563eb",fontWeight:600}}>{p.sold_quantity}</td>
                  <td style={{padding:"10px 8px",textAlign:"right"}}>
                    <span style={{fontWeight:800,color:p.available_stock<=p.low_stock_alert?"#b91c1c":"#15803d",fontSize:13}}>{p.available_stock}</span>
                    {p.available_stock<=p.low_stock_alert && <AlertTriangle style={{width:11,height:11,color:"#f59e0b",display:"inline",marginLeft:4}} />}
                  </td>
                  <td style={{padding:"10px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>
                      <button onClick={()=>setStockProduct(p)} title="Add Stock" style={{width:28,height:28,borderRadius:7,border:"0.5px solid rgba(255,255,255,0.1)",background:"#111120",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#2563eb"}}><PlusCircle style={{width:14,height:14}} /></button>
                      <button onClick={()=>setCameraProduct(p)} title="Add Photo" style={{width:28,height:28,borderRadius:7,border:"0.5px solid rgba(255,255,255,0.1)",background:"#111120",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#a16207"}}><Camera style={{width:14,height:14}} /></button>
                      {p.image_url && <button onClick={()=>setPreviewImg(p.image_url)} title="View Photo" style={{width:28,height:28,borderRadius:7,border:"0.5px solid rgba(255,255,255,0.1)",background:"#111120",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#7c3aed"}}><Eye style={{width:14,height:14}} /></button>}
                      {user?.role==="owner" && <button onClick={()=>handleDelete(p.id,p.name)} title="Deactivate" style={{width:28,height:28,borderRadius:7,border:"0.5px solid #fee2e2",background:"#fff5f5",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#b91c1c"}}><Trash2 style={{width:14,height:14}} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image Preview */}
      {previewImg && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setPreviewImg(null)}>
          <img src={previewImg} alt="preview" style={{maxWidth:"90vw",maxHeight:"90vh",borderRadius:12,objectFit:"contain"}} />
          <button onClick={()=>setPreviewImg(null)} style={{position:"absolute",top:20,right:20,width:40,height:40,borderRadius:"50%",background:"#111120",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><X style={{width:20,height:20}} /></button>
        </div>
      )}

      {showAdd && <AddProductModal onClose={()=>setShowAdd(false)} onSave={()=>{setShowAdd(false);load();}} />}
      {stockProduct && <AddStockModal product={stockProduct} onClose={()=>setStockProduct(null)} onSave={()=>{setStockProduct(null);load();}} />}
      {cameraProduct && <CameraModal productId={cameraProduct.id} productName={cameraProduct.name} onClose={()=>setCameraProduct(null)} onUploaded={()=>load()} />}
    </div>
  );
}