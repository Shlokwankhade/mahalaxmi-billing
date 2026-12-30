import { useNavigate } from "react-router-dom";
import { Package, ArrowLeft } from "lucide-react";

const APP = "Mahalaxmi Mobile Accessories";
const EMAIL = "owner@mahalaxmi.com";
const PHONE = "Mahalaxmi Mobile Accessories";
const DATE = "1 May 2026";

export default function Privacy() {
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
        <h1 style={{fontSize:32,fontWeight:900,color:"white",marginBottom:8}}>Privacy Policy</h1>
        <p style={{fontSize:13,color:"#9ca3af",marginBottom:40}}>Last updated: {DATE}</p>

        {[
          { title:"1. Introduction", content:"Mahalaxmi Mobile Accessories (\"we\", \"our\", or \"us\") operates a billing and inventory management software (the \"Service\"). This Privacy Policy explains how we collect, use, and protect your information when you use our Service. By using the Service, you agree to the collection and use of information in accordance with this policy." },
          { title:"2. Information We Collect", content:"We collect the following types of information:\n\n• Account Information: Name, email address, phone number, business name when you register\n• Business Data: Product information, invoice data, customer details, sales records that you enter into the system\n• Usage Data: How you interact with the Service, features used, pages visited\n• Device Information: IP address, browser type, operating system for security purposes" },
          { title:"3. How We Use Your Information", content:"We use the collected information to:\n\n• Provide, maintain, and improve the Service\n• Process and store your billing and inventory data\n• Send service-related communications (not marketing without consent)\n• Detect and prevent fraud, unauthorized access, and security issues\n• Comply with legal obligations under Indian IT Act 2000 and applicable laws" },
          { title:"4. Data Storage and Security", content:"Your data is stored securely on Supabase (hosted on AWS) servers. We implement industry-standard security measures including:\n\n• AES-256 encryption for data at rest\n• TLS/SSL encryption for data in transit (HTTPS)\n• Password hashing using bcrypt\n• Row-level security policies on all database tables\n• JWT token-based authentication with expiry\n• Regular security updates and monitoring" },
          { title:"5. Data Sharing", content:"We do NOT sell your personal data to third parties. We may share data only with:\n\n• Service providers necessary to operate the Service (Supabase for database, Vercel for hosting)\n• Law enforcement when required by applicable Indian law\n• With your explicit consent for any other purpose\n\nAll third-party service providers are bound by confidentiality agreements." },
          { title:"6. Your Rights", content:"You have the right to:\n\n• Access all data we hold about you\n• Correct inaccurate personal data\n• Request deletion of your account and associated data\n• Export your business data (invoices, products, customers) at any time\n• Withdraw consent for optional data processing\n\nTo exercise these rights, contact us at "+EMAIL },
          { title:"7. Data Retention", content:"We retain your business data for as long as your account is active. After account deletion:\n\n• Personal account data is deleted within 30 days\n• Business transaction data (invoices) may be retained for 7 years as required by Indian tax laws\n• You may request immediate deletion; however, legally required records cannot be deleted" },
          { title:"8. Cookies", content:"Our web application uses only essential cookies required for authentication (JWT tokens stored in localStorage). We do not use tracking, advertising, or analytics cookies. No third-party cookies are set by our Service." },
          { title:"9. Children's Privacy", content:"Our Service is not directed to individuals under 18 years of age. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately." },
          { title:"10. Changes to This Policy", content:"We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the \"Last updated\" date. Continued use of the Service after changes constitutes acceptance of the updated policy." },
          { title:"11. Contact Us", content:"For any questions about this Privacy Policy or your data, contact us:\n\nMahalaxmi Mobile Accessories\nPhone: "+PHONE+"\nEmail: "+EMAIL+"\nAddress: Pune, Maharashtra, India" },
        ].map(s=>(
          <div key={s.title} style={{marginBottom:32}}>
            <h2 style={{fontSize:16,fontWeight:700,color:"white",marginBottom:12}}>{s.title}</h2>
            <p style={{fontSize:13,color:"#9ca3af",lineHeight:1.8,whiteSpace:"pre-line"}}>{s.content}</p>
          </div>
        ))}

        <div style={{borderTop:"0.5px solid rgba(255,255,255,0.08)",paddingTop:24,marginTop:16,display:"flex",gap:16,flexWrap:"wrap"}}>
          <button onClick={()=>navigate("/terms")} style={{fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>Terms of Service →</button>
          <button onClick={()=>navigate("/")} style={{fontSize:12,fontWeight:600,color:"#9ca3af",background:"none",border:"none",cursor:"pointer"}}>Back to Home</button>
        </div>
      </div>
    </div>
  );
}