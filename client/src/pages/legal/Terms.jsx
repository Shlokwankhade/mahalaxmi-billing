import { useNavigate } from "react-router-dom";
import { Package, ArrowLeft } from "lucide-react";

const APP = "Mahalaxmi Mobile Accessories";
const EMAIL = "owner@mahalaxmi.com";
const PHONE = "Mahalaxmi Mobile Accessories";
const DATE = "1 May 2026";

export default function Terms() {
  const navigate = useNavigate();
  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif"}}>
      <nav style={{background:"rgba(10,10,15,0.95)",borderBottom:"0.5px solid rgba(255,255,255,0.08)",padding:"0 24px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={()=>navigate("/")}>
          <div style={{width:30,height:30,background:"#e85d24",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:15,height:15,color:"white"}} /></div>
          <span style={{fontSize:13,fontWeight:800,color:"white"}}>{APP}</span>
        </div>
        <button onClick={()=>navigate(-1)} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 14px",background:"rgba(255,255,255,0.06)",color:"white",border:"0.5px solid rgba(255,255,255,0.15)",borderRadius:8,fontSize:12,cursor:"pointer"}}>
          <ArrowLeft style={{width:13,height:13}} /> Back
        </button>
      </nav>

      <div style={{maxWidth:760,margin:"0 auto",padding:"48px 24px"}}>
        <h1 style={{fontSize:32,fontWeight:900,color:"white",marginBottom:8}}>Terms of Service</h1>
        <p style={{fontSize:13,color:"#9ca3af",marginBottom:40}}>Last updated: {DATE} · Effective immediately upon account creation</p>

        {[
          { title:"1. Acceptance of Terms", content:"By accessing or using the "+APP+" billing software (\"Service\"), you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not access the Service. These terms apply to all users including owners, staff members, and customer portal users." },
          { title:"2. Description of Service", content:"The Service provides:\n\n• Billing and invoice management for mobile accessory distributors\n• Inventory tracking and stock management\n• Customer relationship management\n• PDF invoice generation and sharing\n• Customer portal for shop owners\n• Analytics and reporting\n\nWe reserve the right to modify or discontinue the Service with 30 days notice." },
          { title:"3. Subscription and Payment", content:"• Free Tier: Limited to 100 invoices/month and 50 products\n• Pro Plan: Rs.999 per month, billed monthly\n• Payment is due at the start of each billing cycle\n• No refunds for partial months unless Service is unavailable for more than 72 continuous hours\n• We reserve the right to change pricing with 30 days notice\n• Accounts with failed payments will be suspended after 7 days" },
          { title:"4. Your Responsibilities", content:"You agree to:\n\n• Provide accurate business and contact information\n• Maintain the security of your login credentials\n• Use the Service only for lawful business purposes\n• Not attempt to reverse engineer, copy, or resell the Service\n• Not use the Service to store illegal content\n• Ensure your use complies with applicable Indian laws including GST regulations\n• Keep your payment information up to date" },
          { title:"5. Data Ownership", content:"You retain full ownership of all business data you enter into the Service including invoices, customer information, product data, and sales records. We do not claim ownership of your data. You may export your data at any time. Upon account termination, you may request a full data export within 30 days." },
          { title:"6. Availability and Uptime", content:"We strive for 99% uptime but do not guarantee uninterrupted availability. Scheduled maintenance will be announced 24 hours in advance. We are not liable for losses caused by downtime. Critical bug fixes may require brief unscheduled maintenance." },
          { title:"7. Limitation of Liability", content:"To the maximum extent permitted by Indian law:\n\n• The Service is provided \"as is\" without warranties\n• We are not liable for indirect, incidental, or consequential damages\n• Our maximum liability to you in any month is limited to the subscription fee paid that month\n• We are not responsible for data loss caused by your own actions\n• We are not liable for compliance failures related to your business's tax or legal obligations" },
          { title:"8. Termination", content:"Either party may terminate this agreement:\n\n• You may cancel your subscription at any time from account settings\n• We may terminate accounts that violate these terms immediately\n• We may suspend accounts with overdue payments after 7 days notice\n• Upon termination, your data remains accessible for 30 days for export\n• After 30 days, data may be permanently deleted" },
          { title:"9. Governing Law", content:"These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Pune, Maharashtra, India. For disputes under Rs.5 lakh, we agree to attempt mediation before litigation." },
          { title:"10. Contact", content:"For questions about these Terms, contact:\n\n"+APP+"\nPhone: "+PHONE+"\nEmail: "+EMAIL+"\nAddress: Pune, Maharashtra, India" },
        ].map(s=>(
          <div key={s.title} style={{marginBottom:32}}>
            <h2 style={{fontSize:16,fontWeight:700,color:"white",marginBottom:12}}>{s.title}</h2>
            <p style={{fontSize:13,color:"#9ca3af",lineHeight:1.8,whiteSpace:"pre-line"}}>{s.content}</p>
          </div>
        ))}

        <div style={{background:"rgba(232,93,36,0.08)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:10,padding:16,marginTop:24}}>
          <p style={{fontSize:12,color:"#f97316",margin:0,fontWeight:600}}>By using {APP}, you acknowledge that you have read, understood, and agree to these Terms of Service.</p>
        </div>

        <div style={{borderTop:"0.5px solid rgba(255,255,255,0.08)",paddingTop:24,marginTop:24,display:"flex",gap:16,flexWrap:"wrap"}}>
          <button onClick={()=>navigate("/privacy")} style={{fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>Privacy Policy →</button>
          <button onClick={()=>navigate("/")} style={{fontSize:12,fontWeight:600,color:"#9ca3af",background:"none",border:"none",cursor:"pointer"}}>Back to Home</button>
        </div>
      </div>
    </div>
  );
}