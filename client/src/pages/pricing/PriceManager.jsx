import { useEffect, useState } from "react";
import { priceAPI, customerAPI } from "../../services/api";
import { Search, TrendingUp, Check } from "lucide-react";
import useThemeStore from "../../store/themeStore";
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
  const { theme } = useThemeStore();
  const dk = theme === "dark";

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
        .catch(() => toast.error("Failed to load prices"));
    }
  }, [selectedCustomer]);

  const updateGlobalPrice = async (productId, field, value) => {
    setSavingId(productId + field);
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
      if (!price || +price === 0) {
        await priceAPI.removeCustomer(selectedCustomer.id, productId);
        setCustomerPrices(p => p.map(cp => cp.id===productId ? {...cp,custom_price:null,has_custom:false} : cp));
        toast.success("Reverted to global price");
      } else {
        await priceAPI.setCustomer({ customer_id:selectedCustomer.id, product_id:productId, custom_price:+price });
        setCustomerPrices(prev => prev.map(p => p.id===productId ? {...p,custom_price:+price,has_custom:true} : p));
        toast.success("Custom price saved!");
      }
    } catch { toast.error("Failed"); }
    finally { setSavingId(null); }
  };

  const filtered = (tab==="global" ? products : customerPrices)
    .filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()));

  // Styles that adapt to theme
  const tabBg    = dk ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
  const tabActive= dk ? "#1a1a28" : "#ffffff";
  const tabTxtA  = dk ? "white" : "#111118";
  const tabTxt   = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const inputStyle= {
    border: `0.5px solid var(--border-md)`,
    borderRadius: 7,
    padding: "5px 10px",
    textAlign: "right",
    fontSize: 12,
    outline: "none",
    background: "var(--bg-input)",
    color: "var(--text)",
    fontFamily: "inherit",
    width: 90,
    fontWeight: 600,
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ padding:24, minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        .pm-input:focus { border-color:var(--brand) !important; box-shadow:0 0 0 2px var(--brand-bg) !important; }
        .pm-row:hover { background:var(--bg-hover) !important; }
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>

      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20,fontWeight:800,color:"var(--text)",margin:0 }}>Price Manager</h1>
        <p style={{ fontSize:12,color:"var(--text-muted)",margin:"4px 0 0" }}>Set global prices or custom prices per shop</p>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex",gap:4,marginBottom:20,background:tabBg,borderRadius:11,padding:4,width:"fit-content" }}>
        {["global","custom"].map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ padding:"8px 22px",borderRadius:8,border:"none",fontSize:12,fontWeight:700,cursor:"pointer",transition:"all 0.15s",background:tab===t?tabActive:tabBg,color:tab===t?tabTxtA:tabTxt,boxShadow:tab===t?dk?"0 1px 6px rgba(0,0,0,0.4)":"0 1px 6px rgba(0,0,0,0.1)":"none",fontFamily:"inherit" }}>
            {t==="global" ? "Global Prices" : "Per-Shop Prices"}
          </button>
        ))}
      </div>

      {/* Customer selector */}
      {tab==="custom" && (
        <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:18,marginBottom:16 }}>
          <p style={{ fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:12 }}>Select Shop</p>
          <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
            {customers.map(c => (
              <button key={c.id} onClick={()=>setSelectedCustomer(c)} style={{ padding:"7px 16px",borderRadius:9,border:"0.5px solid",fontSize:12,fontWeight:600,cursor:"pointer",transition:"all 0.15s",fontFamily:"inherit",background:selectedCustomer?.id===c.id?"#e85d24":"var(--bg-hover)",color:selectedCustomer?.id===c.id?"white":"var(--text-sub)",borderColor:selectedCustomer?.id===c.id?"#e85d24":"var(--border-md)" }}>
                {c.shop_name||c.name}
              </button>
            ))}
          </div>
          {selectedCustomer && (
            <div style={{ marginTop:12,padding:"8px 14px",background:"var(--brand-bg)",borderRadius:9,border:"0.5px solid var(--brand-border)",fontSize:12,color:"var(--brand)" }}>
              Setting custom prices for: <strong>{selectedCustomer.shop_name||selectedCustomer.name}</strong> · {selectedCustomer.phone}
            </div>
          )}
        </div>
      )}

      {/* Search */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center" }}>
        <Search style={{ width:15,height:15,color:"var(--text-muted)",flexShrink:0 }} />
        <input style={{ flex:1,border:"none",outline:"none",fontSize:13,background:"transparent",color:"var(--text)",fontFamily:"inherit" }} placeholder="Search products by name or SKU..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,overflow:"hidden" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
          <thead>
            <tr style={{ background:"var(--bg-panel)",borderBottom:"0.5px solid var(--border)" }}>
              <th style={{ padding:"11px 16px",textAlign:"left",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Product</th>
              <th style={{ padding:"11px 8px",textAlign:"left",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>SKU</th>
              <th style={{ padding:"11px 8px",textAlign:"left",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Category</th>
              <th style={{ padding:"11px 8px",textAlign:"right",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Buying Price</th>
              <th style={{ padding:"11px 8px",textAlign:"right",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>{tab==="global"?"Selling Price":"Global Price"}</th>
              {tab==="custom" && <th style={{ padding:"11px 8px",textAlign:"right",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Custom Price</th>}
              <th style={{ padding:"11px 8px",textAlign:"right",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Margin</th>
              {tab==="global" && <th style={{ padding:"11px 16px",textAlign:"center",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em" }}>Status</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign:"center",padding:48,color:"var(--text-muted)" }}>
                <div style={{ width:28,height:28,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto 8px" }} />
                Loading products...
              </td></tr>
            ) : filtered.length===0 ? (
              <tr><td colSpan={7} style={{ textAlign:"center",padding:48,color:"var(--text-muted)",fontSize:13 }}>
                {tab==="custom" && !selectedCustomer ? "Select a shop to set custom prices" : "No products found"}
              </td></tr>
            ) : filtered.map((p,i) => {
              const buyPrice  = +p.buying_price;
              const sellPrice = tab==="global" ? +p.selling_price : +(p.effective_price||p.selling_price);
              const margin    = sellPrice - buyPrice;
              const marginPct = buyPrice > 0 ? ((margin/buyPrice)*100).toFixed(0) : 0;
              const marginColor = +marginPct>=30?"var(--success)":+marginPct>=15?"var(--warning)":"var(--danger)";
              const marginBg    = +marginPct>=30?"var(--success-bg)":+marginPct>=15?"var(--warning-bg)":"var(--danger-bg)";
              return (
                <tr key={p.id} className="pm-row" style={{ borderBottom:"0.5px solid var(--border)",transition:"background 0.15s",animation:`fadeUp 0.3s ease ${i*0.03}s both` }}>
                  <td style={{ padding:"12px 16px" }}>
                    <p style={{ fontWeight:700,color:"var(--text)",margin:0,fontSize:13 }}>{p.name}</p>
                    <p style={{ fontSize:10,color:"var(--text-muted)",margin:"2px 0 0" }}>{p.brand}</p>
                  </td>
                  <td style={{ padding:"12px 8px",fontFamily:"monospace",fontSize:11,color:"var(--text-muted)" }}>{p.sku}</td>
                  <td style={{ padding:"12px 8px" }}>
                    <span style={{ background:"var(--bg-hover)",color:"var(--text-sub)",padding:"3px 10px",borderRadius:20,fontSize:10,textTransform:"capitalize",fontWeight:600,border:"0.5px solid var(--border-md)" }}>{p.category}</span>
                  </td>
                  <td style={{ padding:"12px 8px",textAlign:"right" }}>
                    {tab==="global" ? (
                      <input type="number" defaultValue={buyPrice} className="pm-input"
                        style={{ ...inputStyle }}
                        onBlur={e=>updateGlobalPrice(p.id,"buying_price",e.target.value)} />
                    ) : <span style={{ color:"var(--text-muted)",fontSize:12 }}>Rs.{buyPrice}</span>}
                  </td>
                  <td style={{ padding:"12px 8px",textAlign:"right" }}>
                    {tab==="global" ? (
                      <input type="number" defaultValue={p.selling_price} className="pm-input"
                        style={{ ...inputStyle,color:"var(--text)",fontWeight:700 }}
                        onBlur={e=>updateGlobalPrice(p.id,"selling_price",e.target.value)} />
                    ) : <span style={{ color:"var(--text-sub)",fontWeight:600,fontSize:12 }}>Rs.{p.selling_price}</span>}
                  </td>
                  {tab==="custom" && (
                    <td style={{ padding:"12px 8px",textAlign:"right" }}>
                      <input type="number" placeholder={String(p.selling_price)} defaultValue={p.custom_price||""} className="pm-input"
                        style={{ ...inputStyle,borderColor:p.has_custom?"var(--success)":"var(--border-md)",color:p.has_custom?"var(--success)":"var(--text)",background:p.has_custom?"var(--success-bg)":"var(--bg-input)" }}
                        onBlur={e=>setCustomerPrice(p.id,e.target.value)} />
                    </td>
                  )}
                  <td style={{ padding:"12px 8px",textAlign:"right" }}>
                    <span style={{ background:marginBg,color:marginColor,padding:"3px 10px",borderRadius:20,fontSize:10,fontWeight:800,border:`0.5px solid ${marginColor}33` }}>{marginPct}%</span>
                  </td>
                  {tab==="global" && (
                    <td style={{ padding:"12px 16px",textAlign:"center" }}>
                      {savingId===p.id+"buying_price"||savingId===p.id+"selling_price" ? (
                        <div style={{ width:14,height:14,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite",margin:"0 auto" }} />
                      ) : <TrendingUp style={{ width:14,height:14,color:"var(--success)",margin:"0 auto",display:"block" }} />}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}