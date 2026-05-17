import { useEffect, useState } from "react";
import { customerProductAPI, orderAPI } from "../../services/api";
import { Search, ShoppingCart, Plus, Minus, Package, Send, X } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import useCartStore from "../../store/cartStore";
import toast from "react-hot-toast";

const CATS = ["all","earphone","cable","battery","cover","charger","speaker","other"];

export default function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showCart, setShowCart] = useState(false);
  const [placing, setPlacing] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  const {
    cart, notes,
    addToCart, removeFromCart, clearCart, setNotes
  } = useCartStore();

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((s,i) => s + i.qty, 0);
  const cartTotal = cartItems.reduce((s,i) => s + (i.effective_price * i.qty), 0);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== "all") params.category = category;
      const res = await customerProductAPI.getAll(params);
      setProducts(res.data.data || []);
    } catch(e) {
      toast.error("Failed to load products");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, category]);

  const handleAddToCart = (p) => {
    addToCart(p);
    toast.success(p.name.slice(0,20) + " added!", { duration:1500, icon:"🛒" });
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) return toast.error("Cart is empty");
    setPlacing(true);
    try {
      const items = cartItems.map(i => ({
        product_id: i.id,
        quantity: i.qty
      }));
      const res = await orderAPI.create({ items, notes: notes || "" });
      if (res.data.success) {
        toast.success("Order sent to Mahalaxmi store! 🎉", { duration:4000 });
        clearCart();
        setShowCart(false);
      } else {
        toast.error(res.data.message || "Failed to place order");
      }
    } catch(e) {
      console.error("Order error:", e.response?.data || e.message);
      toast.error(e.response?.data?.message || "Failed. Check your login and try again.");
    } finally { setPlacing(false); }
  };

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const ibg = dk ? "#1a1a28" : "#f4f4f8";

  return (
    <div style={{ fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
        .prod-card:hover{transform:translateY(-3px) !important;}
        .add-btn:hover{background:#d14520 !important;}
      `}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:tc,margin:0 }}>Product Catalog</h1>
          <p style={{ fontSize:12,color:mc,margin:"4px 0 0" }}>Browse all U&i products with your exclusive prices</p>
        </div>
        <button onClick={()=>setShowCart(true)}
          style={{ position:"relative",display:"flex",alignItems:"center",gap:8,padding:"10px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }}
          onMouseEnter={e=>e.currentTarget.style.background="#d14520"}
          onMouseLeave={e=>e.currentTarget.style.background="#e85d24"}>
          <ShoppingCart style={{ width:16,height:16 }} />
          Cart ({cartCount})
          {cartCount>0 && <span style={{ position:"absolute",top:-7,right:-7,width:20,height:20,background:"#111827",color:"white",borderRadius:"50%",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid #e85d24" }}>{cartCount}</span>}
        </button>
      </div>

      {/* Price notice */}
      <div style={{ background:dk?"rgba(232,93,36,0.08)":"rgba(232,93,36,0.05)",border:"0.5px solid rgba(232,93,36,0.25)",borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:12,color:"#e85d24" }}>
        <strong>Your exclusive prices are applied.</strong> Prices shown are your custom rates from Mahalaxmi Mobile Accessories.
      </div>

      {/* Filters */}
      <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
        <div style={{ position:"relative",flex:1,minWidth:180 }}>
          <Search style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:mc }} />
          <input style={{ width:"100%",border:"none",outline:"none",fontSize:13,background:"transparent",color:tc,fontFamily:"inherit",paddingLeft:28 }} placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCategory(c)} style={{ padding:"5px 12px",borderRadius:8,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",textTransform:"capitalize",fontFamily:"inherit",transition:"all 0.15s",background:category===c?"#e85d24":"transparent",color:category===c?"white":mc,borderColor:category===c?"#e85d24":cbr }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Products */}
      {loading ? (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14 }}>
          {[1,2,3,4,5,6].map(i=>(
            <div key={i} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden" }}>
              <div style={{ height:150,background:ibg,animation:"pulse 1.5s infinite" }} />
              <div style={{ padding:14 }}>
                {[60,90,40,100].map((w,j)=><div key={j} style={{ height:10,background:ibg,borderRadius:4,marginBottom:8,width:w+"%" }} />)}
              </div>
            </div>
          ))}
        </div>
      ) : products.length===0 ? (
        <div style={{ textAlign:"center",padding:48,color:mc,background:cbg,borderRadius:14,border:`0.5px solid ${cbr}` }}>
          <Package style={{ width:48,height:48,margin:"0 auto 12px",opacity:0.3 }} />
          <p style={{ fontSize:14,margin:0,color:tc }}>No products found</p>
        </div>
      ) : (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14 }}>
          {products.map((p,i)=>{
            const inCart = cart[p.id];
            return (
              <div key={p.id} className="prod-card" style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden",transition:"all 0.25s",animation:`fadeUp 0.3s ease ${Math.min(i*0.04,0.3)}s both` }}>
                <div style={{ height:150,background:ibg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden" }}>
                  {p.image_url ? <img src={p.image_url} alt={p.name} style={{ width:"100%",height:"100%",objectFit:"cover" }} /> : <Package style={{ width:48,height:48,color:dk?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)" }} />}
                  {p.has_custom_price && <div style={{ position:"absolute",top:8,left:8,background:"rgba(34,197,94,0.9)",color:"white",fontSize:9,fontWeight:800,padding:"3px 8px",borderRadius:20 }}>YOUR RATE</div>}
                </div>
                <div style={{ padding:14 }}>
                  <div style={{ fontSize:9,fontWeight:800,color:"#e85d24",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4 }}>{p.category}</div>
                  <div style={{ fontSize:14,fontWeight:700,color:tc,marginBottom:2,lineHeight:1.3 }}>{p.name}</div>
                  <div style={{ fontSize:10,color:mc,marginBottom:10,fontFamily:"monospace" }}>{p.sku}</div>
                  <div style={{ display:"flex",alignItems:"baseline",gap:8,marginBottom:8 }}>
                    <span style={{ fontSize:20,fontWeight:900,color:tc }}>Rs.{p.effective_price}</span>
                    {p.has_custom_price && p.original_price>p.effective_price && <span style={{ fontSize:12,textDecoration:"line-through",color:mc }}>Rs.{p.original_price}</span>}
                  </div>
                  <div style={{ fontSize:11,fontWeight:600,color:p.available_stock>10?"#22c55e":p.available_stock>0?"#fbbf24":"#f87171",marginBottom:12 }}>
                    {p.available_stock>10?`In Stock (${p.available_stock} units)`:p.available_stock>0?`Limited (${p.available_stock} left)`:"Out of Stock"}
                  </div>
                  {p.available_stock>0 ? (
                    inCart ? (
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <button onClick={()=>removeFromCart(p.id)} style={{ width:36,height:36,borderRadius:"50%",border:`0.5px solid ${cbr}`,background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:tc }}>
                          <Minus style={{ width:14,height:14 }} />
                        </button>
                        <span style={{ fontSize:16,fontWeight:800,flex:1,textAlign:"center",color:tc }}>{inCart.qty}</span>
                        <button onClick={()=>handleAddToCart(p)} style={{ width:36,height:36,borderRadius:"50%",background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                          <Plus style={{ width:14,height:14,color:"white" }} />
                        </button>
                        <span style={{ fontSize:12,fontWeight:800,color:"#e85d24",minWidth:56,textAlign:"right" }}>Rs.{(p.effective_price*inCart.qty).toFixed(0)}</span>
                      </div>
                    ) : (
                      <button className="add-btn" onClick={()=>handleAddToCart(p)} style={{ width:"100%",background:"#e85d24",color:"white",border:"none",padding:"10px",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,transition:"background 0.2s",fontFamily:"inherit" }}>
                        <Plus style={{ width:14,height:14 }} /> Add to Cart
                      </button>
                    )
                  ) : (
                    <button disabled style={{ width:"100%",background:dk?"rgba(255,255,255,0.06)":"#f3f4f6",color:mc,border:"none",padding:"10px",borderRadius:9,fontSize:13,cursor:"not-allowed",fontFamily:"inherit" }}>Out of Stock</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── CART DRAWER ── */}
      {showCart && (
        <div style={{ position:"fixed",inset:0,zIndex:300,display:"flex",justifyContent:"flex-end" }}>
          <div onClick={()=>setShowCart(false)} style={{ position:"absolute",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(4px)" }} />
          <div style={{ position:"relative",width:"100%",maxWidth:420,background:cbg,height:"100%",display:"flex",flexDirection:"column",animation:"slideIn 0.3s ease",boxShadow:"-8px 0 32px rgba(0,0,0,0.3)" }}>

            {/* Header */}
            <div style={{ padding:"18px 20px",borderBottom:`0.5px solid var(--border)`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
              <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                <ShoppingCart style={{ width:20,height:20,color:"#e85d24" }} />
                <h2 style={{ fontSize:16,fontWeight:800,color:tc,margin:0 }}>Your Cart</h2>
                {cartCount>0 && <span style={{ background:"rgba(232,93,36,0.12)",color:"#e85d24",fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:20 }}>{cartCount} items</span>}
              </div>
              <button onClick={()=>setShowCart(false)} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,display:"flex",padding:4 }}>
                <X style={{ width:20,height:20 }} />
              </button>
            </div>

            {/* Items */}
            <div style={{ flex:1,overflowY:"auto",padding:"12px 20px" }}>
              {cartItems.length===0 ? (
                <div style={{ textAlign:"center",padding:48,color:mc }}>
                  <ShoppingCart style={{ width:48,height:48,margin:"0 auto 12px",opacity:0.3 }} />
                  <p style={{ fontSize:14,margin:0,color:tc }}>Cart is empty</p>
                  <p style={{ fontSize:12,margin:"8px 0 0",color:mc }}>Browse products and add to cart</p>
                </div>
              ) : cartItems.map(item=>(
                <div key={item.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:`0.5px solid var(--border)` }}>
                  <div style={{ width:44,height:44,borderRadius:9,overflow:"hidden",background:ibg,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                    {item.image_url ? <img src={item.image_url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }} /> : <Package style={{ width:20,height:20,color:mc }} />}
                  </div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <p style={{ fontSize:13,fontWeight:700,color:tc,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{item.name}</p>
                    <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Rs.{item.effective_price} each</p>
                  </div>
                  <div style={{ display:"flex",alignItems:"center",gap:6,flexShrink:0 }}>
                    <button onClick={()=>removeFromCart(item.id)} style={{ width:28,height:28,borderRadius:"50%",border:`0.5px solid ${cbr}`,background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:tc }}>
                      <Minus style={{ width:12,height:12 }} />
                    </button>
                    <span style={{ fontSize:14,fontWeight:800,width:24,textAlign:"center",color:tc }}>{item.qty}</span>
                    <button onClick={()=>addToCart(item)} style={{ width:28,height:28,borderRadius:"50%",background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                      <Plus style={{ width:12,height:12,color:"white" }} />
                    </button>
                  </div>
                  <span style={{ fontSize:13,fontWeight:800,color:"#e85d24",minWidth:60,textAlign:"right" }}>Rs.{(item.effective_price*item.qty).toFixed(0)}</span>
                </div>
              ))}
            </div>

            {/* Footer */}
            {cartItems.length>0 && (
              <div style={{ padding:"16px 20px",borderTop:`0.5px solid var(--border)`,flexShrink:0 }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
                  <span style={{ fontSize:15,fontWeight:700,color:tc }}>Total</span>
                  <span style={{ fontSize:24,fontWeight:900,color:"#e85d24" }}>Rs.{cartTotal.toFixed(0)}</span>
                </div>
                <textarea placeholder="Add notes (optional)..." value={notes} onChange={e=>setNotes(e.target.value)} style={{ width:"100%",border:`0.5px solid ${cbr}`,borderRadius:9,padding:"10px 12px",fontSize:12,marginBottom:12,resize:"none",outline:"none",height:64,background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",color:tc,fontFamily:"inherit" }} />
                <button onClick={placeOrder} disabled={placing} style={{ width:"100%",background:placing?"rgba(232,93,36,0.5)":"#e85d24",color:"white",border:"none",padding:"14px",borderRadius:10,fontSize:14,fontWeight:800,cursor:placing?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"inherit",transition:"all 0.2s" }}>
                  {placing ? <><div style={{ width:16,height:16,border:"2px solid rgba(255,255,255,0.4)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.6s linear infinite" }} />Placing Order...</> : <><Send style={{ width:16,height:16 }} />Send Order Request</>}
                </button>
                <p style={{ fontSize:11,color:mc,textAlign:"center",margin:"8px 0 0" }}>Owner will confirm and create your invoice</p>
                <button onClick={clearCart} style={{ width:"100%",background:"transparent",color:mc,border:"none",padding:"6px",fontSize:11,cursor:"pointer",fontFamily:"inherit",marginTop:2 }}>Clear Cart</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}