import { useState, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Plus, Trash2, Download, Share2, User, Package, IndianRupee, CheckCircle } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

const STORE = { name:"Mahalaxmi Mobile Accessories", phone:"9359540810", address:"Warud, Maharashtra - 444906" };

export default function ReceiptGenerator() {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [isMobile] = useState(window.innerWidth < 768);
  const printRef = useRef();

  const [customer, setCustomer] = useState({ name:"", phone:"" });
  const [items, setItems] = useState([{ id:1, name:"", qty:1, price:"" }]);
  const [payment, setPayment] = useState({ method:"CASH", paid:"", note:"" });
  const [generated, setGenerated] = useState(false);
  const [receiptNo] = useState("RCP-" + Date.now().toString().slice(-6));
  const [date] = useState(new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }));

  const tc  = dk?"#ffffff":"#111118";
  const mc  = dk?"rgba(255,255,255,0.5)":"#6b6b8a";
  const cbg = dk?"#12121f":"#ffffff";
  const cbr = dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.08)";
  const ibg = dk?"rgba(255,255,255,0.04)":"#f9f9f9";
  const bg  = dk?"#07070f":"#f5f5ff";

  const addItem = () => setItems([...items, { id:Date.now(), name:"", qty:1, price:"" }]);
  const removeItem = (id) => { if(items.length===1) return; setItems(items.filter(i=>i.id!==id)); };
  const updateItem = (id, field, val) => setItems(items.map(i => i.id===id ? {...i,[field]:val} : i));

  const subtotal = items.reduce((s,i) => s + (Number(i.price)||0) * (Number(i.qty)||0), 0);
  const paid     = Number(payment.paid) || 0;
  const due      = Math.max(0, subtotal - paid);

  const validate = () => {
    if (!customer.name) { toast.error("Enter customer name"); return false; }
    if (!items[0].name || !items[0].price) { toast.error("Add at least one product"); return false; }
    if (!payment.paid) { toast.error("Enter amount paid"); return false; }
    return true;
  };

  const generate = () => { if(validate()) setGenerated(true); };

  const handleDownload = async () => {
    try {
      toast.loading("Generating PDF...", { id:"pdf" });
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation:"portrait", unit:"mm", format:"a5" });
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, w, h);
      pdf.save("Receipt-" + receiptNo + ".pdf");
      toast.success("PDF downloaded!", { id:"pdf" });
    } catch(e) {
      toast.error("Download failed. Try again.", { id:"pdf" });
      console.error(e);
    }
  };

  const handleShare = () => {
    const text = `*${STORE.name}*\nReceipt: ${receiptNo}\nDate: ${date}\n\nCustomer: ${customer.name}\nPhone: ${customer.phone}\n\nItems:\n${items.filter(i=>i.name&&i.price).map(i=>`• ${i.name} x${i.qty} = Rs.${(Number(i.price)*Number(i.qty)).toLocaleString("en-IN")}`).join("\n")}\n\nTotal: Rs.${subtotal.toLocaleString("en-IN")}\nPaid: Rs.${paid.toLocaleString("en-IN")}\nBalance Due: Rs.${due.toLocaleString("en-IN")}\n\nThank you for your purchase!\n${STORE.phone}`;
    const phone = customer.phone.replace(/\D/g,"");
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const inp = { width:"100%", background:ibg, border:`0.5px solid ${cbr}`, borderRadius:10, padding:"11px 12px", fontSize:14, color:tc, outline:"none", fontFamily:"inherit", boxSizing:"border-box" };

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", background:bg, fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <div style={{ marginBottom:16 }}>
        <h1 style={{ fontSize:isMobile?18:22, fontWeight:900, color:tc, margin:0 }}>Receipt Generator</h1>
        <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>Create instant receipts for walk-in customers</p>
      </div>

      {!generated ? (
        <div style={{ display:"flex", flexDirection:"column", gap:14, maxWidth:640 }}>

          {/* Customer */}
          <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:16, padding:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
              <div style={{ width:32, height:32, background:"rgba(232,93,36,0.1)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <User style={{ width:16, height:16, color:"#e85d24" }}/>
              </div>
              <p style={{ fontSize:14, fontWeight:700, color:tc, margin:0 }}>Customer Details</p>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:600, color:mc, display:"block", marginBottom:5 }}>Customer Name *</label>
                <input style={inp} placeholder="e.g. Ramesh Kumar" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:600, color:mc, display:"block", marginBottom:5 }}>Phone Number</label>
                <input style={inp} placeholder="9876543210" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} />
              </div>
            </div>
          </div>

          {/* Products */}
          <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:16, padding:16 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:32, height:32, background:"rgba(167,139,250,0.1)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Package style={{ width:16, height:16, color:"#a78bfa" }}/>
                </div>
                <p style={{ fontSize:14, fontWeight:700, color:tc, margin:0 }}>Products</p>
              </div>
              <button onClick={addItem} style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 14px", background:"rgba(232,93,36,0.1)", color:"#e85d24", border:"0.5px solid rgba(232,93,36,0.2)", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
                <Plus style={{ width:14, height:14 }}/> Add Item
              </button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 60px 90px 32px", gap:8, marginBottom:8 }}>
              {["Product Name","Qty","Price",""].map(h=><p key={h} style={{ fontSize:10, fontWeight:700, color:mc, margin:0, textTransform:"uppercase" }}>{h}</p>)}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {items.map((item,i)=>(
                <div key={item.id} style={{ display:"grid", gridTemplateColumns:"1fr 60px 90px 32px", gap:8, alignItems:"center" }}>
                  <input style={inp} placeholder={`Product ${i+1}`} value={item.name} onChange={e=>updateItem(item.id,"name",e.target.value)} />
                  <input style={{...inp,textAlign:"center"}} type="number" min="1" value={item.qty} onChange={e=>updateItem(item.id,"qty",e.target.value)} />
                  <input style={{...inp,textAlign:"right"}} type="number" placeholder="0" value={item.price} onChange={e=>updateItem(item.id,"price",e.target.value)} />
                  <button onClick={()=>removeItem(item.id)} style={{ width:32, height:32, background:"rgba(239,68,68,0.1)", border:"0.5px solid rgba(239,68,68,0.2)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#ef4444" }}>
                    <Trash2 style={{ width:14, height:14 }}/>
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop:12, padding:"10px 12px", background:dk?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.03)", borderRadius:10, display:"flex", justifyContent:"space-between" }}>
              <p style={{ fontSize:13, color:mc, margin:0 }}>Subtotal</p>
              <p style={{ fontSize:15, fontWeight:800, color:"#e85d24", margin:0 }}>Rs.{subtotal.toLocaleString("en-IN")}</p>
            </div>
          </div>

          {/* Payment */}
          <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:16, padding:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
              <div style={{ width:32, height:32, background:"rgba(34,197,94,0.1)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <IndianRupee style={{ width:16, height:16, color:"#22c55e" }}/>
              </div>
              <p style={{ fontSize:14, fontWeight:700, color:tc, margin:0 }}>Payment</p>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:600, color:mc, display:"block", marginBottom:5 }}>Payment Method</label>
                <select style={{...inp,cursor:"pointer"}} value={payment.method} onChange={e=>setPayment({...payment,method:e.target.value})}>
                  {["CASH","UPI","CARD","CREDIT"].map(m=><option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:600, color:mc, display:"block", marginBottom:5 }}>Amount Paid (Rs.) *</label>
                <input style={inp} type="number" placeholder="0" value={payment.paid} onChange={e=>setPayment({...payment,paid:e.target.value})} />
              </div>
            </div>
            <div>
              <label style={{ fontSize:11, fontWeight:600, color:mc, display:"block", marginBottom:5 }}>Note (Optional)</label>
              <input style={inp} placeholder="e.g. Balance due next week..." value={payment.note} onChange={e=>setPayment({...payment,note:e.target.value})} />
            </div>
            <div style={{ marginTop:12, display:"flex", flexDirection:"column", gap:6 }}>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <p style={{ fontSize:12, color:mc, margin:0 }}>Total</p>
                <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0 }}>Rs.{subtotal.toLocaleString("en-IN")}</p>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <p style={{ fontSize:12, color:mc, margin:0 }}>Paid</p>
                <p style={{ fontSize:13, fontWeight:700, color:"#22c55e", margin:0 }}>Rs.{paid.toLocaleString("en-IN")}</p>
              </div>
              {due>0 && <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 10px", background:"rgba(239,68,68,0.08)", borderRadius:8, border:"0.5px solid rgba(239,68,68,0.2)" }}>
                <p style={{ fontSize:12, fontWeight:700, color:"#ef4444", margin:0 }}>Balance Due</p>
                <p style={{ fontSize:13, fontWeight:800, color:"#ef4444", margin:0 }}>Rs.{due.toLocaleString("en-IN")}</p>
              </div>}
              {due===0&&paid>0 && <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 10px", background:"rgba(34,197,94,0.08)", borderRadius:8, border:"0.5px solid rgba(34,197,94,0.2)" }}>
                <p style={{ fontSize:12, fontWeight:700, color:"#22c55e", margin:0 }}>Fully Paid</p>
                <p style={{ fontSize:13, fontWeight:800, color:"#22c55e", margin:0 }}>Rs.{paid.toLocaleString("en-IN")}</p>
              </div>}
            </div>
          </div>

          <button onClick={generate} style={{ padding:"16px", background:"#e85d24", color:"white", border:"none", borderRadius:14, fontSize:16, fontWeight:800, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 8px 32px rgba(232,93,36,0.3)", display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
            <CheckCircle style={{ width:20, height:20 }}/> Generate Receipt
          </button>
        </div>

      ) : (
        <div style={{ maxWidth:560, animation:"fadeUp 0.4s ease" }}>
          <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
            <button onClick={()=>setGenerated(false)} style={{ padding:"10px 18px", background:cbg, color:mc, border:`0.5px solid ${cbr}`, borderRadius:10, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
              Back
            </button>
            <button onClick={()=>{ setGenerated(false); setCustomer({name:"",phone:""}); setItems([{id:1,name:"",qty:1,price:""}]); setPayment({method:"CASH",paid:"",note:""}); }} style={{ padding:"10px 18px", background:"rgba(167,139,250,0.15)", color:"#a78bfa", border:"0.5px solid rgba(167,139,250,0.3)", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap" }}>
              + New Receipt
            </button>
            <button onClick={handleDownload} style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 18px", background:"#e85d24", color:"white", border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", flex:1, justifyContent:"center" }}>
              <Download style={{ width:16, height:16 }}/> Download Receipt
            </button>
            {customer.phone && (
              <button onClick={handleShare} style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 18px", background:"#22c55e", color:"white", border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", flex:1, justifyContent:"center" }}>
                <Share2 style={{ width:16, height:16 }}/> WhatsApp
              </button>
            )}
          </div>

          <div ref={printRef} style={{ background:"#ffffff", fontFamily:"Arial,sans-serif", maxWidth:480, margin:"0 auto" }}>

            {/* Header */}
            <div style={{ background:"linear-gradient(135deg,#111827,#1f2937)", padding:"24px 20px 20px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ flex:1 }}>
                  <div style={{ width:40, height:40, background:"#e85d24", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:10 }}>
                    <span style={{ fontSize:20, fontWeight:900, color:"white" }}>M</span>
                  </div>
                  <p style={{ fontSize:16, fontWeight:900, color:"#ffffff", margin:0, lineHeight:1.2 }}>Mahalaxmi Mobile</p>
                  <p style={{ fontSize:16, fontWeight:900, color:"#e85d24", margin:0, lineHeight:1.2 }}>Accessories</p>
                  <p style={{ fontSize:9, color:"rgba(255,255,255,0.55)", margin:"8px 0 0", lineHeight:1.5 }}>U&i Authorised Distributor{"\n"}Warud, Maharashtra - 444906{"\n"}Ph: 9359540810</p>
                </div>
                <div style={{ background:"#e85d24", padding:"14px 16px", borderRadius:14, textAlign:"center", minWidth:110, flexShrink:0 }}>
                  <p style={{ fontSize:13, fontWeight:900, color:"white", margin:0, letterSpacing:"0.08em" }}>RECEIPT</p>
                  <div style={{ width:"100%", height:1, background:"rgba(255,255,255,0.3)", margin:"6px 0" }}/>
                  <p style={{ fontSize:12, fontWeight:700, color:"white", margin:0 }}>{receiptNo}</p>
                  <p style={{ fontSize:10, color:"rgba(255,255,255,0.8)", margin:"4px 0 0" }}>{date}</p>
                </div>
              </div>
            </div>

            {/* Customer Bar */}
            <div style={{ background:"#fff7f3", padding:"14px 20px", borderBottom:"2px solid #e85d24" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ fontSize:9, fontWeight:800, color:"#e85d24", margin:"0 0 4px", letterSpacing:"0.1em", textTransform:"uppercase" }}>Bill To</p>
                  <p style={{ fontSize:17, fontWeight:900, color:"#111827", margin:0 }}>{customer.name}</p>
                  {customer.phone && <p style={{ fontSize:11, color:"#6b7280", margin:"3px 0 0" }}>📱 {customer.phone}</p>}
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ background:"#111827", padding:"4px 10px", borderRadius:6, marginBottom:4 }}>
                    <p style={{ fontSize:10, fontWeight:700, color:"#e85d24", margin:0 }}>{payment.method}</p>
                  </div>
                  <p style={{ fontSize:10, color:"#9ca3af", margin:0 }}>{date}</p>
                </div>
              </div>
            </div>

            {/* Items */}
            <div style={{ padding:"0 20px" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", marginTop:12 }}>
                <thead>
                  <tr style={{ background:"#111827", borderRadius:8 }}>
                    <th style={{ padding:"9px 10px", fontSize:10, fontWeight:700, color:"#9ca3af", textAlign:"left", borderRadius:"8px 0 0 0" }}>#</th>
                    <th style={{ padding:"9px 10px", fontSize:10, fontWeight:700, color:"white", textAlign:"left" }}>PRODUCT</th>
                    <th style={{ padding:"9px 10px", fontSize:10, fontWeight:700, color:"#9ca3af", textAlign:"center" }}>QTY</th>
                    <th style={{ padding:"9px 10px", fontSize:10, fontWeight:700, color:"#9ca3af", textAlign:"right" }}>RATE</th>
                    <th style={{ padding:"9px 10px", fontSize:10, fontWeight:700, color:"#e85d24", textAlign:"right", borderRadius:"0 8px 0 0" }}>AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {items.filter(i=>i.name&&i.price).map((item,i)=>(
                    <tr key={item.id} style={{ borderBottom:"1px solid #f3f4f6" }}>
                      <td style={{ padding:"10px", fontSize:11, color:"#9ca3af" }}>{i+1}</td>
                      <td style={{ padding:"10px", fontSize:13, fontWeight:700, color:"#111827" }}>{item.name}</td>
                      <td style={{ padding:"10px", fontSize:12, color:"#374151", textAlign:"center" }}>
                        <span style={{ background:"#f3f4f6", padding:"2px 8px", borderRadius:12, fontWeight:600 }}>{item.qty}</span>
                      </td>
                      <td style={{ padding:"10px", fontSize:12, color:"#6b7280", textAlign:"right" }}>Rs.{Number(item.price).toLocaleString("en-IN")}</td>
                      <td style={{ padding:"10px", fontSize:13, fontWeight:800, color:"#111827", textAlign:"right" }}>Rs.{(Number(item.price)*Number(item.qty)).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div style={{ padding:"12px 20px 16px" }}>
              <div style={{ background:"#f9fafb", borderRadius:12, padding:"12px 14px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px dashed #e5e7eb" }}>
                  <p style={{ fontSize:12, color:"#6b7280", margin:0 }}>Subtotal</p>
                  <p style={{ fontSize:13, fontWeight:700, color:"#374151", margin:0 }}>Rs.{subtotal.toLocaleString("en-IN")}</p>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px dashed #e5e7eb" }}>
                  <p style={{ fontSize:12, color:"#6b7280", margin:0 }}>Paid ({payment.method})</p>
                  <p style={{ fontSize:13, fontWeight:700, color:"#16a34a", margin:0 }}>Rs.{paid.toLocaleString("en-IN")}</p>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 12px", background:"#111827", borderRadius:10, margin:"8px 0 6px" }}>
                  <p style={{ fontSize:14, fontWeight:800, color:"white", margin:0 }}>GRAND TOTAL</p>
                  <p style={{ fontSize:16, fontWeight:900, color:"#e85d24", margin:0 }}>Rs.{subtotal.toLocaleString("en-IN")}</p>
                </div>
                {due>0 ? (
                  <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 12px", background:"#fef2f2", border:"1.5px solid #fca5a5", borderRadius:10 }}>
                    <p style={{ fontSize:12, fontWeight:800, color:"#b91c1c", margin:0 }}>⚠️ Balance Due</p>
                    <p style={{ fontSize:14, fontWeight:900, color:"#b91c1c", margin:0 }}>Rs.{due.toLocaleString("en-IN")}</p>
                  </div>
                ) : (
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 12px", background:"#f0fdf4", border:"1.5px solid #86efac", borderRadius:10 }}>
                    <p style={{ fontSize:12, fontWeight:800, color:"#15803d", margin:0 }}>✅ FULLY PAID</p>
                    <p style={{ fontSize:13, fontWeight:900, color:"#15803d", margin:0 }}>Rs.{paid.toLocaleString("en-IN")}</p>
                  </div>
                )}
              </div>
            </div>
          {payment.note && <div style={{ padding:"0 24px 12px" }}>
              <p style={{ fontSize:10, color:"#6b7280", margin:0 }}>Note: {payment.note}</p>
            </div>}

            <div style={{ background:"#111827", padding:"12px 24px", textAlign:"center" }}>
              <p style={{ fontSize:10, color:"rgba(255,255,255,0.6)", margin:0 }}>{STORE.name} | Ph: {STORE.phone}</p>
              <p style={{ fontSize:10, color:"rgba(255,255,255,0.5)", margin:"4px 0 0" }}>Thank you for your purchase! Visit again.</p>
            </div>
          </div>

          <button onClick={()=>{ setGenerated(false); setCustomer({name:"",phone:""}); setItems([{id:1,name:"",qty:1,price:""}]); setPayment({method:"CASH",paid:"",note:""}); }}
            style={{ width:"100%", marginTop:14, padding:"13px", background:"transparent", color:mc, border:`0.5px solid ${cbr}`, borderRadius:12, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
            + New Receipt
          </button>
        </div>
      )}
    </div>
  );
}