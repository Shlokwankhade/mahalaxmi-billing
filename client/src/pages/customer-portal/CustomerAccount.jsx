import { useEffect, useState } from "react";
import { customerAuthAPI } from "../../services/api";
import { useCustomerAuthStore } from "../../store/authStore";
import { User, Phone, MapPin, TrendingUp, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerAccount() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { customer } = useCustomerAuthStore();

  useEffect(() => {
    customerAuthAPI.getProfile()
      .then(r => setProfile(r.data.data))
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const cust = profile?.customers || customer?.customers;

  if (loading) return <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</div>;

  return (
    <div style={{maxWidth:600}}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>My Account</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>Your shop profile and account summary</p>
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:20,marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
          <div style={{width:52,height:52,background:"#e85d24",borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:800,color:"white"}}>
            {(cust?.shop_name||cust?.name||"?")[0]?.toUpperCase()}
          </div>
          <div>
            <p style={{fontSize:16,fontWeight:800,color:"white",margin:0}}>{cust?.shop_name||cust?.name}</p>
            <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"2px 0 0",textTransform:"capitalize"}}>{cust?.type||"customer"} · Mahalaxmi Mobile Accessories</p>
          </div>
        </div>
        {[{icon:User,label:"Owner Name",value:cust?.name},{icon:Phone,label:"Phone",value:cust?.phone},{icon:MapPin,label:"City",value:cust?.city||"—"},{icon:User,label:"GST",value:cust?.gst||"Not provided"}].map(f=>(
          <div key={f.label} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderTop:"0.5px solid #f9fafb"}}>
            <div style={{width:32,height:32,background:"#0a0a12",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><f.icon style={{width:15,height:15,color:"rgba(255,255,255,0.35)"}} /></div>
            <div><p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:0}}>{f.label}</p><p style={{fontSize:13,fontWeight:600,color:"white",margin:"2px 0 0"}}>{f.value}</p></div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div style={{background:"#f0fdf4",border:"0.5px solid #bbf7d0",borderRadius:12,padding:16}}>
          <TrendingUp style={{width:20,height:20,color:"#15803d",marginBottom:8}} />
          <p style={{fontSize:11,color:"#15803d",margin:0}}>Total Purchased</p>
          <p style={{fontSize:22,fontWeight:800,color:"#15803d",margin:"4px 0 0"}}>Rs.{Number(cust?.total_purchased||0).toLocaleString("en-IN")}</p>
        </div>
        <div style={{background:cust?.total_due>0?"#fef2f2":"#f0fdf4",border:"0.5px solid "+(cust?.total_due>0?"#fca5a5":"#bbf7d0"),borderRadius:12,padding:16}}>
          <AlertCircle style={{width:20,height:20,color:cust?.total_due>0?"#b91c1c":"#15803d",marginBottom:8}} />
          <p style={{fontSize:11,color:cust?.total_due>0?"#b91c1c":"#15803d",margin:0}}>Outstanding Due</p>
          <p style={{fontSize:22,fontWeight:800,color:cust?.total_due>0?"#b91c1c":"#15803d",margin:"4px 0 0"}}>Rs.{Number(cust?.total_due||0).toLocaleString("en-IN")}</p>
        </div>
      </div>
    </div>
  );
}