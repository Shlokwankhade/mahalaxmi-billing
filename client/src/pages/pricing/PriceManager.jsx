import { useEffect, useState } from "react";
import { priceAPI, customerAPI } from "../../services/api";
import { Search, Save, RotateCcw, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";

export default function PriceManager() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerPrices, setCustomerPrices] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [tab, setTab] = useState("global");

  useEffect(() => {
    Promise.all([priceAPI.getGlobal(), customerAPI.getAll()])
      .then(([p, c]) => { setProducts(p.data.data||[]); setCustomers(c.data.data||[]); })
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      priceAPI.getCustomer(selectedCustomer.id)
        .then(r => setCustomerPrices(r.data.data||[]))
        .catch(() => toast.error("Failed to load customer prices"));
    }
  }, [selectedCustomer]);

  const updateGlobalPrice = async (productId, field, value) => {
    setSavingId(productId);
    try {
      await priceAPI.updateGlobal(productId, { [field]: +value });
      setProducts(p => p.map(prod => prod.id===productId ? {...prod,[field]:+value} : prod));
      toast.success("Price updated!");
    } catch { toast.error("Failed to update"); }
    finally { setSavingId(null); }
  };

  const setCustomerPrice = async (productId, price) => {
    if (!selectedCustomer) return;
    setSavingId(productId);
    try {
      if (!price || price == 0) {
        await priceAPI.removeCustomer(selectedCustomer.id, productId);
        setCustomerPrices(p => p.filter(cp => cp.id!==productId));
        toast.success("Reverted to global price");
      } else {
        await priceAPI.setCustomer({ customer_id: selectedCustomer.id, product_id: productId, custom_price: +price });
        setCustomerPrices(prev => prev.map(p => p.id===productId ? {...p, custom_price:+price, has_custom:true} : p));
        toast.success("Custom price saved!");
      }
    } catch { toast.error("Failed"); }
    finally { setSavingId(null); }
  };

  const filtered = (tab==="global" ? products : customerPrices).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{padding:24,maxWidth:1100,fontFamily:"Inter,system-ui,sans-serif",background:"#0a0a12",minHeight:"100%",color:"white"}}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>Price Manager</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>Set global prices or custom prices per shop</p>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:4,marginBottom:20,background:"#f3f4f6",borderRadius:10,padding:4,width:"fit-content"}}>
        {["global","custom"].map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{padding:"7px 20px",borderRadius:7,border:"none",fontSize:12,fontWeight:600,cursor:"pointer",transition:"all 0.15s",background:tab===t?"white":"transparent",color:tab===t?"#111827":"#9ca3af",boxShadow:tab===t?"0 1px 3px rgba(0,0,0,0.1)":"none"}}>
            {t==="global" ? "Global Prices" : "Per-Shop Prices"}
          </button>
        ))}
      </div>

      {/* Customer selector for custom tab */}
      {tab==="custom" && (
        <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:16,marginBottom:16}}>
          <p style={{fontSize:13,fontWeight:700,color:"white",marginBottom:10}}>Select Shop</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {customers.map(c => (
              <button key={c.id} onClick={()=>setSelectedCustomer(c)} style={{padding:"7px 14px",borderRadius:8,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",transition:"all 0.15s",background:selectedCustomer?.id===c.id?"#e85d24":"white",color:selectedCustomer?.id===c.id?"white":"#374151",borderColor:selectedCustomer?.id===c.id?"#e85d24":"#e5e7eb"}}>
                {c.shop_name||c.name}
              </button>
            ))}
          </div>
          {selectedCustomer && (
            <div style={{marginTop:10,padding:"8px 12px",background:"#fff7f3",borderRadius:8,border:"0.5px solid #fed7aa",fontSize:11,color:"#c2410c"}}>
              Setting custom prices for: <strong>{selectedCustomer.shop_name||selectedCustomer.name}</strong> · {selectedCustomer.phone}
            </div>
          )}
        </div>
      )}

      {/* Search */}
      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:12,marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
        <Search style={{width:16,height:16,color:"rgba(255,255,255,0.35)",flexShrink:0}} />
        <input style={{flex:1,border:"none",outline:"none",fontSize:13,color:"white"}} placeholder="Search products by name or SKU..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
          <thead>
            <tr style={{background:"rgba(255,255,255,0.03)",borderBottom:"0.5px solid #f0f0f0"}}>
              <th style={{padding:"10px 16px",textAlign:"left",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.05em"}}>Product</th>
              <th style={{padding:"10px 8px",textAlign:"left",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>SKU</th>
              <th style={{padding:"10px 8px",textAlign:"left",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Category</th>
              <th style={{padding:"10px 8px",textAlign:"right",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Buying Price</th>
              <th style={{padding:"10px 8px",textAlign:"right",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>{tab==="global"?"Selling Price":"Global Price"}</th>
              {tab==="custom" && <th style={{padding:"10px 8px",textAlign:"right",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Custom Price</th>}
              <th style={{padding:"10px 8px",textAlign:"right",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Margin</th>
              {tab==="global" && <th style={{padding:"10px 16px",textAlign:"center",fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={7} style={{textAlign:"center",padding:32,color:"rgba(255,255,255,0.35)"}}>Loading...</td></tr>
            : filtered.length===0 ? <tr><td colSpan={7} style={{textAlign:"center",padding:32,color:"rgba(255,255,255,0.35)"}}>No products found</td></tr>
            : filtered.map(p => {
              const buyPrice = p.buying_price;
              const sellPrice = tab==="global" ? p.selling_price : (p.effective_price||p.selling_price);
              const margin = sellPrice - buyPrice;
              const marginPct = buyPrice > 0 ? ((margin/buyPrice)*100).toFixed(0) : 0;
              return (
                <tr key={p.id} style={{borderBottom:"0.5px solid #f9fafb"}}>
                  <td style={{padding:"10px 16px"}}>
                    <div style={{fontWeight:600,color:"white"}}>{p.name}</div>
                    <div style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>{p.brand}</div>
                  </td>
                  <td style={{padding:"10px 8px",fontFamily:"monospace",fontSize:10,color:"#6b7280"}}>{p.sku}</td>
                  <td style={{padding:"10px 8px"}}><span style={{background:"#f3f4f6",color:"#6b7280",padding:"2px 8px",borderRadius:20,fontSize:10,textTransform:"capitalize"}}>{p.category}</span></td>
                  <td style={{padding:"10px 8px",textAlign:"right",color:"rgba(255,255,255,0.35)"}}>
                    {tab==="global" ? (
                      <input type="number" defaultValue={buyPrice} onBlur={e=>updateGlobalPrice(p.id,"buying_price",e.target.value)}
                        style={{width:80,border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:6,padding:"4px 8px",textAlign:"right",fontSize:11,outline:"none"}} />
                    ) : <span>Rs.{buyPrice}</span>}
                  </td>
                  <td style={{padding:"10px 8px",textAlign:"right"}}>
                    {tab==="global" ? (
                      <input type="number" defaultValue={p.selling_price} onBlur={e=>updateGlobalPrice(p.id,"selling_price",e.target.value)}
                        style={{width:80,border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:6,padding:"4px 8px",textAlign:"right",fontSize:11,fontWeight:600,outline:"none",color:"white"}} />
                    ) : <span style={{fontWeight:600}}>Rs.{p.selling_price}</span>}
                  </td>
                  {tab==="custom" && (
                    <td style={{padding:"10px 8px",textAlign:"right"}}>
                      <input type="number" placeholder={String(p.selling_price)} defaultValue={p.custom_price||""}
                        onBlur={e=>setCustomerPrice(p.id, e.target.value)}
                        style={{width:90,border:"0.5px solid",borderColor:p.has_custom?"#16a34a":"#e5e7eb",borderRadius:6,padding:"4px 8px",textAlign:"right",fontSize:11,fontWeight:600,outline:"none",color:p.has_custom?"#15803d":"#111827",background:p.has_custom?"#f0fdf4":"white"}} />
                    </td>
                  )}
                  <td style={{padding:"10px 8px",textAlign:"right"}}>
                    <span style={{background:marginPct>20?"#dcfce7":"#fef9c3",color:marginPct>20?"#15803d":"#a16207",padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:700}}>
                      {marginPct}%
                    </span>
                  </td>
                  {tab==="global" && (
                    <td style={{padding:"10px 16px",textAlign:"center"}}>
                      {savingId===p.id ? (
                        <div style={{width:14,height:14,border:"2px solid #e85d24",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite",margin:"0 auto"}} />
                      ) : <TrendingUp style={{width:14,height:14,color:"#22c55e",margin:"0 auto"}} />}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}