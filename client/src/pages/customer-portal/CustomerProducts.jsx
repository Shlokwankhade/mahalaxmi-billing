import { useEffect, useState } from "react";
import { customerProductAPI, orderAPI } from "../../services/api";
import { Search, ShoppingCart, Plus, Minus, Package, Send, X, Star, Tag, Box, Info } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import useCartStore from "../../store/cartStore";
import toast from "react-hot-toast";

const CATS = ["all","earphone","cable","battery","cover","charger","speaker","other"];

function ProductModal({ product, onClose, cart, onAdd, onRemove }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const inCart = cart[product.id];
  const tc  = dk ? "white"                  : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120"                : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const ibg = dk ? "#1a1a28"               : "#f4f4f8";

  return (
    <div style={{ position:"fixed",inset:0,zIndex:400,display:"flex",alignItems:"flex-end",justifyContent:"center" }}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{ position:"absolute",inset:0,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(6px)" }} onClick={onClose} />
      <div style={{ position:"relative",width:"100%",maxWidth:680,background:cbg,borderRadius:"20px 20px 0 0",maxHeight:"92vh",display:"flex",flexDirection:"column",animation:"slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",boxShadow:"0 -8px 40px rgba(0,0,0,0.3)" }}>
        <style>{`@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>

        {/* Drag handle */}
        <div style={{ display:"flex",justifyContent:"center",padding:"12px 0 4px" }}>
          <div style={{ width:36,height:4,background:dk?"rgba(255,255,255,0.15)":"rgba(0,0,0,0.1)",borderRadius:2 }} />
        </div>

        {/* Close */}
        <button onClick={onClose} style={{ position:"absolute",top:14,right:16,width:32,height:32,border:"none",background:dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.06)",borderRadius:"50%",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:mc }}>
          <X style={{ width:16,height:16 }} />
        </button>

        <div style={{ overflowY:"auto",flex:1 }}>
          {/* Product image */}
          <div style={{ height:240,background:ibg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",margin:"0 16px 0",borderRadius:14,overflow:"hidden" }}>
            {product.image_url
              ? <img src={product.image_url} alt={product.name} style={{ width:"100%",height:"100%",objectFit:"contain",padding:16 }} />
              : <Package style={{ width:80,height:80,color:dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)" }} />
            }
            {product.has_custom_price && (
              <div style={{ position:"absolute",top:10,left:10,background:"rgba(34,197,94,0.9)",color:"white",fontSize:10,fontWeight:800,padding:"4px 10px",borderRadius:20 }}>YOUR RATE</div>
            )}
          </div>

          {/* Details */}
          <div style={{ padding:"20px 20px 8px" }}>
            {/* Category + SKU */}
            <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
              <span style={{ background:"rgba(232,93,36,0.12)",color:"#e85d24",fontSize:10,fontWeight:800,padding:"3px 10px",borderRadius:20,textTransform:"uppercase",letterSpacing:"0.06em" }}>{product.category}</span>
              <span style={{ fontSize:11,color:mc,fontFamily:"monospace" }}>{product.sku}</span>
            </div>

            {/* Name */}
            <h2 style={{ fontSize:22,fontWeight:900,color:tc,margin:"0 0 6px",lineHeight:1.2 }}>{product.name}</h2>

            {/* Brand */}
            {product.brand && <p style={{ fontSize:12,color:mc,margin:"0 0 16px" }}>by {product.brand}</p>}

            {/* Price */}
            <div style={{ display:"flex",alignItems:"baseline",gap:10,marginBottom:16 }}>
              <span style={{ fontSize:32,fontWeight:900,color:tc }}>Rs.{product.effective_price}</span>
              {product.has_custom_price && product.original_price > product.effective_price && (
                <>
                  <span style={{ fontSize:16,textDecoration:"line-through",color:mc }}>Rs.{product.original_price}</span>
                  <span style={{ background:"rgba(34,197,94,0.12)",color:"#22c55e",fontSize:12,fontWeight:700,padding:"2px 8px",borderRadius:20 }}>
                    {Math.round((1-product.effective_price/product.original_price)*100)}% off
                  </span>
                </>
              )}
            </div>

            {/* Info cards */}
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:18 }}>
              {[
                { icon:Box,   label:"Stock",    value:product.available_stock>10?`${product.available_stock} units`:product.available_stock>0?`${product.available_stock} left`:"Out of Stock", color:product.available_stock>10?"#22c55e":product.available_stock>0?"#fbbf24":"#f87171" },
                { icon:Tag,   label:"Category", value:product.category, color:"#e85d24" },
                { icon:Star,  label:"Brand",    value:product.brand||"U&i", color:"#60a5fa" },
              ].map(info=>(
                <div key={info.label} style={{ background:dk?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.03)",border:`0.5px solid ${cbr}`,borderRadius:10,padding:"10px 12px",textAlign:"center" }}>
                  <info.icon style={{ width:16,height:16,color:info.color,margin:"0 auto 4px",display:"block" }} />
                  <p style={{ fontSize:9,color:mc,margin:"0 0 2px",textTransform:"uppercase",fontWeight:600,letterSpacing:"0.05em" }}>{info.label}</p>
                  <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0,textTransform:"capitalize" }}>{info.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {product.description && (
              <div style={{ background:dk?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.02)",border:`0.5px solid ${cbr}`,borderRadius:10,padding:14,marginBottom:16 }}>
                <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:6 }}>
                  <Info style={{ width:13,height:13,color:mc }} />
                  <span style={{ fontSize:11,fontWeight:700,color:mc,textTransform:"uppercase",letterSpacing:"0.05em" }}>About this product</span>
                </div>
                <p style={{ fontSize:13,color:tc,lineHeight:1.6,margin:0 }}>{product.description}</p>
              </div>
            )}

            {/* Stock warning */}
            {product.available_stock > 0 && product.available_stock <= (product.low_stock_alert||10) && (
              <div style={{ background:"rgba(251,191,36,0.1)",border:"0.5px solid rgba(251,191,36,0.3)",borderRadius:9,padding:"8px 12px",marginBottom:14,fontSize:12,color:"#fbbf24",fontWeight:600 }}>
                ⚡ Only {product.available_stock} left in stock — order soon!
              </div>
            )}
          </div>
        </div>

        {/* Bottom action */}
        <div style={{ padding:"14px 20px 20px",borderTop:`0.5px solid ${cbr}`,flexShrink:0,background:cbg }}>
          {product.available_stock > 0 ? (
            inCart ? (
              <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                <div style={{ display:"flex",alignItems:"center",gap:0,background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)",borderRadius:12,overflow:"hidden",border:`0.5px solid ${cbr}` }}>
                  <button onClick={()=>onRemove(product.id)} style={{ width:44,height:44,border:"none",background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:tc,fontSize:20 }}>
                    <Minus style={{ width:16,height:16 }} />
                  </button>
                  <span style={{ fontSize:18,fontWeight:900,color:tc,padding:"0 16px",minWidth:48,textAlign:"center" }}>{inCart.qty}</span>
                  <button onClick={()=>onAdd(product)} style={{ width:44,height:44,background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <Plus style={{ width:16,height:16,color:"white" }} />
                  </button>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:11,color:mc,margin:0 }}>Subtotal</p>
                  <p style={{ fontSize:20,fontWeight:900,color:"#e85d24",margin:"2px 0 0" }}>Rs.{(product.effective_price*inCart.qty).toFixed(0)}</p>
                </div>
                <button onClick={onClose} style={{ padding:"10px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                  View Cart
                </button>
              </div>
            ) : (
              <button onClick={()=>{onAdd(product);}} style={{ width:"100%",background:"#e85d24",color:"white",border:"none",padding:"14px",borderRadius:12,fontSize:15,fontWeight:800,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"inherit",transition:"all 0.2s" }}
                onMouseEnter={e=>e.currentTarget.style.background="#d14520"}
                onMouseLeave={e=>e.currentTarget.style.background="#e85d24"}>
                <ShoppingCart style={{ width:18,height:18 }} />
                Add to Cart — Rs.{product.effective_price}
              </button>
            )
          ) : (
            <button disabled style={{ width:"100%",background:dk?"rgba(255,255,255,0.06)":"#f3f4f6",color:mc,border:"none",padding:"14px",borderRadius:12,fontSize:15,cursor:"not-allowed",fontFamily:"inherit" }}>
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showCart, setShowCart] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const { cart, notes, addToCart, removeFromCart, clearCart, setNotes } = useCartStore();

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((s,i)=>s+i.qty,0);
  const cartTotal = cartItems.reduce((s,i)=>s+(i.effective_price*i.qty),0);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== "all") params.category = category;
      const res = await customerProductAPI.getAll(params);
      setProducts(res.data.data || []);
    } catch { toast.error("Failed to load products"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[search,category]);

  const handleAdd = (p) => {
    addToCart(p);
    toast.success(p.name.slice(0,22)+" added!", { duration:1500, icon:"🛒" });
  };

  const placeOrder = async () => {
    if (cartItems.length===0) return toast.error("Cart is empty");
    setPlacing(true);
    try {
      await orderAPI.create({ items:cartItems.map(i=>({product_id:i.id,quantity:i.qty})), notes:notes||"" });
      toast.success("Order sent to Mahalaxmi store! 🎉", { duration:4000 });
      clearCart(); setShowCart(false);
    } catch(e) {
      toast.error(e.response?.data?.message||"Failed. Try again.");
    } finally { setPlacing(false); }
  };

  const tc  = dk ? "white"                  : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)"  : "#8888a8";
  const cbg = dk ? "#111120"                : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const ibg = dk ? "#1a1a28"               : "#f4f4f8";

  return (
    <div style={{ fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
        .prod-card{cursor:pointer;transition:all 0.25s;}
        .prod-card:hover{transform:translateY(-4px) !important;box-shadow:0 12px 32px rgba(0,0,0,0.18) !important;}
        .add-btn:hover{background:#d14520 !important;}
      `}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:tc,margin:0 }}>Product Catalog</h1>
          <p style={{ fontSize:12,color:mc,margin:"4px 0 0" }}>Tap any product to view details · {products.length} products</p>
        </div>
        <button onClick={()=>setShowCart(true)} style={{ position:"relative",display:"flex",alignItems:"center",gap:8,padding:"10px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}
          onMouseEnter={e=>e.currentTarget.style.background="#d14520"}
          onMouseLeave={e=>e.currentTarget.style.background="#e85d24"}>
          <ShoppingCart style={{ width:16,height:16 }} />
          Cart ({cartCount})
          {cartCount>0 && <span style={{ position:"absolute",top:-7,right:-7,width:20,height:20,background:"#111827",color:"white",borderRadius:"50%",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid #e85d24" }}>{cartCount}</span>}
        </button>
      </div>

      {/* Price notice */}
      <div style={{ background:dk?"rgba(232,93,36,0.08)":"rgba(232,93,36,0.05)",border:"0.5px solid rgba(232,93,36,0.25)",borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:12,color:"#e85d24" }}>
        <strong>Your exclusive prices are applied.</strong> Tap any product to see full details and add to cart.
      </div>

      {/* Filters */}
      <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
        <div style={{ position:"relative",flex:1,minWidth:180 }}>
          <Search style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:mc }} />
          <input style={{ width:"100%",border:"none",outline:"none",fontSize:13,background:"transparent",color:tc,fontFamily:"inherit",paddingLeft:28 }} placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCategory(c)} style={{ padding:"5px 12px",borderRadius:8,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",textTransform:"capitalize",fontFamily:"inherit",background:category===c?"#e85d24":"transparent",color:category===c?"white":mc,borderColor:category===c?"#e85d24":cbr }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:14 }}>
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
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:14 }}>
          {products.map((p,i)=>{
            const inCart = cart[p.id];
            return (
              <div key={p.id} className="prod-card"
                style={{ background:cbg,border:`0.5px solid ${inCart?`rgba(232,93,36,0.4)`:cbr}`,borderRadius:14,overflow:"hidden",animation:`fadeUp 0.3s ease ${Math.min(i*0.04,0.3)}s both`,position:"relative" }}
                onClick={()=>setSelectedProduct(p)}>

                {/* Cart indicator */}
                {inCart && (
                  <div style={{ position:"absolute",top:10,right:10,zIndex:2,width:24,height:24,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:"white",boxShadow:"0 2px 8px rgba(232,93,36,0.4)" }}>
                    {inCart.qty}
                  </div>
                )}

                {/* Image */}
                <div style={{ height:150,background:ibg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden" }}>
                  {p.image_url
                    ? <img src={p.image_url} alt={p.name} style={{ width:"100%",height:"100%",objectFit:"cover" }} />
                    : <Package style={{ width:48,height:48,color:dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)" }} />
                  }
                  {p.has_custom_price && <div style={{ position:"absolute",top:8,left:8,background:"rgba(34,197,94,0.9)",color:"white",fontSize:9,fontWeight:800,padding:"3px 8px",borderRadius:20 }}>YOUR RATE</div>}
                  {/* Tap hint overlay */}
                  <div style={{ position:"absolute",inset:0,background:"rgba(0,0,0,0)",transition:"background 0.2s",display:"flex",alignItems:"center",justifyContent:"center" }} className="prod-overlay">
                    <span style={{ background:"rgba(0,0,0,0.6)",color:"white",fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20,opacity:0,transition:"opacity 0.2s" }} className="tap-hint">Tap for details</span>
                  </div>
                </div>

                {/* Info */}
                <div style={{ padding:"12px 14px 14px" }}>
                  <div style={{ fontSize:9,fontWeight:800,color:"#e85d24",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:3 }}>{p.category}</div>
                  <div style={{ fontSize:13,fontWeight:700,color:tc,marginBottom:2,lineHeight:1.3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{p.name}</div>
                  <div style={{ fontSize:10,color:mc,marginBottom:10,fontFamily:"monospace" }}>{p.sku}</div>
                  <div style={{ display:"flex",alignItems:"baseline",gap:6,marginBottom:8 }}>
                    <span style={{ fontSize:18,fontWeight:900,color:tc }}>Rs.{p.effective_price}</span>
                    {p.has_custom_price && p.original_price>p.effective_price && <span style={{ fontSize:11,textDecoration:"line-through",color:mc }}>Rs.{p.original_price}</span>}
                  </div>
                  <div style={{ fontSize:11,fontWeight:600,color:p.available_stock>10?"#22c55e":p.available_stock>0?"#fbbf24":"#f87171",marginBottom:10 }}>
                    {p.available_stock>10?`In Stock (${p.available_stock} units)`:p.available_stock>0?`Limited (${p.available_stock} left)`:"Out of Stock"}
                  </div>

                  {/* Quick add / qty controls */}
                  {p.available_stock>0 ? (
                    inCart ? (
                      <div style={{ display:"flex",alignItems:"center",gap:6 }} onClick={e=>e.stopPropagation()}>
                        <button onClick={e=>{e.stopPropagation();removeFromCart(p.id);}} style={{ width:32,height:32,borderRadius:"50%",border:`0.5px solid ${cbr}`,background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:tc }}>
                          <Minus style={{ width:13,height:13 }} />
                        </button>
                        <span style={{ fontSize:15,fontWeight:800,flex:1,textAlign:"center",color:tc }}>{inCart.qty}</span>
                        <button onClick={e=>{e.stopPropagation();handleAdd(p);}} style={{ width:32,height:32,borderRadius:"50%",background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                          <Plus style={{ width:13,height:13,color:"white" }} />
                        </button>
                        <span style={{ fontSize:12,fontWeight:800,color:"#e85d24",minWidth:52,textAlign:"right" }}>Rs.{(p.effective_price*inCart.qty).toFixed(0)}</span>
                      </div>
                    ) : (
                      <button className="add-btn" onClick={e=>{e.stopPropagation();handleAdd(p);}} style={{ width:"100%",background:"#e85d24",color:"white",border:"none",padding:"9px",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:5,fontFamily:"inherit",transition:"background 0.2s" }}>
                        <Plus style={{ width:13,height:13 }} /> Add to Cart
                      </button>
                    )
                  ) : (
                    <button disabled style={{ width:"100%",background:dk?"rgba(255,255,255,0.05)":"#f3f4f6",color:mc,border:"none",padding:"9px",borderRadius:9,fontSize:12,cursor:"not-allowed",fontFamily:"inherit" }}>Out of Stock</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={()=>setSelectedProduct(null)}
          cart={cart}
          onAdd={(p)=>{ handleAdd(p); }}
          onRemove={removeFromCart}
        />
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div style={{ position:"fixed",inset:0,zIndex:300,display:"flex",justifyContent:"flex-end" }}>
          <div onClick={()=>setShowCart(false)} style={{ position:"absolute",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(4px)" }} />
          <div style={{ position:"relative",width:"100%",maxWidth:420,background:cbg,height:"100%",display:"flex",flexDirection:"column",animation:"slideIn 0.3s ease",boxShadow:"-8px 0 32px rgba(0,0,0,0.3)" }}>
            <div style={{ padding:"18px 20px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
              <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                <ShoppingCart style={{ width:20,height:20,color:"#e85d24" }} />
                <h2 style={{ fontSize:16,fontWeight:800,color:tc,margin:0 }}>Your Cart</h2>
                {cartCount>0 && <span style={{ background:"rgba(232,93,36,0.12)",color:"#e85d24",fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:20 }}>{cartCount} items</span>}
              </div>
              <button onClick={()=>setShowCart(false)} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,display:"flex",padding:4 }}>
                <X style={{ width:20,height:20 }} />
              </button>
            </div>

            <div style={{ flex:1,overflowY:"auto",padding:"12px 20px" }}>
              {cartItems.length===0 ? (
                <div style={{ textAlign:"center",padding:48,color:mc }}>
                  <ShoppingCart style={{ width:48,height:48,margin:"0 auto 12px",opacity:0.3 }} />
                  <p style={{ fontSize:14,margin:0,color:tc }}>Cart is empty</p>
                  <p style={{ fontSize:12,margin:"8px 0 0" }}>Browse products and add to cart</p>
                </div>
              ) : cartItems.map(item=>(
                <div key={item.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:`0.5px solid ${cbr}` }}>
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

            {cartItems.length>0 && (
              <div style={{ padding:"16px 20px",borderTop:`0.5px solid ${cbr}`,flexShrink:0 }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
                  <span style={{ fontSize:15,fontWeight:700,color:tc }}>Total</span>
                  <span style={{ fontSize:24,fontWeight:900,color:"#e85d24" }}>Rs.{cartTotal.toFixed(0)}</span>
                </div>
                <textarea placeholder="Add notes (optional)..." value={notes} onChange={e=>setNotes(e.target.value)} style={{ width:"100%",border:`0.5px solid ${cbr}`,borderRadius:9,padding:"10px 12px",fontSize:12,marginBottom:12,resize:"none",outline:"none",height:64,background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",color:tc,fontFamily:"inherit" }} />
                <button onClick={placeOrder} disabled={placing} style={{ width:"100%",background:placing?"rgba(232,93,36,0.5)":"#e85d24",color:"white",border:"none",padding:"14px",borderRadius:10,fontSize:14,fontWeight:800,cursor:placing?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"inherit" }}>
                  {placing?<><div style={{ width:16,height:16,border:"2px solid rgba(255,255,255,0.4)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.6s linear infinite" }}/>Placing...</>:<><Send style={{ width:16,height:16 }}/>Send Order Request</>}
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