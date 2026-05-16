import { useEffect, useState } from "react";
import { customerProductAPI, orderAPI } from "../../services/api";
import { Search, ShoppingCart, Plus, Minus, Package, Send } from "lucide-react";
import toast from "react-hot-toast";

const CATS = ["all","earphone","cable","battery","cover","charger","speaker","other"];

export default function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState({});
  const [showCart, setShowCart] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category!=="all") params.category = category;
        const res = await customerProductAPI.getAll(params);
        setProducts(res.data.data||[]);
      } catch { toast.error("Failed to load products"); }
      finally { setLoading(false); }
    };
    load();
  }, [search, category]);

  const addToCart = (p) => setCart(c => ({...c,[p.id]:{...p,qty:(c[p.id]?.qty||0)+1}}));
  const removeFromCart = (id) => setCart(c => { const n={...c}; if(n[id]?.qty>1) n[id]={...n[id],qty:n[id].qty-1}; else delete n[id]; return n; });
  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((s,i)=>s+(i.effective_price*i.qty),0);
  const cartCount = cartItems.reduce((s,i)=>s+i.qty,0);

  const placeOrder = async () => {
    if (cartItems.length===0) return toast.error("Cart is empty");
    setPlacing(true);
    try {
      await orderAPI.create({
        items: cartItems.map(i=>({product_id:i.id,quantity:i.qty})),
        notes
      });
      toast.success("Order request sent to Mahalaxmi store!");
      setCart({});
      setShowCart(false);
      setNotes("");
    } catch(e) { toast.error(e.response?.data?.message||"Failed to place order"); }
    finally { setPlacing(false); }
  };

  return (
    <div>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>Product Catalog</h1>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>Browse all U&i products with your exclusive prices</p>
        </div>
        <button onClick={()=>setShowCart(true)} style={{position:"relative",display:"flex",alignItems:"center",gap:8,padding:"10px 18px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer"}}>
          <ShoppingCart style={{width:16,height:16}} />
          Cart ({cartCount})
          {cartCount>0 && <span style={{position:"absolute",top:-6,right:-6,width:18,height:18,background:"#111827",color:"white",borderRadius:"50%",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{cartCount}</span>}
        </button>
      </div>

      {/* Your price notice */}
      <div style={{background:"#fff7f3",border:"0.5px solid #fed7aa",borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:12,color:"#c2410c",display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontWeight:700}}>Your exclusive prices are applied.</span> Prices shown are your custom rates from Mahalaxmi Mobile Accessories.
      </div>

      {/* Filters */}
      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:12,marginBottom:16,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:1,minWidth:200}}>
          <Search style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"rgba(255,255,255,0.35)"}} />
          <input style={{width:"100%",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"8px 12px 8px 32px",fontSize:12,outline:"none"}} placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCategory(c)} style={{padding:"6px 12px",borderRadius:8,border:"0.5px solid",fontSize:11,fontWeight:600,cursor:"pointer",background:category===c?"#e85d24":"white",color:category===c?"white":"#6b7280",borderColor:category===c?"#e85d24":"#e5e7eb",textTransform:"capitalize"}}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading products...</div>
      : products.length===0 ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)",background:"#111120",borderRadius:12}}>No products found</div>
      : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
          {products.map(p=>(
            <div key={p.id} style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden",transition:"all 0.2s"}}
              onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.08)"}
              onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
              {/* Product Image */}
              <div style={{height:140,background:"linear-gradient(135deg,#f9fafb,#f3f4f6)",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} style={{width:"100%",height:"100%",objectFit:"cover"}} />
                ) : (
                  <Package style={{width:48,height:48,color:"#d1d5db"}} />
                )}
                {p.available_stock<=p.low_stock_alert && <div style={{position:"absolute",top:8,right:8,background:"#fee2e2",color:"#b91c1c",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:20}}>Low Stock</div>}
                {p.has_custom_price && <div style={{position:"absolute",top:8,left:8,background:"#dcfce7",color:"#15803d",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:20}}>Your Rate</div>}
              </div>
              <div style={{padding:14}}>
                <div style={{fontSize:9,fontWeight:700,color:"#e85d24",textTransform:"uppercase",marginBottom:4}}>{p.category}</div>
                <div style={{fontSize:13,fontWeight:700,color:"white",marginBottom:2}}>{p.name}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginBottom:8,fontFamily:"monospace"}}>{p.sku}</div>
                <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:8}}>
                  <span style={{fontSize:18,fontWeight:800,color:"white"}}>Rs.{p.effective_price}</span>
                  {p.has_custom_price && p.original_price>p.effective_price && (
                    <span style={{fontSize:11,textDecoration:"line-through",color:"rgba(255,255,255,0.35)"}}>Rs.{p.original_price}</span>
                  )}
                </div>
                <div style={{fontSize:10,fontWeight:600,color:p.available_stock>10?"#15803d":p.available_stock>0?"#a16207":"#b91c1c",marginBottom:12}}>
                  {p.available_stock>10?"In Stock ("+p.available_stock+" units)":p.available_stock>0?"Limited Stock ("+p.available_stock+" left)":"Out of Stock"}
                </div>
                {p.available_stock>0 ? (
                  cart[p.id] ? (
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <button onClick={()=>removeFromCart(p.id)} style={{width:32,height:32,borderRadius:"50%",border:"0.5px solid rgba(255,255,255,0.1)",background:"#111120",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <Minus style={{width:14,height:14}} />
                      </button>
                      <span style={{fontSize:14,fontWeight:800,flex:1,textAlign:"center"}}>{cart[p.id].qty}</span>
                      <button onClick={()=>addToCart(p)} style={{width:32,height:32,borderRadius:"50%",background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <Plus style={{width:14,height:14,color:"white"}} />
                      </button>
                    </div>
                  ) : (
                    <button onClick={()=>addToCart(p)} style={{width:"100%",background:"#e85d24",color:"white",border:"none",padding:"9px",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                      <Plus style={{width:14,height:14}} /> Add to Cart
                    </button>
                  )
                ) : (
                  <button disabled style={{width:"100%",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.35)",border:"none",padding:"9px",borderRadius:8,fontSize:12,fontWeight:600,cursor:"not-allowed"}}>Out of Stock</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cart Sidebar */}
      {showCart && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",justifyContent:"flex-end"}} onClick={()=>setShowCart(false)}>
          <div style={{width:400,background:"#111120",height:"100%",overflow:"auto",padding:24}} onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
              <h2 style={{fontSize:18,fontWeight:800,margin:0}}>Your Cart</h2>
              <button onClick={()=>setShowCart(false)} style={{border:"none",background:"transparent",cursor:"pointer",fontSize:20,color:"rgba(255,255,255,0.35)"}}>×</button>
            </div>
            {cartItems.length===0 ? (
              <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}><ShoppingCart style={{width:48,height:48,margin:"0 auto 12px"}}/><p>Cart is empty</p></div>
            ) : (
              <>
                {cartItems.map(item=>(
                  <div key={item.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"0.5px solid #f0f0f0"}}>
                    <div style={{flex:1}}>
                      <p style={{fontSize:12,fontWeight:700,color:"white",margin:0}}>{item.name}</p>
                      <p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>Rs.{item.effective_price} each</p>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <button onClick={()=>removeFromCart(item.id)} style={{width:26,height:26,borderRadius:"50%",border:"0.5px solid rgba(255,255,255,0.1)",background:"#111120",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Minus style={{width:12,height:12}}/></button>
                      <span style={{fontSize:13,fontWeight:700,width:24,textAlign:"center"}}>{item.qty}</span>
                      <button onClick={()=>addToCart(item)} style={{width:26,height:26,borderRadius:"50%",background:"#e85d24",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus style={{width:12,height:12,color:"white"}}/></button>
                    </div>
                    <span style={{fontSize:13,fontWeight:700,minWidth:70,textAlign:"right"}}>Rs.{(item.effective_price*item.qty).toFixed(0)}</span>
                  </div>
                ))}
                <div style={{marginTop:16,padding:"14px 0",borderTop:"1px solid #111827"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                    <span style={{fontSize:16,fontWeight:800}}>Total</span>
                    <span style={{fontSize:18,fontWeight:800,color:"#e85d24"}}>Rs.{cartTotal.toFixed(0)}</span>
                  </div>
                  <textarea placeholder="Add notes for the order (optional)..." value={notes} onChange={e=>setNotes(e.target.value)}
                    style={{width:"100%",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"10px 12px",fontSize:12,marginBottom:12,resize:"none",outline:"none",height:72}} />
                  <button onClick={placeOrder} disabled={placing}
                    style={{width:"100%",background:placing?"#f3f4f6":"#e85d24",color:placing?"#9ca3af":"white",border:"none",padding:"13px",borderRadius:10,fontSize:14,fontWeight:700,cursor:placing?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                    <Send style={{width:16,height:16}} />
                    {placing?"Placing Order...":"Send Order Request"}
                  </button>
                  <p style={{fontSize:10,color:"rgba(255,255,255,0.35)",textAlign:"center",marginTop:8}}>Owner will confirm and generate invoice</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}