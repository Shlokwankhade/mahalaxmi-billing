import { useEffect, useState } from "react";
import { Save, Search, Users } from "lucide-react";
import { productAPI, customerAPI, priceAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function PriceManager() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customPrices, setCustomPrices] = useState({});
  const [globalEdits, setGlobalEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("global");
  const [search, setSearch] = useState("");
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => {
    Promise.all([productAPI.getAll(), customerAPI.getAll()])
      .then(([p, c]) => {
        setProducts(p.data.data || []);
        setCustomers(c.data.data || []);
      })
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedCustomer) return;
    priceAPI.getCustomer(selectedCustomer.id)
      .then(r => {
        const map = {};
        (r.data.data || []).forEach(p => {
          if (p.id && p.custom_price) map[p.id] = p.custom_price;
        });
        setCustomPrices(map);
      })
      .catch(() => setCustomPrices({}));
  }, [selectedCustomer]);

  const saveGlobalPrices = async () => {
    const edits = Object.entries(globalEdits);
    if (!edits.length) return toast("No changes to save");
    setSaving(true);
    try {
      await Promise.all(edits.map(([id, price]) => productAPI.update(id, { selling_price: +price })));
      toast.success("Global prices updated!");
      setGlobalEdits({});
      const res = await productAPI.getAll();
      setProducts(res.data.data || []);
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const saveCustomPrices = async () => {
    if (!selectedCustomer) return;
    setSaving(true);
    try {
      const entries = Object.entries(customPrices).filter(([pid, price]) => pid && pid !== "undefined" && price);
      if (!entries.length) return toast("No prices to save");
      await Promise.all(
        entries.map(([product_id, custom_price]) =>
          priceAPI.setCustomer({ customer_id: selectedCustomer.id, product_id, custom_price: +custom_price })
        )
      );
      toast.success("Custom prices saved!");
    } catch(e) {
      toast.error(e.response?.data?.message || "Failed to save");
    } finally { setSaving(false); }
  };

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const ibg = dk ? "rgba(255,255,255,0.04)" : "#f9f9f9";

  const marginColor = (buy, sell) => {
    if (!buy || !sell) return mc;
    const m = ((sell - buy) / sell) * 100;
    return m >= 20 ? "#22c55e" : m >= 10 ? "#fbbf24" : "#f87171";
  };

  const filteredProds = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ width:28, height:28, border:"2px solid rgba(232,93,36,0.3)", borderTopColor:"#e85d24", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <div style={{ marginBottom:14 }}>
        <h1 style={{ fontSize:isMobile?18:20, fontWeight:800, color:tc, margin:0 }}>Price Manager</h1>
        <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>Set global and per-shop custom prices</p>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:14, background:dk?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)", borderRadius:12, padding:4 }}>
        {[["global","Global Prices"],["custom","Shop Prices"]].map(([val,label])=>(
          <button key={val} onClick={()=>setTab(val)}
            style={{ flex:1, padding:"10px", borderRadius:10, border:"none", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s",
              background:tab===val?"#e85d24":"transparent",
              color:tab===val?"white":mc }}>
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ display:"flex", alignItems:"center", gap:10, background:cbg, border:`0.5px solid ${cbr}`, borderRadius:12, padding:"10px 14px", marginBottom:12 }}>
        <Search style={{ width:15, height:15, color:mc, flexShrink:0 }} />
        <input style={{ flex:1, border:"none", outline:"none", fontSize:14, background:"transparent", color:tc, fontFamily:"inherit" }}
          placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* GLOBAL TAB */}
      {tab === "global" && (
        <>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:72 }}>
            {filteredProds.map((p,i) => {
              const curSell = globalEdits[p.id] !== undefined ? globalEdits[p.id] : p.selling_price;
              const margin  = p.buying_price > 0 ? (((curSell - p.buying_price) / curSell) * 100).toFixed(0) : null;
              return (
                <div key={p.id} style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:"14px 16px", animation:`fadeUp 0.2s ease ${Math.min(i*0.03,0.2)}s both` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</p>
                      <div style={{ display:"flex", gap:8, marginTop:3 }}>
                        <span style={{ fontSize:10, color:mc, fontFamily:"monospace" }}>{p.sku}</span>
                        <span style={{ fontSize:10, color:mc }}>Buy: Rs.{p.buying_price}</span>
                        {margin && <span style={{ fontSize:10, fontWeight:700, color:marginColor(p.buying_price, curSell) }}>Margin: {margin}%</span>}
                      </div>
                    </div>
                    <div style={{ flexShrink:0, marginLeft:12 }}>
                      <p style={{ fontSize:9, color:mc, margin:"0 0 4px", textAlign:"right", textTransform:"uppercase", fontWeight:600 }}>Sell Price</p>
                      <div style={{ position:"relative" }}>
                        <span style={{ position:"absolute", left:8, top:"50%", transform:"translateY(-50%)", fontSize:11, color:mc }}>Rs.</span>
                        <input type="number" value={curSell}
                          onChange={e => setGlobalEdits(prev => ({ ...prev, [p.id]: e.target.value }))}
                          style={{ width:88, background:ibg, border:`0.5px solid ${cbr}`, borderRadius:9, padding:"8px 8px 8px 26px", fontSize:14, fontWeight:700, color:tc, outline:"none", fontFamily:"inherit", textAlign:"right" }} />
                      </div>
                    </div>
                  </div>
                  {margin && (
                    <div style={{ height:3, background:cbr, borderRadius:2 }}>
                      <div style={{ height:3, borderRadius:2, background:marginColor(p.buying_price, curSell), width:Math.min(100, Math.max(0, +margin)) + "%", transition:"width 0.4s ease" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {Object.keys(globalEdits).length > 0 && (
            <button onClick={saveGlobalPrices} disabled={saving}
              style={{ position:"fixed", bottom:isMobile?70:20, left:isMobile?12:24, right:isMobile?12:"auto", padding:"14px 24px", background:"#e85d24", color:"white", border:"none", borderRadius:14, fontSize:15, fontWeight:800, cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, boxShadow:"0 8px 24px rgba(232,93,36,0.3)", zIndex:50, minWidth:isMobile?"auto":240 }}>
              <Save style={{ width:18, height:18 }}/> {saving ? "Saving..." : `Save ${Object.keys(globalEdits).length} Changes`}
            </button>
          )}
        </>
      )}

      {/* CUSTOM TAB */}
      {tab === "custom" && (
        <>
          <p style={{ fontSize:12, fontWeight:600, color:mc, marginBottom:8 }}>Select Shop</p>
          <div style={{ display:"flex", gap:8, overflowX:"auto", WebkitOverflowScrolling:"touch", paddingBottom:8, marginBottom:12 }}>
            {customers.map(c => (
              <button key={c.id} onClick={() => setSelectedCustomer(c)}
                style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, padding:"10px 14px", borderRadius:12,
                  border:`0.5px solid ${selectedCustomer?.id === c.id ? "#e85d24" : cbr}`,
                  background:selectedCustomer?.id === c.id ? "rgba(232,93,36,0.1)" : "transparent",
                  cursor:"pointer", fontFamily:"inherit", flexShrink:0, minWidth:80 }}>
                <div style={{ width:38, height:38, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:800, color:"white" }}>
                  {(c.shop_name || c.name)?.[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize:10, fontWeight:600, color:selectedCustomer?.id === c.id ? "#e85d24" : mc, textAlign:"center", maxWidth:72, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                  {c.shop_name || c.name}
                </span>
              </button>
            ))}
          </div>

          {!selectedCustomer ? (
            <div style={{ textAlign:"center", padding:48, color:mc, background:cbg, borderRadius:14, border:`0.5px solid ${cbr}` }}>
              <Users style={{ width:40, height:40, margin:"0 auto 12px", display:"block", opacity:0.3 }}/>
              <p style={{ fontSize:14, color:tc, margin:"0 0 4px" }}>Select a shop above</p>
              <p style={{ fontSize:12, color:mc, margin:0 }}>Set custom prices for each shop</p>
            </div>
          ) : (
            <>
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:72 }}>
                {filteredProds.map(p => (
                  <div key={p.id} style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:"14px 16px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</p>
                        <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>Global: Rs.{p.selling_price}</p>
                      </div>
                      <div style={{ flexShrink:0, marginLeft:12 }}>
                        <p style={{ fontSize:9, color:mc, margin:"0 0 4px", textAlign:"right", textTransform:"uppercase", fontWeight:600 }}>Custom Price</p>
                        <div style={{ position:"relative" }}>
                          <span style={{ position:"absolute", left:8, top:"50%", transform:"translateY(-50%)", fontSize:11, color:mc }}>Rs.</span>
                          <input type="number"
                            value={customPrices[p.id] !== undefined ? customPrices[p.id] : p.selling_price}
                            onChange={e => setCustomPrices(prev => ({ ...prev, [p.id]: e.target.value }))}
                            style={{ width:88, background:ibg, border:`0.5px solid ${cbr}`, borderRadius:9, padding:"8px 8px 8px 26px", fontSize:14, fontWeight:700, color:tc, outline:"none", fontFamily:"inherit", textAlign:"right" }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={saveCustomPrices} disabled={saving}
                style={{ position:"fixed", bottom:isMobile?70:20, left:isMobile?12:24, right:isMobile?12:"auto", padding:"14px 24px", background:"#a78bfa", color:"white", border:"none", borderRadius:14, fontSize:15, fontWeight:800, cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, boxShadow:"0 8px 24px rgba(167,139,250,0.3)", zIndex:50 }}>
                <Save style={{ width:18, height:18 }}/> {saving ? "Saving..." : `Save Prices for ${selectedCustomer.shop_name || selectedCustomer.name}`}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}