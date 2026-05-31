import { useEffect, useState, useRef } from "react";
import { Search, Plus, Minus, Trash2, X, User, Package, ChevronDown, ScanLine, FileText, Check } from "lucide-react";
import { customerAPI, productAPI, invoiceAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import BarcodeScanner from "../../components/BarcodeScanner";
import toast from "react-hot-toast";

export default function CreateInvoice() {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Data
  const [customers, setCustomers] = useState([]);
  const [products,  setProducts]  = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [items, setItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discountPct, setDiscountPct] = useState(0);
  const [discountAmt, setDiscountAmt] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [notes, setNotes] = useState("");
  const [amountPaid, setAmountPaid] = useState(0);

  // UI state
  const [custSearch, setCustSearch] = useState("");
  const [prodSearch, setProdSearch] = useState("");
  const [showCustList, setShowCustList] = useState(false);
  const [showProdList, setShowProdList] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // Mobile: step 1=customer+products, step 2=summary+payment

  const custRef = useRef(null);
  const prodRef = useRef(null);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => {
    customerAPI.getAll().then(r => setCustomers(r.data.data || [])).catch(() => {});
    productAPI.getAll().then(r => setProducts(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (custRef.current && !custRef.current.contains(e.target)) setShowCustList(false);
      if (prodRef.current && !prodRef.current.contains(e.target)) setShowProdList(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Calculations
  const subtotal     = items.reduce((s,i) => s + i.unit_price * i.quantity, 0);
  const discountCalc = discountPct > 0 ? (subtotal * discountPct / 100) : discountAmt;
  const taxCalc      = (subtotal - discountCalc) * taxPct / 100;
  const grandTotal   = subtotal - discountCalc + taxCalc;
  const due          = Math.max(0, grandTotal - amountPaid);

  const filteredCust = customers.filter(c =>
    c.name?.toLowerCase().includes(custSearch.toLowerCase()) ||
    c.shop_name?.toLowerCase().includes(custSearch.toLowerCase()) ||
    c.phone?.includes(custSearch)
  ).slice(0, 6);

  const filteredProd = products.filter(p =>
    p.name?.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.sku?.toLowerCase().includes(prodSearch.toLowerCase())
  ).slice(0, 8);

  const addItem = (product) => {
    setItems(prev => {
      const ex = prev.find(i => i.product_id === product.id);
      if (ex) return prev.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product_id: product.id, product_name: product.name, sku: product.sku, unit_price: product.selling_price, quantity: 1, available_stock: product.available_stock, image_url: product.image_url }];
    });
    setProdSearch(""); setShowProdList(false);
    toast.success(product.name.slice(0,20) + " added", { duration:1200, icon:"✅" });
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) return removeItem(id);
    setItems(prev => prev.map(i => i.product_id === id ? { ...i, quantity: qty } : i));
  };

  const removeItem = (id) => setItems(prev => prev.filter(i => i.product_id !== id));

  const handleBarcode = (code) => {
    setShowScanner(false);
    const found = products.find(p => p.sku === code || p.sku?.toLowerCase() === code.toLowerCase());
    if (found) { addItem(found); }
    else { setProdSearch(code); setShowProdList(true); toast.error("SKU not found: " + code); }
  };

  const handleCreate = async () => {
    if (!selectedCustomer) return toast.error("Select a customer first");
    if (items.length === 0) return toast.error("Add at least one product");
    setLoading(true);
    try {
      const res = await invoiceAPI.create({
        customer_id: selectedCustomer.id,
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity, unit_price: i.unit_price })),
        payment_method: paymentMethod,
        discount_amount: discountCalc,
        tax_amount: taxCalc,
        amount_paid: amountPaid,
        notes,
      });
      toast.success("Invoice created!", { duration:3000 });
      // Auto open PDF
      try {
        const newInv = res.data.data;
        if (newInv?.id) {
          const token = localStorage.getItem("token");
          const baseURL = import.meta.env.VITE_API_URL;
          const pdfUrl = `${baseURL}/invoices/${newInv.id}/pdf`;
          const pdfRes = await fetch(pdfUrl, { headers:{ Authorization:`Bearer ${token}` } });
          if (pdfRes.ok) {
            const blob = await pdfRes.blob();
            const blobUrl = URL.createObjectURL(blob);
            window.open(blobUrl, "_blank");
            toast.success("PDF opened! Tap share to save.", { duration:4000 });
          }
        }
      } catch { toast("Go to Invoices tab to download PDF."); }
      // Reset
      setSelectedCustomer(null); setItems([]); setCustSearch(""); setDiscountPct(0);
      setDiscountAmt(0); setTaxPct(0); setNotes(""); setAmountPaid(0); setStep(1);
    } catch(e) { toast.error(e.response?.data?.message || "Failed to create"); }
    finally { setLoading(false); }
  };

  // Colors
  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const ibg = dk ? "rgba(255,255,255,0.04)" : "#f9f9f9";
  const lbg = dk ? "#0d0d15" : "#f2f2f8";

  const SectionCard = ({ children, style={} }) => (
    <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:16, padding:16, marginBottom:12, ...style }}>
      {children}
    </div>
  );

  const SectionTitle = ({ icon:Icon, title, action }) => (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:28, height:28, background:"rgba(232,93,36,0.1)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Icon style={{ width:14, height:14, color:"#e85d24" }} />
        </div>
        <span style={{ fontSize:14, fontWeight:700, color:tc }}>{title}</span>
      </div>
      {action}
    </div>
  );

  // LEFT / STEP 1 CONTENT
  const LeftContent = () => (
    <>
      {/* Customer */}
      <SectionCard>
        <SectionTitle icon={User} title="Customer / Shop" />
        {selectedCustomer ? (
          <div style={{ display:"flex", alignItems:"center", gap:12, background:ibg, borderRadius:12, padding:"12px 14px" }}>
            <div style={{ width:40, height:40, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:800, color:"white", flexShrink:0 }}>
              {(selectedCustomer.shop_name||selectedCustomer.name)?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:14, fontWeight:700, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{selectedCustomer.shop_name||selectedCustomer.name}</p>
              <p style={{ fontSize:11, color:mc, margin:"2px 0 0" }}>{selectedCustomer.phone} · {selectedCustomer.city||"Maharashtra"}</p>
            </div>
            <button onClick={()=>{ setSelectedCustomer(null); setCustSearch(""); }} style={{ border:"none", background:"transparent", cursor:"pointer", color:mc, padding:4 }}>
              <X style={{ width:18, height:18 }} />
            </button>
          </div>
        ) : (
          <div ref={custRef} style={{ position:"relative" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, background:ibg, border:`0.5px solid ${cbr}`, borderRadius:12, padding:"12px 14px" }}>
              <Search style={{ width:16, height:16, color:mc, flexShrink:0 }} />
              <input
                style={{ flex:1, border:"none", outline:"none", fontSize:14, background:"transparent", color:tc, fontFamily:"inherit" }}
                placeholder="Search customer or shop..."
                value={custSearch}
                onChange={e=>{ setCustSearch(e.target.value); setShowCustList(true); }}
                onFocus={()=>setShowCustList(true)} />
            </div>
            {showCustList && filteredCust.length > 0 && (
              <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0, background:cbg, border:`0.5px solid ${cbr}`, borderRadius:12, zIndex:50, overflow:"hidden", boxShadow:"0 8px 24px rgba(0,0,0,0.2)" }}>
                {filteredCust.map(c => (
                  <div key={c.id} onClick={()=>{ setSelectedCustomer(c); setCustSearch(""); setShowCustList(false); }}
                    style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", cursor:"pointer", borderBottom:`0.5px solid ${cbr}`, transition:"background 0.15s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=ibg}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <div style={{ width:36, height:36, background:"linear-gradient(135deg,#e85d24,#c2410c)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, color:"white", flexShrink:0 }}>
                      {(c.shop_name||c.name)?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0 }}>{c.shop_name||c.name}</p>
                      <p style={{ fontSize:11, color:mc, margin:"2px 0 0" }}>{c.name} · {c.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* Products */}
      <SectionCard>
        <SectionTitle icon={Package} title="Add Products"
          action={
            <button onClick={()=>setShowScanner(true)} style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 12px", background:"rgba(232,93,36,0.1)", color:"#e85d24", border:"0.5px solid rgba(232,93,36,0.2)", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
              <ScanLine style={{ width:14, height:14 }} /> Scan
            </button>
          } />

        {/* Product search */}
        <div ref={prodRef} style={{ position:"relative", marginBottom:items.length>0?14:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, background:ibg, border:`0.5px solid ${cbr}`, borderRadius:12, padding:"12px 14px" }}>
            <Search style={{ width:16, height:16, color:mc, flexShrink:0 }} />
            <input
              style={{ flex:1, border:"none", outline:"none", fontSize:14, background:"transparent", color:tc, fontFamily:"inherit" }}
              placeholder="Search product by name or SKU..."
              value={prodSearch}
              onChange={e=>{ setProdSearch(e.target.value); setShowProdList(true); }}
              onFocus={()=>setShowProdList(true)} />
          </div>
          {showProdList && prodSearch && (
            <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0, background:cbg, border:`0.5px solid ${cbr}`, borderRadius:12, zIndex:50, overflow:"hidden", boxShadow:"0 8px 24px rgba(0,0,0,0.2)", maxHeight:280, overflowY:"auto" }}>
              {filteredProd.length===0 ? (
                <div style={{ padding:20, textAlign:"center", color:mc, fontSize:13 }}>No products found</div>
              ) : filteredProd.map(p => (
                <div key={p.id} onClick={()=>addItem(p)}
                  style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", cursor:"pointer", borderBottom:`0.5px solid ${cbr}`, transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background=ibg}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div style={{ width:40, height:40, borderRadius:9, overflow:"hidden", background:ibg, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {p.image_url?<img src={p.image_url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<Package style={{ width:18,height:18,color:mc }}/>}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</p>
                    <p style={{ fontSize:11, color:mc, margin:"2px 0 0" }}>{p.sku} · Rs.{p.selling_price} · Stock: {p.available_stock}</p>
                  </div>
                  <div style={{ width:28, height:28, background:"#e85d24", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <Plus style={{ width:14, height:14, color:"white" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Added items */}
        {items.length === 0 ? (
          <div style={{ textAlign:"center", padding:"28px 20px", border:`1.5px dashed ${cbr}`, borderRadius:12 }}>
            <Package style={{ width:36, height:36, color:mc, margin:"0 auto 8px", display:"block", opacity:0.4 }} />
            <p style={{ fontSize:13, color:mc, margin:0 }}>Search and add products above</p>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {items.map(item => (
              <div key={item.product_id} style={{ display:"flex", alignItems:"center", gap:10, background:ibg, borderRadius:12, padding:"10px 12px" }}>
                <div style={{ width:38, height:38, borderRadius:9, overflow:"hidden", background:dk?"rgba(255,255,255,0.06)":"#ebebf5", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {item.image_url?<img src={item.image_url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<Package style={{ width:16,height:16,color:mc }}/>}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:12, fontWeight:700, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.product_name}</p>
                  <p style={{ fontSize:11, color:mc, margin:"1px 0 0" }}>Rs.{item.unit_price} each</p>
                </div>
                {/* Qty controls */}
                <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                  <button onClick={()=>updateQty(item.product_id, item.quantity-1)}
                    style={{ width:30, height:30, borderRadius:"50%", border:`0.5px solid ${cbr}`, background:"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:tc }}>
                    <Minus style={{ width:13, height:13 }} />
                  </button>
                  <span style={{ fontSize:15, fontWeight:800, color:tc, width:24, textAlign:"center" }}>{item.quantity}</span>
                  <button onClick={()=>updateQty(item.product_id, item.quantity+1)}
                    style={{ width:30, height:30, borderRadius:"50%", background:"#e85d24", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <Plus style={{ width:13, height:13, color:"white" }} />
                  </button>
                </div>
                <span style={{ fontSize:13, fontWeight:800, color:"#e85d24", minWidth:64, textAlign:"right", flexShrink:0 }}>Rs.{(item.unit_price*item.quantity).toFixed(0)}</span>
                <button onClick={()=>removeItem(item.product_id)} style={{ border:"none", background:"transparent", cursor:"pointer", color:"#f87171", padding:4, flexShrink:0 }}>
                  <Trash2 style={{ width:14, height:14 }} />
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Mobile: Next button */}
      {isMobile && items.length > 0 && selectedCustomer && (
        <button onClick={()=>setStep(2)} style={{ width:"100%", padding:"14px", background:"#e85d24", color:"white", border:"none", borderRadius:14, fontSize:15, fontWeight:800, cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
          Continue to Payment <ChevronDown style={{ width:16, height:16, transform:"rotate(-90deg)" }} />
        </button>
      )}
    </>
  );

  // RIGHT / STEP 2 CONTENT
  const RightContent = () => (
    <>
      {/* Invoice Summary */}
      <SectionCard>
        <SectionTitle icon={FileText} title="Invoice Summary" />

        {/* Subtotal */}
        <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`0.5px solid ${cbr}` }}>
          <span style={{ fontSize:13, color:mc }}>Subtotal</span>
          <span style={{ fontSize:13, fontWeight:700, color:tc }}>Rs.{subtotal.toFixed(0)}</span>
        </div>

        {/* Discount */}
        <div style={{ padding:"10px 0", borderBottom:`0.5px solid ${cbr}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ fontSize:13, color:mc }}>Discount</span>
            <span style={{ fontSize:13, fontWeight:700, color:"#22c55e" }}>- Rs.{discountCalc.toFixed(0)}</span>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{ flex:1, position:"relative" }}>
              <input type="number" min="0" max="100" placeholder="0" value={discountPct||""} onChange={e=>{ setDiscountPct(+e.target.value); setDiscountAmt(0); }}
                style={{ width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:9, padding:"8px 32px 8px 12px", fontSize:13, color:tc, outline:"none", fontFamily:"inherit" }} />
              <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:12, color:mc, fontWeight:700 }}>%</span>
            </div>
            <div style={{ flex:1, position:"relative" }}>
              <input type="number" min="0" placeholder="0" value={discountAmt||""} onChange={e=>{ setDiscountAmt(+e.target.value); setDiscountPct(0); }}
                style={{ width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:9, padding:"8px 12px", fontSize:13, color:tc, outline:"none", fontFamily:"inherit" }} />
              <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:11, color:mc }}>Rs.</span>
            </div>
          </div>
        </div>

        {/* Tax */}
        <div style={{ padding:"10px 0", borderBottom:`0.5px solid ${cbr}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ fontSize:13, color:mc }}>Tax / GST</span>
            <span style={{ fontSize:13, fontWeight:700, color:tc }}>+ Rs.{taxCalc.toFixed(0)}</span>
          </div>
          <div style={{ position:"relative" }}>
            <input type="number" min="0" max="30" placeholder="0" value={taxPct||""} onChange={e=>setTaxPct(+e.target.value)}
              style={{ width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:9, padding:"8px 32px 8px 12px", fontSize:13, color:tc, outline:"none", fontFamily:"inherit" }} />
            <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:12, color:mc, fontWeight:700 }}>%</span>
          </div>
        </div>

        {/* Grand Total */}
        <div style={{ background:"rgba(232,93,36,0.08)", border:"0.5px solid rgba(232,93,36,0.2)", borderRadius:12, padding:"14px 16px", marginTop:10 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:14, fontWeight:700, color:tc }}>Grand Total</span>
            <span style={{ fontSize:24, fontWeight:900, color:"#e85d24" }}>Rs.{grandTotal.toFixed(0)}</span>
          </div>
        </div>
      </SectionCard>

      {/* Payment */}
      <SectionCard>
        <SectionTitle icon={FileText} title="Payment" />

        {/* Payment method */}
        <p style={{ fontSize:12, fontWeight:600, color:mc, marginBottom:8 }}>Payment Method</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
          {["cash","upi","card","credit"].map(m=>(
            <button key={m} onClick={()=>setPaymentMethod(m)}
              style={{ padding:"10px 12px", borderRadius:10, border:`0.5px solid ${paymentMethod===m?"#e85d24":cbr}`, background:paymentMethod===m?"rgba(232,93,36,0.1)":"transparent", color:paymentMethod===m?"#e85d24":mc, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit", textTransform:"capitalize", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
              {paymentMethod===m && <Check style={{ width:13, height:13 }} />}
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Amount paid */}
        <p style={{ fontSize:12, fontWeight:600, color:mc, marginBottom:8 }}>Amount Paid (Rs.)</p>
        <input type="number" min="0" max={grandTotal} value={amountPaid||""} onChange={e=>setAmountPaid(Math.min(grandTotal,+e.target.value))}
          style={{ width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:10, padding:"12px 14px", fontSize:18, fontWeight:700, color:tc, outline:"none", fontFamily:"inherit", marginBottom:8 }}
          placeholder="0" />

        {/* Quick fill buttons */}
        <div style={{ display:"flex", gap:8, marginBottom:14 }}>
          <button onClick={()=>setAmountPaid(grandTotal)} style={{ flex:1, padding:"8px", background:"rgba(34,197,94,0.1)", color:"#22c55e", border:"0.5px solid rgba(34,197,94,0.2)", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>Full Payment</button>
          <button onClick={()=>setAmountPaid(0)} style={{ padding:"8px 14px", background:ibg, color:mc, border:`0.5px solid ${cbr}`, borderRadius:9, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>Clear</button>
        </div>

        {/* Due summary */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:16 }}>
          <div style={{ background:"rgba(34,197,94,0.08)", border:"0.5px solid rgba(34,197,94,0.2)", borderRadius:10, padding:"10px 12px", textAlign:"center" }}>
            <p style={{ fontSize:10, color:mc, margin:0, textTransform:"uppercase", fontWeight:600 }}>Collected</p>
            <p style={{ fontSize:18, fontWeight:800, color:"#22c55e", margin:"4px 0 0" }}>Rs.{amountPaid.toFixed(0)}</p>
          </div>
          <div style={{ background:due>0?"rgba(248,113,113,0.08)":"rgba(34,197,94,0.08)", border:`0.5px solid ${due>0?"rgba(248,113,113,0.2)":"rgba(34,197,94,0.2)"}`, borderRadius:10, padding:"10px 12px", textAlign:"center" }}>
            <p style={{ fontSize:10, color:mc, margin:0, textTransform:"uppercase", fontWeight:600 }}>Balance Due</p>
            <p style={{ fontSize:18, fontWeight:800, color:due>0?"#f87171":"#22c55e", margin:"4px 0 0" }}>Rs.{due.toFixed(0)}</p>
          </div>
        </div>

        {/* Notes */}
        <p style={{ fontSize:12, fontWeight:600, color:mc, marginBottom:8 }}>Notes (optional)</p>
        <textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Cheque no., delivery details, etc..." rows={2}
          style={{ width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:10, padding:"10px 14px", fontSize:13, color:tc, outline:"none", fontFamily:"inherit", resize:"none", marginBottom:16 }} />

        {/* Create Invoice Button */}
        <button onClick={handleCreate} disabled={loading || !selectedCustomer || items.length===0}
          style={{ width:"100%", padding:"16px", background:loading||!selectedCustomer||items.length===0?"rgba(232,93,36,0.4)":"#e85d24", color:"white", border:"none", borderRadius:14, fontSize:16, fontWeight:800, cursor:loading||!selectedCustomer||items.length===0?"not-allowed":"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:10, boxShadow:selectedCustomer&&items.length>0?"0 8px 24px rgba(232,93,36,0.3)":"none", transition:"all 0.2s" }}>
          {loading ? (
            <><div style={{ width:18, height:18, border:"2px solid rgba(255,255,255,0.4)", borderTopColor:"white", borderRadius:"50%", animation:"spin 0.6s linear infinite" }} /> Creating...</>
          ) : (
            <><FileText style={{ width:18, height:18 }} /> Create Invoice & Download PDF</>
          )}
        </button>

        {!selectedCustomer && <p style={{ fontSize:11, color:"#f87171", textAlign:"center", margin:"8px 0 0" }}>Select a customer to continue</p>}
        {selectedCustomer && items.length===0 && <p style={{ fontSize:11, color:"#f87171", textAlign:"center", margin:"8px 0 0" }}>Add at least one product</p>}
      </SectionCard>
    </>
  );

  return (
    <div style={{ minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>

      <div style={{ padding:isMobile?"12px 12px 100px":24, maxWidth:1100, margin:"0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom:20 }}>
          <h1 style={{ fontSize:isMobile?18:22, fontWeight:900, color:tc, margin:0 }}>New Invoice</h1>
          <p style={{ fontSize:12, color:mc, margin:"3px 0 0" }}>Create invoice and download PDF automatically</p>
        </div>

        {isMobile ? (
          /* MOBILE: Step-based layout */
          <>
            {/* Step indicator */}
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
              {[{n:1,l:"Products"},{n:2,l:"Payment"}].map((s,i)=>(
                <div key={s.n} style={{ display:"flex", alignItems:"center", gap:8, flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ width:28, height:28, borderRadius:"50%", background:step===s.n?"#e85d24":step>s.n?"#22c55e":"rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:800, color:"white", flexShrink:0 }}>
                      {step>s.n?<Check style={{ width:14,height:14 }}/>:s.n}
                    </div>
                    <span style={{ fontSize:12, fontWeight:600, color:step===s.n?tc:mc }}>{s.l}</span>
                  </div>
                  {i===0 && <div style={{ flex:1, height:1, background:step>1?"#22c55e":cbr, borderRadius:1 }} />}
                </div>
              ))}
            </div>

            {step===1 ? <LeftContent /> : (
              <>
                {/* Back button */}
                <button onClick={()=>setStep(1)} style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 14px", background:cbg, border:`0.5px solid ${cbr}`, borderRadius:10, fontSize:13, fontWeight:600, color:mc, cursor:"pointer", fontFamily:"inherit", marginBottom:14 }}>
                  ← Back to Products
                </button>

                {/* Order summary mini */}
                <div style={{ background:"rgba(232,93,36,0.06)", border:"0.5px solid rgba(232,93,36,0.15)", borderRadius:12, padding:"12px 14px", marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0 }}>{selectedCustomer?.shop_name||selectedCustomer?.name}</p>
                      <p style={{ fontSize:11, color:mc, margin:"2px 0 0" }}>{items.length} items · Rs.{subtotal.toFixed(0)}</p>
                    </div>
                    <span style={{ fontSize:20, fontWeight:900, color:"#e85d24" }}>Rs.{grandTotal.toFixed(0)}</span>
                  </div>
                </div>

                <RightContent />
              </>
            )}
          </>
        ) : (
          /* DESKTOP: Side-by-side layout */
          <div style={{ display:"grid", gridTemplateColumns:"1.1fr 0.9fr", gap:20, alignItems:"start" }}>
            <div><LeftContent /></div>
            <div style={{ position:"sticky", top:76 }}><RightContent /></div>
          </div>
        )}
      </div>

      {showScanner && <BarcodeScanner onDetected={handleBarcode} onClose={()=>setShowScanner(false)} />}
    </div>
  );
}
