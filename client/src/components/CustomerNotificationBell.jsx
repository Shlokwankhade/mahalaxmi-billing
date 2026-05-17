import { useState, useEffect, useRef } from "react";
import { Bell, X } from "lucide-react";
import { useRealtimeOrderStatus } from "../hooks/useRealtime";
import { useCustomerAuthStore } from "../store/authStore";
import useThemeStore from "../store/themeStore";
import toast from "react-hot-toast";

const KEY  = "cust_notifs";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)||"[]"); } catch { return []; } };
const save = (n) => localStorage.setItem(KEY, JSON.stringify(n.slice(0,30)));

export default function CustomerNotificationBell() {
  const [notifs, setNotifs] = useState(load);
  const [open,   setOpen]   = useState(false);
  const { customer }        = useCustomerAuthStore();
  const { theme }           = useThemeStore();
  const dk  = theme === "dark";
  const ref = useRef(null);
  const unread = notifs.filter(n => !n.read).length;
  const customerId = customer?.customer_id || customer?.customers?.id;

  const add = (n) => setNotifs(prev => {
    const next = [{ ...n, id:Date.now(), read:false, time:new Date().toISOString() }, ...prev];
    save(next); return next;
  });

  useRealtimeOrderStatus(customerId, (order) => {
    const map = {
      confirmed: { msg:"Your order has been confirmed! 🎉", icon:"✅" },
      rejected:  { msg:"Your order was rejected. Contact store.", icon:"❌" },
      invoiced:  { msg:"Invoice created! Check Invoices tab.", icon:"🧾" },
    };
    const entry = map[order.status];
    if (entry) { add({ title:"Order Update", message:entry.msg, icon:entry.icon }); toast(entry.msg, { duration:5000 }); }
  });

  const markRead = () => setNotifs(prev => { const n=prev.map(x=>({...x,read:true})); save(n); return n; });
  const clear    = () => { setNotifs([]); save([]); };

  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const bg  = dk ? "#111120" : "#ffffff";
  const bdr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <button onClick={()=>{ setOpen(!open); if (!open) markRead(); }}
        style={{ position:"relative",width:34,height:34,border:`0.5px solid ${bdr}`,background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)",borderRadius:9,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:tc }}>
        <Bell style={{ width:15,height:15 }} />
        {unread > 0 && <span style={{ position:"absolute",top:-4,right:-4,width:16,height:16,background:"#e85d24",color:"white",borderRadius:"50%",fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center" }}>{unread}</span>}
      </button>

      {open && (
        <div style={{ position:"absolute",top:42,right:0,width:280,background:bg,border:`0.5px solid ${bdr}`,borderRadius:12,boxShadow:"0 8px 32px rgba(0,0,0,0.2)",zIndex:500,overflow:"hidden" }}>
          <div style={{ padding:"10px 14px",borderBottom:`0.5px solid ${bdr}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <span style={{ fontSize:12,fontWeight:700,color:tc }}>Order Updates</span>
            <div style={{ display:"flex",gap:6 }}>
              {notifs.length > 0 && <button onClick={clear} style={{ fontSize:10,color:mc,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>Clear</button>}
              <button onClick={()=>setOpen(false)} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,display:"flex" }}><X style={{ width:13,height:13 }} /></button>
            </div>
          </div>
          <div style={{ maxHeight:260,overflowY:"auto" }}>
            {notifs.length === 0 ? (
              <div style={{ textAlign:"center",padding:24,color:mc }}>
                <Bell style={{ width:22,height:22,margin:"0 auto 8px",opacity:0.3 }} />
                <p style={{ fontSize:11,margin:0 }}>No updates yet</p>
              </div>
            ) : notifs.map(n => (
              <div key={n.id} style={{ display:"flex",gap:8,padding:"9px 14px",borderBottom:`0.5px solid ${bdr}`,background:!n.read?dk?"rgba(232,93,36,0.05)":"rgba(232,93,36,0.03)":"transparent" }}>
                <div style={{ width:30,height:30,borderRadius:8,background:"rgba(232,93,36,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0 }}>{n.icon||"🔔"}</div>
                <div style={{ flex:1,minWidth:0 }}>
                  <p style={{ fontSize:11,fontWeight:700,color:tc,margin:0 }}>{n.title}</p>
                  <p style={{ fontSize:10,color:mc,margin:"2px 0 0",lineHeight:1.4 }}>{n.message}</p>
                  <p style={{ fontSize:9,color:mc,margin:"2px 0 0" }}>{n.time ? new Date(n.time).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}) : ""}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}