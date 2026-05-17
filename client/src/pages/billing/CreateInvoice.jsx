import { useEffect, useState } from "react";
import { Search, Plus, Trash2, FileDown, User, Package, X, CheckCircle, MessageCircle } from "lucide-react";
import { productAPI, customerAPI, invoiceAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function CreateInvoice() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [showCustomerList, setShowCustomerList] = useState(false);
  const [showProductList, setShowProductList] = useState(false);
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCust, setNewCust] = useState({ name:"",phone:"",shop_name:"",type:"shop" });
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    customerAPI.getAll().then(r=>setCustomers(r.data.data||[]));
    productAPI.getAll({ limit:300 }).then(r=>setProducts(r.data.data||[]));
  }, []);

  const filteredCust = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.shop_name||"").toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.phone||"").includes(customerSearch)
  );

  const filteredProd = products.filter(p =>
    (p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase())) && p.available_stock > 0
  ).slice(0,10);

  const addItem = (product) => {
    const exists = items.find(i=>i.product_id===product.id);
    if (exists) {
      setItems(items.map(i=>i.product_id===product.id ? {...i,quantity:i.quantity+1,total:(i.quantity+1)*i.unit_price*(1-i.discount_percent/100)} : i));
    } else {
      setItems([...items,{product_id:product.id,product_name:product.name,sku:product.sku,quantity:1,unit_price:product.selling_price,discount_percent:0,total:product.selling_price,available_stock:product.available_stock,image_url:product.image_url}]);
    }
    setProductSearch("");
    setShowProductList(false);
  };

  const updateItem = (idx, field, value) => {
    setItems(items.map((item,i) => {
      if (i!==idx) return item;
      const updated = {...item,[field]:+value};
      updated.total = updated.quantity * updated.unit_price * (1 - updated.discount_percent/100);
      return updated;
    }));
  };

  const removeItem = (idx) => setItems(items.filter((_,i)=>i!==idx));

  const subtotal = items.reduce((s,i)=>s+i.total,0);
  const discountAmt = (subtotal*discount)/100;
  const taxAmt = ((subtotal-discountAmt)*tax)/100;
  const grandTotal = subtotal-discountAmt+taxAmt;
  const amountDue = grandTotal-amountPaid;

  const addCustomer = async () => {
    if (!newCust.name||!newCust.phone) return toast.error("Name and phone required");
    try {
      const res = await customerAPI.create(newCust);
      setCustomers(c=>[...c,res.data.data]);
      setSelectedCustomer(res.data.data);
      setShowNewCustomer(false);
      setNewCust({name:"",phone:"",shop_name:"",type:"shop"});
      toast.success("Customer added!");
    } catch(e) { toast.error(e.response?.data?.message||"Error"); }
  };

  const downloadPDF = async (invoiceId, invoiceNumber) => {
    try {
      const res = await invoiceAPI.getPDF(invoiceId);
      const url = URL.createObjectURL(new Blob([res.data],{type:"application/pdf"}));
      const a = document.createElement("a"); a.href=url; a.download="Invoice-"+invoiceNumber+".pdf"; a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded!");
    } catch { toast.error("PDF download failed"); }
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) return toast.error("Select a customer");
    if (items.length===0) return toast.error("Add at least one product");
    for (const item of items) {
      if (item.quantity > item.available_stock) return toast.error("Insufficient stock for "+item.product_name);
      if (item.quantity <= 0) return toast.error("Quantity must be at least 1");
    }
    setLoading(true);
    try {
      const res = await invoiceAPI.create({
        customer_id: selectedCustomer.id,
        items: items.map(i=>({product_id:i.product_id,quantity:i.quantity,unit_price:i.unit_price,discount_percent:i.discount_percent})),
        discount_percent:+discount, tax_percent:+tax, payment_method:paymentMethod, amount_paid:+amountPaid, notes
      });
      const inv = res.data.data;
      setSuccess(inv);
      toast.success("Invoice "+inv.invoice_number+" created!");
      await downloadPDF(inv.id, inv.invoice_number);
      setItems([]); setSelectedCustomer(null); setAmountPaid(0); setDiscount(0); setTax(0); setNotes("");
      productAPI.getAll({limit:300}).then(r=>setProducts(r.data.data||[]));
    } catch(e) { toast.error(e.response?.data?.message||"Error creating invoice"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{padding:window.innerWidth<768?12:24,maxWidth:1200,fontFamily:"Inter,system-ui,sans-serif",background:"var(--bg)"}}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"var(--text)",margin:0}}>New Invoice</h1>
        <p style={{fontSize:12,color:"var(--text-muted)",margin:"4px 0 0"}}>Create invoice and download PDF automatically</p>
      </div>

      {success && (
        <div style={{background:"#f0fdf4",border:"0.5px solid #86efac",borderRadius:12,padding:"14px 16px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <CheckCircle style={{width:20,height:20,color:"#15803d"}} />
            <div>
              <p style={{fontSize:13,fontWeight:700,color:"#15803d",margin:0}}>Invoice {success.invoice_number} created!</p>
              <p style={{fontSize:11,color:"#15803d",margin:"2px 0 0"}}>PDF downloaded automatically</p>
            </div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>downloadPDF(success.id,success.invoice_number)} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 14px",background:"#15803d",color:"var(--text)",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>
              <FileDown style={{width:14,height:14}} /> Download Again
            </button>
            <button onClick={()=>setSuccess(null)} style={{padding:"7px 12px",background:"transparent",color:"#15803d",border:"0.5px solid #86efac",borderRadius:8,fontSize:12,cursor:"pointer"}}>Dismiss</button>
          </div>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16}}>
        {/* LEFT */}
        <div style={{display:"flex",flexDirection:"column",gap:14}}>

          {/* Customer */}
          <div style={{background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:16}}>
            <p style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:12}}>Customer / Shop</p>
            {selectedCustomer ? (
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"#fff7f3",border:"0.5px solid #fed7aa",borderRadius:10,padding:"12px 14px"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:36,height:36,background:"#e85d24",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"var(--text)",flexShrink:0}}>
                    {(selectedCustomer.shop_name||selectedCustomer.name)[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={{fontSize:13,fontWeight:700,color:"var(--text)",margin:0}}>{selectedCustomer.name}</p>
                    {selectedCustomer.shop_name && <p style={{fontSize:11,color:"var(--text-muted)",margin:"2px 0 0"}}>{selectedCustomer.shop_name}</p>}
                    <p style={{fontSize:11,color:"var(--text-muted)",margin:"2px 0 0"}}>{selectedCustomer.phone}</p>
                  </div>
                </div>
                <button onClick={()=>setSelectedCustomer(null)} style={{fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>Change</button>
              </div>
            ) : (
              <div>
                <div style={{position:"relative",marginBottom:8}}>
                  <Search style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"var(--text-muted)"}} />
                  <input style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:9,padding:"9px 12px 9px 32px",fontSize:12,outline:"none",background:"var(--bg-input)"}}
                    placeholder="Search customer by name, shop or phone..."
                    value={customerSearch}
                    onChange={e=>{setCustomerSearch(e.target.value);setShowCustomerList(true)}}
                    onFocus={()=>setShowCustomerList(true)} />
                </div>
                {showCustomerList && customerSearch && (
                  <div style={{border:"0.5px solid var(--border-md)",borderRadius:9,maxHeight:200,overflowY:"auto",marginBottom:8,background:"var(--bg-card)",boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}}>
                    {filteredCust.length===0 ? (
                      <div style={{padding:"12px 16px",fontSize:12,color:"var(--text-muted)",textAlign:"center"}}>
                        No customer found
                        <button onClick={()=>setShowNewCustomer(true)} style={{display:"block",margin:"6px auto 0",fontSize:12,fontWeight:700,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>+ Add New Customer</button>
                      </div>
                    ) : filteredCust.map(c=>(
                      <button key={c.id} onClick={()=>{setSelectedCustomer(c);setCustomerSearch("");setShowCustomerList(false);}}
                        style={{width:"100%",textAlign:"left",padding:"10px 14px",border:"none",background:"transparent",cursor:"pointer",borderBottom:"0.5px solid #f9fafb",transition:"background 0.1s"}}
                        onMouseEnter={e=>e.currentTarget.style.background="#f9fafb"}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <p style={{fontSize:12,fontWeight:700,color:"var(--text)",margin:0}}>{c.name} {c.shop_name&&<span style={{color:"var(--text-muted)",fontWeight:400}}>— {c.shop_name}</span>}</p>
                        <p style={{fontSize:10,color:"var(--text-muted)",margin:"2px 0 0"}}>{c.phone} · {c.type}</p>
                      </button>
                    ))}
                  </div>
                )}
                <button onClick={()=>setShowNewCustomer(true)} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer",padding:0}}>
                  <Plus style={{width:14,height:14}} /> Add New Customer
                </button>
                {showNewCustomer && (
                  <div style={{marginTop:12,padding:14,background:"var(--bg-input)",borderRadius:10,border:"0.5px solid var(--border-md)"}}>
                    <p style={{fontSize:12,fontWeight:700,color:"var(--text)",marginBottom:10}}>Quick Add Customer</p>
                    <div style={{display:"grid",gridTemplateColumns:window.innerWidth<768?"1fr":"1fr 1fr",gap:10,marginBottom:10}}>
                      <div><label style={{fontSize:10,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:4}}>Name *</label><input className="input" value={newCust.name} onChange={e=>setNewCust({...newCust,name:e.target.value})} /></div>
                      <div><label style={{fontSize:10,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:4}}>Phone *</label><input className="input" value={newCust.phone} onChange={e=>setNewCust({...newCust,phone:e.target.value})} /></div>
                      <div><label style={{fontSize:10,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:4}}>Shop Name</label><input className="input" value={newCust.shop_name} onChange={e=>setNewCust({...newCust,shop_name:e.target.value})} /></div>
                      <div><label style={{fontSize:10,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:4}}>Type</label>
                        <select className="input" value={newCust.type} onChange={e=>setNewCust({...newCust,type:e.target.value})}>
                          <option value="retail">Retail</option><option value="wholesale">Wholesale</option><option value="shop">Shop</option>
                        </select>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:8}}>
                      <button onClick={addCustomer} className="btn-primary" style={{fontSize:12}}>Save Customer</button>
                      <button onClick={()=>setShowNewCustomer(false)} className="btn-secondary" style={{fontSize:12}}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Products */}
          <div style={{background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:16}}>
            <p style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:12}}>Products</p>
            <div style={{position:"relative",marginBottom:12}}>
              <Search style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"var(--text-muted)"}} />
              <input style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:9,padding:"9px 12px 9px 32px",fontSize:12,outline:"none",background:"var(--bg-input)"}}
                placeholder="Search and add products by name or SKU..."
                value={productSearch}
                onChange={e=>{setProductSearch(e.target.value);setShowProductList(true)}}
                onFocus={()=>setShowProductList(true)} />
            </div>
            {showProductList && productSearch && (
              <div style={{border:"0.5px solid var(--border-md)",borderRadius:9,maxHeight:220,overflowY:"auto",marginBottom:12,background:"var(--bg-card)",boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}}>
                {filteredProd.length===0 ? <div style={{padding:"12px 16px",fontSize:12,color:"var(--text-muted)",textAlign:"center"}}>No products in stock</div>
                : filteredProd.map(p=>(
                  <button key={p.id} onClick={()=>addItem(p)}
                    style={{width:"100%",textAlign:"left",padding:"10px 14px",border:"none",background:"transparent",cursor:"pointer",borderBottom:"0.5px solid #f9fafb",display:"flex",alignItems:"center",gap:10}}
                    onMouseEnter={e=>e.currentTarget.style.background="#f9fafb"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <div style={{width:32,height:32,borderRadius:7,overflow:"hidden",background:"var(--bg-hover)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {p.image_url ? <img src={p.image_url} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} /> : <Package style={{width:14,height:14,color:"#d1d5db"}} />}
                    </div>
                    <div style={{flex:1}}>
                      <p style={{fontSize:12,fontWeight:700,color:"var(--text)",margin:0}}>{p.name}</p>
                      <p style={{fontSize:10,color:"var(--text-muted)",margin:"2px 0 0"}}>{p.sku} · {p.available_stock} in stock</p>
                    </div>
                    <span style={{fontSize:13,fontWeight:800,color:"var(--text)",flexShrink:0}}>Rs.{p.selling_price}</span>
                  </button>
                ))}
              </div>
            )}

            {items.length===0 ? (
              <div style={{border:"2px dashed #e5e7eb",borderRadius:10,padding:32,textAlign:"center",color:"#d1d5db"}}>
                <Package style={{width:36,height:36,margin:"0 auto 10px"}} />
                <p style={{fontSize:13,margin:0}}>Search and add products above</p>
              </div>
            ) : (
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{background:"var(--bg-input)",borderBottom:"0.5px solid #f0f0f0"}}>
                      <th style={{padding:"8px 10px",textAlign:"left",fontSize:10,fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase"}}>Product</th>
                      <th style={{padding:"8px 6px",textAlign:"center",fontSize:10,fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase",width:80}}>Qty</th>
                      <th style={{padding:"8px 6px",textAlign:"center",fontSize:10,fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase",width:90}}>Price</th>
                      <th style={{padding:"8px 6px",textAlign:"center",fontSize:10,fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase",width:70}}>Disc%</th>
                      <th style={{padding:"8px 6px",textAlign:"right",fontSize:10,fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase",width:90}}>Total</th>
                      <th style={{width:32}}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item,idx)=>(
                      <tr key={idx} style={{borderBottom:"0.5px solid #f9fafb"}}>
                        <td style={{padding:"10px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:8}}>
                            <div style={{width:28,height:28,borderRadius:6,overflow:"hidden",background:"var(--bg-hover)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                              {item.image_url ? <img src={item.image_url} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} /> : <Package style={{width:12,height:12,color:"#d1d5db"}} />}
                            </div>
                            <div>
                              <p style={{fontSize:12,fontWeight:700,color:"var(--text)",margin:0}}>{item.product_name}</p>
                              <p style={{fontSize:10,color:"var(--text-muted)",margin:"1px 0 0"}}>{item.sku} · {item.available_stock} avail.</p>
                            </div>
                          </div>
                        </td>
                        <td style={{padding:"10px 6px"}}>
                          <input type="number" min="1" max={item.available_stock} value={item.quantity} onChange={e=>updateItem(idx,"quantity",e.target.value)}
                            style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:7,padding:"5px 8px",textAlign:"center",fontSize:13,fontWeight:700,outline:"none"}} />
                        </td>
                        <td style={{padding:"10px 6px"}}>
                          <input type="number" min="0" value={item.unit_price} onChange={e=>updateItem(idx,"unit_price",e.target.value)}
                            style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:7,padding:"5px 8px",textAlign:"center",fontSize:12,outline:"none"}} />
                        </td>
                        <td style={{padding:"10px 6px"}}>
                          <input type="number" min="0" max="100" value={item.discount_percent} onChange={e=>updateItem(idx,"discount_percent",e.target.value)}
                            style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:7,padding:"5px 8px",textAlign:"center",fontSize:12,outline:"none"}} />
                        </td>
                        <td style={{padding:"10px 6px",textAlign:"right",fontWeight:800,color:"var(--text)",fontSize:13}}>Rs.{item.total.toFixed(0)}</td>
                        <td style={{padding:"10px 4px"}}>
                          <button onClick={()=>removeItem(idx)} style={{width:24,height:24,borderRadius:6,border:"none",background:"#fee2e2",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#b91c1c"}}>
                            <X style={{width:12,height:12}} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {/* Summary */}
          <div style={{background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:16}}>
            <p style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:14}}>Invoice Summary</p>
            <div style={{display:"flex",flexDirection:"column",gap:8,fontSize:12}}>
              <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"var(--text-muted)"}}>Subtotal</span><span style={{fontWeight:600}}>Rs.{subtotal.toFixed(2)}</span></div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{color:"var(--text-muted)"}}>Discount %</span>
                <input type="number" min="0" max="100" value={discount} onChange={e=>setDiscount(e.target.value)} style={{width:70,border:"0.5px solid var(--border-md)",borderRadius:6,padding:"3px 8px",textAlign:"right",fontSize:12,outline:"none"}} />
              </div>
              <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"var(--text-muted)"}}>Discount Amt</span><span style={{color:"#b91c1c"}}>-Rs.{discountAmt.toFixed(2)}</span></div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{color:"var(--text-muted)"}}>Tax %</span>
                <input type="number" min="0" max="100" value={tax} onChange={e=>setTax(e.target.value)} style={{width:70,border:"0.5px solid var(--border-md)",borderRadius:6,padding:"3px 8px",textAlign:"right",fontSize:12,outline:"none"}} />
              </div>
              <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"var(--text-muted)"}}>Tax Amt</span><span style={{color:"#15803d"}}>+Rs.{taxAmt.toFixed(2)}</span></div>
              <div style={{borderTop:"1px solid #111827",paddingTop:10,marginTop:4,display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                <span style={{fontSize:14,fontWeight:800}}>Grand Total</span>
                <span style={{fontSize:22,fontWeight:900,color:"#e85d24"}}>Rs.{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div style={{background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:16}}>
            <p style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:14}}>Payment</p>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div>
                <label style={{fontSize:11,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:6}}>Payment Method</label>
                <div style={{display:"grid",gridTemplateColumns:window.innerWidth<768?"1fr":"1fr 1fr",gap:6}}>
                  {["cash","upi","card","credit","other"].map(m=>(
                    <button key={m} onClick={()=>setPaymentMethod(m)} style={{padding:"8px",border:"0.5px solid",borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",textTransform:"capitalize",transition:"all 0.15s",background:paymentMethod===m?"#111827":"white",color:paymentMethod===m?"white":"#6b7280",borderColor:paymentMethod===m?"#111827":"#e5e7eb"}}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{fontSize:11,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:6}}>Amount Paid (Rs.)</label>
                <input type="number" min="0" value={amountPaid} onChange={e=>setAmountPaid(e.target.value)} className="input" placeholder="0" style={{fontSize:16,fontWeight:700}} />
              </div>
              <div style={{padding:12,borderRadius:10,background:amountDue>0?"#fef2f2":"#f0fdf4",border:"0.5px solid "+(amountDue>0?"#fca5a5":"#86efac")}}>
                <p style={{fontSize:10,color:amountDue>0?"#b91c1c":"#15803d",margin:0,fontWeight:600}}>Amount Due</p>
                <p style={{fontSize:22,fontWeight:900,color:amountDue>0?"#b91c1c":"#15803d",margin:"4px 0 0"}}>Rs.{amountDue.toFixed(2)}</p>
                <p style={{fontSize:10,color:"var(--text-muted)",margin:"4px 0 0"}}>{amountDue>0?"Partial payment — due will be tracked":"Fully paid ✓"}</p>
              </div>
              <div>
                <label style={{fontSize:11,fontWeight:600,color:"var(--text-sub)",display:"block",marginBottom:6}}>Notes (optional)</label>
                <textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Cheque no., delivery info..." style={{width:"100%",border:"0.5px solid var(--border-md)",borderRadius:8,padding:"8px 10px",fontSize:12,resize:"none",outline:"none",height:60}} />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button onClick={handleSubmit} disabled={loading||items.length===0||!selectedCustomer}
            style={{width:"100%",padding:"14px",background:loading||items.length===0||!selectedCustomer?"#f3f4f6":"#e85d24",color:loading||items.length===0||!selectedCustomer?"#9ca3af":"white",border:"none",borderRadius:12,fontSize:14,fontWeight:800,cursor:loading||items.length===0||!selectedCustomer?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,transition:"all 0.2s"}}>
            <FileDown style={{width:18,height:18}} />
            {loading ? "Creating Invoice..." : "Create Invoice & Download PDF"}
          </button>
          {(!selectedCustomer||items.length===0) && (
            <p style={{fontSize:11,color:"var(--text-muted)",textAlign:"center",margin:0}}>
              {!selectedCustomer?"Select a customer first":items.length===0?"Add products to continue":""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}