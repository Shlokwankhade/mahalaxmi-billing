import { useEffect, useState } from "react";
import { analyticsAPI } from "../../services/api";
import { TrendingUp, IndianRupee, Package, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function Analytics() {
  const [stats,   setStats]   = useState(null);
  const [chart,   setChart]   = useState(null);
  const [topProd, setTopProd] = useState([]);
  const [cats,    setCats]    = useState([]);
  const [shops,   setShops]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState("overview");
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  useEffect(() => {
    (async () => {
      try {
        const [s, c, tp, sh] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getRevenueChart(),
          analyticsAPI.getTopProducts(),
          analyticsAPI.getShopSales(),
        ]);
        setStats(s.data.data);
        setChart(c.data.data);
        setTopProd(tp.data.data || []);
        setShops(sh.data.data || []);

        if (analyticsAPI.getCategoryBreakdown) {
          const cat = await analyticsAPI.getCategoryBreakdown();
          setCats(cat.data.data || []);
        }
      } catch(e) {
        toast.error("Failed to load analytics");
      } finally { setLoading(false); }
    })();
  }, []);

  const tc  = dk ? "white"                  : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const sc  = dk ? "rgba(255,255,255,0.25)" : "#9999b8";
  const cbg = dk ? "#111120"                : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const pbg = dk ? "rgba(255,255,255,0.04)" : "#f9f9f9";
  const hbg = dk ? "rgba(255,255,255,0.04)" : "#f4f4f8";

  const growth = stats?.lastMonthRev > 0
    ? (((stats.monthRevenue - stats.lastMonthRev) / stats.lastMonthRev) * 100).toFixed(1)
    : null;

  const COLORS = ["#e85d24","#f97316","#fbbf24","#22c55e","#60a5fa","#a78bfa","#f472b6","#34d399"];

  const tabBtn = (t, label) => (
    <button onClick={()=>setTab(t)} style={{ padding:"8px 18px",border:"none",borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",background:tab===t?"#e85d24":"transparent",color:tab===t?"white":mc }}>
      {label}
    </button>
  );

  if (loading) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",height:"80vh",gap:12,fontFamily:"Inter,system-ui,sans-serif" }}>
      <div style={{ width:28,height:28,border:"2px solid rgba(232,93,36,0.3)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite" }} />
      <span style={{ color:mc,fontSize:14 }}>Loading analytics...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ padding:window.innerWidth<768?"12px 12px 80px":24,background:"var(--bg)",minHeight:"100%",fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:tc,margin:0 }}>Analytics & Reports</h1>
          <p style={{ fontSize:12,color:mc,margin:"4px 0 0" }}>Sales data, product performance and shop-wise breakdown</p>
        </div>
        <div style={{ display:"flex",gap:4,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:2,overflowX:"auto",WebkitOverflowScrolling:"touch" }}>
          {tabBtn("overview","📊 Overview")}
          {tabBtn("products","📦 Products")}
          {tabBtn("shops","🏪 Shops")}
          {tabBtn("help","❓ How It Works")}
        </div>
      </div>

      {/* OVERVIEW */}
      {tab==="overview" && (
        <>
          {/* Top stat cards */}
          <div style={{ display:"grid",gridTemplateColumns:window.innerWidth<768?"1fr 1fr":"repeat(4,1fr)",gap:window.innerWidth<768?8:10,marginBottom:12 }}>
            {[
              { label:"Total Revenue",    value:`Rs.${(stats?.totalRevenue||0).toLocaleString("en-IN")}`,    color:"#e85d24", icon:IndianRupee   },
              { label:"This Month",       value:`Rs.${(stats?.monthRevenue||0).toLocaleString("en-IN")}`,   color:"#22c55e", icon:TrendingUp    },
              { label:"Total Collected",  value:`Rs.${(stats?.totalCollected||0).toLocaleString("en-IN")}`, color:"#60a5fa", icon:IndianRupee   },
              { label:"Pending Due",      value:`Rs.${(stats?.pendingDue||0).toLocaleString("en-IN")}`,     color:"#f87171", icon:AlertTriangle },
            ].map(({ label,value,color,icon:Icon },i) => (
              <div key={label} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:16,animation:`fadeUp 0.3s ease ${i*0.06}s both` }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
                  <div style={{ width:36,height:36,background:`${color}20`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <Icon style={{ width:17,height:17,color }} />
                  </div>
                  {label==="This Month" && growth && (
                    <span style={{ fontSize:10,fontWeight:700,color:+growth>=0?"#22c55e":"#f87171",display:"flex",alignItems:"center",gap:2 }}>
                      {+growth>=0?<ArrowUp style={{ width:10,height:10 }}/>:<ArrowDown style={{ width:10,height:10 }}/>}{Math.abs(+growth)}%
                    </span>
                  )}
                </div>
                <p style={{ fontSize:10,color:mc,margin:0 }}>{label}</p>
                <p style={{ fontSize:20,fontWeight:900,color,margin:"4px 0 2px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Invoice status row */}
          <div style={{ display:"grid",gridTemplateColumns:window.innerWidth<768?"1fr 1fr":"repeat(4,1fr)",gap:window.innerWidth<768?8:10,marginBottom:12 }}>
            {[
              { label:"Total Invoices",   value:stats?.totalInvoices||0,   color:"#a78bfa" },
              { label:"Paid Invoices",    value:stats?.paidInvoices||0,    color:"#22c55e" },
              { label:"Unpaid Invoices",  value:stats?.unpaidInvoices||0,  color:"#f87171" },
              { label:"Partial Payment",  value:stats?.partialInvoices||0, color:"#fbbf24" },
            ].map(({ label,value,color }) => (
              <div key={label} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:12 }}>
                <div style={{ width:10,height:10,borderRadius:"50%",background:color,flexShrink:0 }} />
                <div>
                  <p style={{ fontSize:9,color:mc,margin:0,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em" }}>{label}</p>
                  <p style={{ fontSize:24,fontWeight:900,color,margin:"3px 0 0" }}>{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Chart + Inventory - chart hidden */}
          <div style={{ display:"grid",gridTemplateColumns:"1fr",gap:window.innerWidth<768?8:12,marginBottom:window.innerWidth<768?8:12,display:'none' }}>
            {/* Revenue Bar Chart */}
            <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:18 }}>
              <p style={{ fontSize:13,fontWeight:700,color:tc,margin:"0 0 16px",display:"none" }}>Monthly Revenue (Last 6 Months)</p>
              {chart?.monthly?.length ? (
                <>
                  <div style={{ display:"flex",alignItems:"flex-end",gap:6,height:120,marginBottom:8 }}>
                    {chart.monthly.map((m,i) => {
                      const max = Math.max(...chart.monthly.map(x=>x.revenue),1);
                      return (
                        <div key={i} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2 }}>
                          <div style={{ width:"100%",display:"flex",gap:2,alignItems:"flex-end",height:100 }}>
                            <div title={`Revenue: Rs.${m.revenue?.toLocaleString("en-IN")}`}
                              style={{ flex:1,height:Math.max(4,(m.revenue/max)*100),background:i===chart.monthly.length-1?"#e85d24":"rgba(232,93,36,0.35)",borderRadius:"3px 3px 0 0",transition:"height 0.8s ease",cursor:"default" }} />
                            <div title={`Collected: Rs.${m.collected?.toLocaleString("en-IN")}`}
                              style={{ flex:1,height:Math.max(4,(m.collected/max)*100),background:i===chart.monthly.length-1?"#22c55e":"rgba(34,197,94,0.3)",borderRadius:"3px 3px 0 0",transition:"height 0.8s ease",cursor:"default" }} />
                          </div>
                          <span style={{ fontSize:9,color:sc }}>{m.month}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display:"flex",gap:16,justifyContent:"center" }}>
                    {[["#e85d24","Revenue"],["#22c55e","Collected"]].map(([color,label])=>(
                      <div key={label} style={{ display:"flex",alignItems:"center",gap:5 }}>
                        <div style={{ width:10,height:10,background:color,borderRadius:2 }} />
                        <span style={{ fontSize:10,color:mc }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : <div style={{ textAlign:"center",padding:32,color:mc }}>Create invoices to see revenue chart</div>}
            </div>

            {/* Inventory summary */}
            <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:18 }}>
              <p style={{ fontSize:13,fontWeight:700,color:tc,margin:"0 0 12px" }}>Inventory Summary</p>
              {[
                { label:"Total Products",   value:stats?.totalProducts||0,                                                                             color:"#60a5fa" },
                { label:"Stock Value",      value:`Rs.${(stats?.totalStockValue||0).toLocaleString("en-IN")}`,                                         color:"#22c55e" },
                { label:"Retail Value",     value:`Rs.${(stats?.totalRetailValue||0).toLocaleString("en-IN")}`,                                        color:"#a78bfa" },
                { label:"Potential Profit", value:`Rs.${((stats?.totalRetailValue||0)-(stats?.totalStockValue||0)).toLocaleString("en-IN")}`,           color:"#e85d24" },
                { label:"Low Stock Items",  value:stats?.lowStockCount||0,                                                                              color:"#fbbf24" },
                { label:"Out of Stock",     value:stats?.outOfStock||0,                                                                                 color:"#f87171" },
              ].map(({ label,value,color })=>(
                <div key={label} style={{ display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`0.5px solid ${cbr}` }}>
                  <span style={{ fontSize:12,color:mc }}>{label}</span>
                  <span style={{ fontSize:12,fontWeight:700,color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Category breakdown */}
          {cats.length>0 && (
            <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:18 }}>
              <p style={{ fontSize:13,fontWeight:700,color:tc,margin:"0 0 14px" }}>Revenue by Category</p>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:8 }}>
                {cats.map((cat,i)=>{
                  const total = cats.reduce((s,c)=>s+c.revenue,0)||1;
                  const pct = ((cat.revenue/total)*100).toFixed(1);
                  return (
                    <div key={cat.category} style={{ background:pbg,border:`0.5px solid ${cbr}`,borderRadius:10,padding:12 }}>
                      <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                        <span style={{ fontSize:11,fontWeight:700,color:tc,textTransform:"capitalize" }}>{cat.category}</span>
                        <span style={{ fontSize:10,fontWeight:700,color:COLORS[i%COLORS.length] }}>{pct}%</span>
                      </div>
                      <div style={{ height:4,background:cbr,borderRadius:2,marginBottom:6 }}>
                        <div style={{ height:4,borderRadius:2,background:COLORS[i%COLORS.length],width:pct+"%" }} />
                      </div>
                      <p style={{ fontSize:11,fontWeight:700,color:COLORS[i%COLORS.length],margin:0 }}>Rs.{cat.revenue.toLocaleString("en-IN")}</p>
                      <p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>{cat.quantity} sold</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* PRODUCTS */}
      {tab==="products" && (
        <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden" }}>
          <div style={{ padding:"14px 18px",borderBottom:`0.5px solid ${cbr}` }}>
            <p style={{ fontSize:14,fontWeight:700,color:tc,margin:0 }}>Top Selling Products</p>
            <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>Ranked by total revenue</p>
          </div>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
            <thead>
              <tr style={{ background:pbg,borderBottom:`0.5px solid ${cbr}` }}>
                {["Rank","Product","Category","Units Sold","Revenue","Est. Profit","Stock","Status"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px",textAlign:["Revenue","Est. Profit"].includes(h)?"right":"left",fontSize:10,fontWeight:700,color:mc,textTransform:"uppercase",letterSpacing:"0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topProd.length===0?(
                <tr><td colSpan={8} style={{ textAlign:"center",padding:48,color:mc }}>No sales yet — create invoices to see product analytics</td></tr>
              ):topProd.map((p,i)=>{
                const profit = (Number(p.selling_price)-Number(p.buying_price))*Number(p.sold_quantity);
                const margin = p.selling_price>0?(((p.selling_price-p.buying_price)/p.selling_price)*100).toFixed(0):0;
                return (
                  <tr key={p.id} style={{ borderBottom:`0.5px solid ${cbr}`,transition:"background 0.15s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=hbg}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ width:24,height:24,borderRadius:"50%",background:i<3?"#e85d24":cbr,color:i<3?"white":mc,fontSize:11,fontWeight:800,display:"inline-flex",alignItems:"center",justifyContent:"center" }}>{i+1}</span>
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0 }}>{p.name}</p>
                      <p style={{ fontSize:10,color:mc,margin:"2px 0 0",fontFamily:"monospace" }}>{p.sku}</p>
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ background:"rgba(232,93,36,0.1)",color:"#e85d24",padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:600,textTransform:"capitalize" }}>{p.category||"—"}</span>
                    </td>
                    <td style={{ padding:"12px 14px",fontWeight:700,color:tc }}>{p.sold_quantity}</td>
                    <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:800,color:"#e85d24" }}>Rs.{Number(p.revenue).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"12px 14px",textAlign:"right" }}>
                      <span style={{ fontWeight:700,color:"#22c55e" }}>Rs.{profit.toLocaleString("en-IN")}</span>
                      <span style={{ fontSize:10,color:mc,marginLeft:4 }}>({margin}%)</span>
                    </td>
                    <td style={{ padding:"12px 14px",color:p.available_stock<=10?"#f87171":p.available_stock<=20?"#fbbf24":"#22c55e",fontWeight:600 }}>{p.available_stock}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ padding:"3px 8px",borderRadius:20,fontSize:10,fontWeight:700,
                        background:p.available_stock===0?"rgba(248,113,113,0.1)":p.available_stock<=10?"rgba(251,191,36,0.1)":"rgba(34,197,94,0.1)",
                        color:p.available_stock===0?"#f87171":p.available_stock<=10?"#fbbf24":"#22c55e" }}>
                        {p.available_stock===0?"Out of Stock":p.available_stock<=10?"Low Stock":"In Stock"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* SHOPS */}
      {tab==="shops" && (
        <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden" }}>
          <div style={{ padding:"14px 18px",borderBottom:`0.5px solid ${cbr}` }}>
            <p style={{ fontSize:14,fontWeight:700,color:tc,margin:0 }}>Shop-wise Sales</p>
            <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>Revenue, collected and pending dues per customer</p>
          </div>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
            <thead>
              <tr style={{ background:pbg,borderBottom:`0.5px solid ${cbr}` }}>
                {["#","Shop","Phone","Invoices","Total Sales","Collected","Pending Due","Status"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px",textAlign:["Total Sales","Collected","Pending Due"].includes(h)?"right":"left",fontSize:10,fontWeight:700,color:mc,textTransform:"uppercase",letterSpacing:"0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shops.length===0?(
                <tr><td colSpan={8} style={{ textAlign:"center",padding:48,color:mc }}>No sales data yet</td></tr>
              ):shops.map((s,i)=>(
                <tr key={s.id} style={{ borderBottom:`0.5px solid ${cbr}`,transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background=hbg}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{ padding:"12px 14px",color:mc,fontWeight:700 }}>{i+1}</td>
                  <td style={{ padding:"12px 14px" }}>
                    <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0 }}>{s.shop}</p>
                    <p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>{s.city||"—"}</p>
                  </td>
                  <td style={{ padding:"12px 14px",fontSize:11,color:mc }}>{s.phone||"—"}</td>
                  <td style={{ padding:"12px 14px",fontWeight:600,color:tc }}>{s.count}</td>
                  <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:800,color:"#e85d24" }}>Rs.{Number(s.total).toLocaleString("en-IN")}</td>
                  <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:"#22c55e" }}>Rs.{Number(s.collected).toLocaleString("en-IN")}</td>
                  <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:s.due>0?"#f87171":"#22c55e" }}>Rs.{Number(s.due).toLocaleString("en-IN")}</td>
                  <td style={{ padding:"12px 14px" }}>
                    <span style={{ padding:"3px 8px",borderRadius:20,fontSize:10,fontWeight:700,
                      background:s.due===0?"rgba(34,197,94,0.1)":s.due>10000?"rgba(248,113,113,0.1)":"rgba(251,191,36,0.1)",
                      color:s.due===0?"#22c55e":s.due>10000?"#f87171":"#fbbf24" }}>
                      {s.due===0?"All Paid":s.due>10000?"High Due":"Partial Due"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* HOW IT WORKS */}
      {tab==="help" && (
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>

          {/* Invoice steps */}
          <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:20 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:16 }}>
              <span style={{ fontSize:24 }}>🧾</span>
              <div>
                <p style={{ fontSize:15,fontWeight:800,color:tc,margin:0 }}>How to Create an Invoice</p>
                <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Complete step by step billing process</p>
              </div>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:10 }}>
              {[
                { n:"1",icon:"👤",title:"Select Customer",    desc:"Go to New Invoice. Search and select the shop. Their custom prices apply automatically." },
                { n:"2",icon:"📦",title:"Add Products",       desc:"Search by name or SKU. Click Add. Use Scan button for barcode camera scanning." },
                { n:"3",icon:"💰",title:"Set Discount/Tax",   desc:"Add discount in Rs. or add GST tax. Grand total calculates automatically." },
                { n:"4",icon:"📄",title:"Create Invoice",     desc:"Click Create Invoice. Number auto-generates MAA-0001 etc. Stock deducted automatically." },
                { n:"5",icon:"⬇️",title:"Download PDF",       desc:"Click PDF to download premium invoice. Share on WhatsApp directly from invoices list." },
                { n:"6",icon:"💳",title:"Record Payment",     desc:"When customer pays — click Pay. Enter amount. Status changes to Paid/Partial auto." },
              ].map(({ n,icon,title,desc })=>(
                <div key={n} style={{ background:pbg,border:`0.5px solid ${cbr}`,borderRadius:10,padding:14 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
                    <div style={{ width:22,height:22,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"white",flexShrink:0 }}>{n}</div>
                    <span style={{ fontSize:16 }}>{icon}</span>
                    <span style={{ fontSize:12,fontWeight:700,color:tc }}>{title}</span>
                  </div>
                  <p style={{ fontSize:11,color:mc,lineHeight:1.6,margin:0 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Customer portal steps */}
          <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:20 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:16 }}>
              <span style={{ fontSize:24 }}>🏪</span>
              <div>
                <p style={{ fontSize:15,fontWeight:800,color:tc,margin:0 }}>How Customer Portal Works</p>
                <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Shop owners order from their own portal</p>
              </div>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:10 }}>
              {[
                { icon:"🔑",title:"Give Portal Access",   desc:"Shops & Customers → Give Access → Set email + password for the shop." },
                { icon:"📱",title:"Customer Logs In",     desc:"Shop opens /customer/login on phone. Enters email/password you gave them." },
                { icon:"🛍️",title:"Browses Products",     desc:"Sees your full catalog with their custom prices. Taps any product for details." },
                { icon:"🛒",title:"Places Order",         desc:"Adds to cart → Send Order Request. You get instant notification in owner panel." },
                { icon:"✅",title:"You Confirm",          desc:"Order Requests → Confirm → Create Invoice directly from the order." },
                { icon:"📄",title:"Customer Gets Invoice",desc:"Customer sees invoices in portal. Downloads PDF. Tracks payment status." },
              ].map(({ icon,title,desc })=>(
                <div key={title} style={{ background:pbg,border:`0.5px solid ${cbr}`,borderRadius:10,padding:14 }}>
                  <div style={{ fontSize:22,marginBottom:6 }}>{icon}</div>
                  <p style={{ fontSize:12,fontWeight:700,color:tc,margin:"0 0 6px" }}>{title}</p>
                  <p style={{ fontSize:11,color:mc,lineHeight:1.6,margin:0 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Inventory + Pricing */}
          <div style={{ display:"grid",gridTemplateColumns:window.innerWidth<768?"1fr":"1fr 1fr",gap:window.innerWidth<768?8:12 }}>
            <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:20 }}>
              <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:14 }}>
                <span style={{ fontSize:20 }}>📦</span>
                <p style={{ fontSize:14,fontWeight:800,color:tc,margin:0 }}>Inventory</p>
              </div>
              {[
                ["Add Product","Inventory → Add Product. Enter name, SKU, buying + selling price, stock quantity."],
                ["Auto Stock Deduction","Every invoice deducts stock automatically. Zero manual tracking needed."],
                ["Low Stock Alert","Set minimum stock level per product. Dashboard warns when below it."],
                ["Add Stock","New stock from U&i → click + on product to add quantity with date."],
                ["Camera Photo","Take product photo directly in inventory using phone camera."],
              ].map(([t,d])=>(
                <div key={t} style={{ padding:"8px 0",borderBottom:`0.5px solid ${cbr}` }}>
                  <p style={{ fontSize:12,fontWeight:700,color:tc,margin:"0 0 3px" }}>{t}</p>
                  <p style={{ fontSize:11,color:mc,margin:0,lineHeight:1.5 }}>{d}</p>
                </div>
              ))}
            </div>
            <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:20 }}>
              <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:14 }}>
                <span style={{ fontSize:20 }}>💰</span>
                <p style={{ fontSize:14,fontWeight:800,color:tc,margin:0 }}>Pricing</p>
              </div>
              {[
                ["Global Prices","Set one price for all shops. Price Manager → Global Prices tab."],
                ["Custom Shop Price","Set different price per shop. Select shop → enter custom price. Overrides global."],
                ["Auto Application","Customer portal shows their custom price automatically on login."],
                ["Margin Indicator","Green = good margin, Yellow = ok, Red = too low profit."],
                ["Bulk Update","Change price anytime. Future invoices use new price. Past unchanged."],
              ].map(([t,d])=>(
                <div key={t} style={{ padding:"8px 0",borderBottom:`0.5px solid ${cbr}` }}>
                  <p style={{ fontSize:12,fontWeight:700,color:tc,margin:"0 0 3px" }}>{t}</p>
                  <p style={{ fontSize:11,color:mc,margin:0,lineHeight:1.5 }}>{d}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick tips */}
          <div style={{ background:"rgba(232,93,36,0.06)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:14,padding:20 }}>
            <p style={{ fontSize:14,fontWeight:800,color:"#e85d24",margin:"0 0 14px" }}>⚡ Quick Tips</p>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10 }}>
              {[
                "Use Scan button in New Invoice to scan barcodes — much faster than typing SKU",
                "WhatsApp share on invoice sends directly to customer with all invoice details",
                "Give portal access to shops — they order themselves, saving you time daily",
                "Set low stock alert on fast items like cables, chargers to never run out",
                "Check Analytics weekly to know which products to restock from U&i",
                "Record payment immediately when customer pays to keep dues accurate",
              ].map((tip,i)=>(
                <div key={i} style={{ display:"flex",gap:8,alignItems:"flex-start" }}>
                  <div style={{ width:20,height:20,background:"rgba(232,93,36,0.15)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#e85d24",flexShrink:0,marginTop:1 }}>{i+1}</div>
                  <p style={{ fontSize:11,color:mc,margin:0,lineHeight:1.5 }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}