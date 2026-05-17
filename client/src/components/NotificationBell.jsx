import { useState, useEffect, useRef } from "react";
import { Bell, X } from "lucide-react";
import { useRealtimeOrders } from "../hooks/useRealtime";
import useThemeStore from "../store/themeStore";
import toast from "react-hot-toast";

const KEY = "mahalaxmi_notifs";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)||"[]"); } catch { return []; } };
const save = (n) => localStorage.setItem(KEY, JSON.stringify(n.slice(0,50)));

export default function NotificationBell() {
  const [notifs, setNotifs] = useState(load);
  const [open, setOpen] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const ref = useRef(null);
  const unread = notifs.filter(n=>!n.read).length;

  const add = (n) => setNotifs(prev => {
    const next = [{ ...n, id:Date.now(), read:false, time:new Date().toISOString() }, ...prev];
    save(next); return next;
  });

  useRealtimeOrders((order) => {
    add({ type:"order", title:"New Order Request", message:`${order.customer_name} — Rs.${Number(order.total_amount).toLocaleString("en-IN")}`, icon:"🛍️" });
    toast(`🛍️ New order from ${order.customer_name}!`, { duration:4000 });
  });

  const markRead = () => setNotifs(prev => { const n=prev.map(x=>({...x,read:true})); save(n); return n; });
  const clear = () => { setNotifs([]); save([]); };
  const remove = (id) => setNotifs(prev => { const n=prev.filter(x=>x.id!==id); save(n); return n; });

  useEffect(() => {
    const fn = (e) => { if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const bg  = dk ? "#111120" : "#ffffff";
  const bdr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <button onClick={()=>{ setOpen(!open); if(!open) markRead(); }}
        style={{ position:"relative", width:36, height:36, border:`0.5px solid ${bdr}`, background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)", borderRadius:9, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:tc }}>
        <Bell style={{ width:16, height:16 }} />
        {unread > 0 && <span style={{ position:"absolute", top:-4, right:-4, width:18, height:18, background:"#e85d24", color:"white", borderRadius:"50%", fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread>9?"9+":unread}</span>}
      </button>
      {open && (
        <div style={{ position:"absolute", top:44, right:0, width:300, background:bg, border:`0.5px solid ${bdr}`, borderRadius:14, boxShadow:"0 8px 32px rgba(0,0,0,0.2)", zIndex:500, overflow:"hidden" }}>
          <div style={{ padding:"12px 16px", borderBottom:`0.5px solid ${bdr}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:13, fontWeight:700, color:tc }}>Notifications</span>
              {unread>0 && <span style={{ background:"rgba(232,93,36,0.12)", color:"#e85d24", fontSize:10, fontWeight:700, padding:"1px 7px", borderRadius:20 }}>{unread} new</span>}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              {notifs.length>0 && <button onClick={clear} style={{ fontSize:10, color:mc, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" }}>Clear</button>}
              <button onClick={()=>setOpen(false)} style={{ border:"none", background:"transparent", cursor:"pointer", color:mc, display:"flex" }}><X style={{ width:14, height:14 }} /></button>
            </div>
          </div>
          <div style={{ maxHeight:300, overflowY:"auto" }}>
            {notifs.length===0 ? (
              <div style={{ textAlign:"center", padding:28, color:mc }}>
                <Bell style={{ width:24, height:24, margin:"0 auto 8px", opacity:0.3 }} />
                <p style={{ fontSize:12, margin:0 }}>No notifications yet</p>
              </div>
            ) : notifs.map(n => (
              <div key={n.id} style={{ display:"flex", gap:10, padding:"10px 16px", borderBottom:`0.5px solid ${bdr}`, background:!n.read?dk?"rgba(232,93,36,0.05)":"rgba(232,93,36,0.03)":"transparent" }}>
                <div style={{ width:32, height:32, borderRadius:9, background:"rgba(232,93,36,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0 }}>{n.icon||"🔔"}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:12, fontWeight:700, color:tc, margin:0 }}>{n.title}</p>
                  <p style={{ fontSize:11, color:mc, margin:"2px 0 0", lineHeight:1.4 }}>{n.message}</p>
                  <p style={{ fontSize:9, color:mc, margin:"3px 0 0" }}>{n.time?new Date(n.time).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}):""}</p>
                </div>
                <button onClick={()=>remove(n.id)} style={{ border:"none", background:"transparent", cursor:"pointer", color:mc, display:"flex", alignSelf:"flex-start", padding:2 }}><X style={{ width:11, height:11 }} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}