import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, FileText, Users, TrendingUp, Camera, Shield, ArrowRight, Check, Star, Zap, BarChart2 } from "lucide-react";

const APP = "Mahalaxmi Mobile Accessories";

export default function Landing() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [activeBar, setActiveBar] = useState(0);
  const bars = [30,55,40,70,85,60,75,90,65,80];

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveBar(p => (p+1)%bars.length), 700);
    return () => clearInterval(t);
  }, []);

  const features = [
    { icon: Camera, color: "#e85d24", bg: "rgba(232,93,36,0.12)", title: "Product Photo Capture", desc: "Take product photos directly from camera while adding inventory. Visual catalog for your entire U&i store.", badge: "New" },
    { icon: FileText, color: "#22c55e", bg: "rgba(34,197,94,0.1)", title: "Instant PDF Invoices", desc: "Professional branded invoices generated in one click. Share on WhatsApp instantly." },
    { icon: Package, color: "#a78bfa", bg: "rgba(124,58,237,0.1)", title: "Live Stock Tracking", desc: "Real-time inventory. Available, sold, total count. Low stock alerts before you run out." },
    { icon: TrendingUp, color: "#60a5fa", bg: "rgba(59,130,246,0.1)", title: "Custom Price Per Shop", desc: "Set different selling prices for different shops. Special rates for loyal wholesale buyers.", badge: "New" },
    { icon: Users, color: "#f472b6", bg: "rgba(236,72,153,0.1)", title: "Customer Portal", desc: "Each shop gets their own login. View products, place orders, download invoices anytime." },
    { icon: BarChart2, color: "#fbbf24", bg: "rgba(245,158,11,0.1)", title: "Sales Analytics", desc: "Revenue charts, top products, shop-wise performance, pending dues — all at a glance." },
  ];

  const steps = [
    { num:"1", title:"Add Products", desc:"Add U&i products with SKU, price, stock. Take photos with camera for visual catalog." },
    { num:"2", title:"Add Shops", desc:"Add all your buyer shops. Set custom prices. Give them customer portal login." },
    { num:"3", title:"Create Invoices", desc:"Select shop, add products, enter payment. PDF downloaded instantly." },
    { num:"4", title:"Track Everything", desc:"Stock updates automatically. Track dues. View analytics. Download PDF reports." },
  ];

  const testimonials = [
    { text:"Invoice banayla pahile 10 minute laghayche. Ata 1 minute madhe PDF tayar. Khup time vachla!", name:"Ramesh Kumar", shop:"Kumar Electronics, Pune Camp", init:"RK" },
    { text:"Stock tracking is perfect. I know exactly how many units are left without counting manually.", name:"Rajesh Sharma", shop:"Raj Mobile Shop, Hadapsar", init:"RS" },
    { text:"Customer portal is the best feature. My shops see their orders and download invoices themselves.", name:"Suresh Patil", shop:"Shree Telecom, Kothrud", init:"SP" },
  ];

  return (
    <div style={{background:"#0a0a0f",color:"white",minHeight:"100vh",fontFamily:"Inter,system-ui,sans-serif",overflowX:"hidden"}}>

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,background:"rgba(10,10,15,0.92)",backdropFilter:"blur(12px)",borderBottom:"0.5px solid rgba(255,255,255,0.08)",padding:"0 24px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:"#e85d24",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Package style={{width:16,height:16,color:"white"}} />
          </div>
          <span style={{fontSize:14,fontWeight:800,color:"white"}}>{APP}</span>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>navigate("/customer/login")} style={{padding:"7px 16px",background:"rgba(255,255,255,0.06)",color:"white",border:"0.5px solid rgba(255,255,255,0.15)",borderRadius:8,fontSize:12,fontWeight:600,cursor:"pointer"}}>Customer Login</button>
          <button onClick={()=>navigate("/login")} style={{padding:"7px 16px",background:"#e85d24",color:"white",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>Owner Login</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{padding:"64px 24px 48px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-80,right:-80,width:300,height:300,background:"radial-gradient(circle,rgba(232,93,36,0.12),transparent 70%)",pointerEvents:"none"}} />
        <div style={{position:"absolute",bottom:-60,left:-60,width:240,height:240,background:"radial-gradient(circle,rgba(232,93,36,0.07),transparent 70%)",pointerEvents:"none"}} />

        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",padding:"5px 16px",borderRadius:20,fontSize:11,fontWeight:700,color:"#f97316",marginBottom:20}}>
          <div style={{width:6,height:6,background:"#f97316",borderRadius:"50%",animation:"pulse 2s infinite"}} />
          U&i Authorised Distributor · Pune, Maharashtra
        </div>

        <h1 style={{fontSize:42,fontWeight:900,lineHeight:1.1,marginBottom:14,letterSpacing:"-0.02em"}}>
          The Smartest Way to<br />
          <span style={{background:"linear-gradient(135deg,#e85d24,#f97316,#fbbf24)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
            Run Your Mobile Store
          </span>
        </h1>

        <p style={{fontSize:14,color:"#9ca3af",maxWidth:480,margin:"0 auto 32px",lineHeight:1.7}}>
          Complete billing, inventory and customer management built for mobile accessory distributors. Create PDF invoices, track stock, manage shops — all in one place.
        </p>

        <div style={{display:"flex",gap:12,justifyContent:"center",marginBottom:48}}>
          <button onClick={()=>navigate("/login")} style={{display:"flex",alignItems:"center",gap:8,padding:"13px 28px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",transition:"all 0.2s"}}>
            <Zap style={{width:16,height:16}} />
            Start Free Today
          </button>
          <button onClick={()=>navigate("/customer/login")} style={{padding:"13px 28px",background:"rgba(255,255,255,0.06)",color:"white",border:"0.5px solid rgba(255,255,255,0.15)",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer"}}>
            Customer Portal
          </button>
        </div>

        {/* DASHBOARD PREVIEW */}
        <div style={{maxWidth:620,margin:"0 auto",animation:"float 3s ease-in-out infinite",position:"relative",zIndex:1}}>
          <div style={{background:"rgba(232,93,36,0.08)",borderRadius:"50%",width:500,height:200,position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",filter:"blur(40px)",pointerEvents:"none"}} />
          <div style={{background:"#111118",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:14,overflow:"hidden",boxShadow:"0 40px 80px rgba(0,0,0,0.6)"}}>
            <div style={{background:"#0d0d14",padding:"10px 16px",display:"flex",alignItems:"center",gap:8,borderBottom:"0.5px solid rgba(255,255,255,0.06)"}}>
              <div style={{display:"flex",gap:5}}>
                {["#ff5f56","#ffbd2e","#27c93f"].map(c=><div key={c} style={{width:10,height:10,borderRadius:"50%",background:c}} />)}
              </div>
              <div style={{flex:1,textAlign:"center",fontSize:10,color:"#4b5563"}}>mahalaxmi-billing.com/dashboard</div>
            </div>
            <div style={{display:"flex",height:220}}>
              <div style={{width:130,background:"#0a0a12",borderRight:"0.5px solid rgba(255,255,255,0.06)",padding:"12px 8px"}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:16,padding:"0 6px"}}>
                  <div style={{width:20,height:20,background:"#e85d24",borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:10,height:10,color:"white"}} /></div>
                  <span style={{fontSize:9,fontWeight:700,color:"white"}}>Mahalaxmi</span>
                </div>
                {[{label:"Dashboard",active:true},{label:"New Invoice"},{label:"Inventory"},{label:"Shops"},{label:"Pricing"}].map(n=>(
                  <div key={n.label} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 8px",borderRadius:6,marginBottom:2,background:n.active?"#e85d24":"transparent",color:n.active?"white":"#6b7280",fontSize:10,fontWeight:n.active?600:400}}>{n.label}</div>
                ))}
              </div>
              <div style={{flex:1,padding:14}}>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
                  {[{v:"Rs.4.8L",l:"Revenue",c:"#f97316"},{v:"248",l:"Products",c:"#22c55e"},{v:"Rs.18K",l:"Due",c:"#ef4444"}].map(s=>(
                    <div key={s.l} style={{background:"#0d0d14",border:"0.5px solid rgba(255,255,255,0.06)",borderRadius:7,padding:8}}>
                      <div style={{fontSize:14,fontWeight:800,color:s.c}}>{s.v}</div>
                      <div style={{fontSize:8,color:"#6b7280",marginTop:2}}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div style={{background:"#0d0d14",border:"0.5px solid rgba(255,255,255,0.06)",borderRadius:7,padding:8,marginBottom:8,height:72,display:"flex",alignItems:"flex-end",gap:3}}>
                  {bars.map((h,i)=>(
                    <div key={i} style={{flex:1,height:h+"%",background:i===activeBar?"#e85d24":"rgba(232,93,36,0.3)",borderRadius:"2px 2px 0 0",transition:"all 0.3s"}} />
                  ))}
                </div>
                <div style={{background:"#0d0d14",border:"0.5px solid rgba(255,255,255,0.06)",borderRadius:7,padding:6}}>
                  {[{n:"MMA-2604-7821",c:"Raj Shop",s:"paid",sc:"#22c55e"},{n:"MMA-2604-7820",c:"Kumar Elec.",s:"partial",sc:"#eab308"}].map(r=>(
                    <div key={r.n} style={{display:"flex",justifyContent:"space-between",padding:"3px 2px",borderBottom:"0.5px solid rgba(255,255,255,0.04)",fontSize:8}}>
                      <span style={{color:"#e85d24",fontWeight:700,fontFamily:"monospace"}}>{r.n}</span>
                      <span style={{color:"#9ca3af"}}>{r.c}</span>
                      <span style={{color:r.sc,fontWeight:700}}>{r.s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div style={{padding:"0 24px",marginTop:32}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:12,overflow:"hidden"}}>
          {[{n:"2 min",l:"Invoice creation time"},{n:"100%",l:"Real-time stock accuracy"},{n:"PDF",l:"Instant generation"},{n:"2",l:"Owner + Customer panels"}].map((s,i)=>(
            <div key={s.l} style={{padding:"20px 16px",textAlign:"center",borderRight:i<3?"0.5px solid rgba(255,255,255,0.08)":"none"}}>
              <div style={{fontSize:26,fontWeight:900,color:"#e85d24",marginBottom:4}}>{s.n}</div>
              <div style={{fontSize:10,color:"#6b7280"}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <div style={{padding:"48px 24px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:12}}>Features</div>
          <h2 style={{fontSize:28,fontWeight:900,marginBottom:8}}>Everything your store needs</h2>
          <p style={{fontSize:13,color:"#9ca3af"}}>Built specifically for U&i mobile accessory distributors</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,maxWidth:900,margin:"0 auto"}}>
          {features.map(f=>(
            <div key={f.title} style={{background:"#111118",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:12,padding:18,cursor:"pointer",position:"relative",overflow:"hidden",transition:"all 0.3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(232,93,36,0.3)";e.currentTarget.style.transform="translateY(-2px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.transform="translateY(0)"}}>
              {f.badge && <div style={{position:"absolute",top:10,right:10,background:"rgba(232,93,36,0.2)",color:"#f97316",fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:10}}>{f.badge}</div>}
              <div style={{width:38,height:38,borderRadius:10,background:f.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}>
                <f.icon style={{width:19,height:19,color:f.color}} />
              </div>
              <div style={{fontSize:13,fontWeight:700,color:"white",marginBottom:6}}>{f.title}</div>
              <div style={{fontSize:11,color:"#9ca3af",lineHeight:1.6}}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TWO PANELS */}
      <div style={{padding:"0 24px 48px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:12}}>Two Panels</div>
          <h2 style={{fontSize:28,fontWeight:900,marginBottom:8}}>Owner Panel + Customer Portal</h2>
          <p style={{fontSize:13,color:"#9ca3af"}}>Complete access control for your entire business</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,maxWidth:800,margin:"0 auto"}}>
          {[
            { title:"Owner Panel", sub:"Full control of your entire store", color:"#e85d24", border:"rgba(232,93,36,0.25)", bg:"rgba(232,93,36,0.06)",
              features:["Sales dashboard with revenue charts","Create invoices + auto PDF download","Inventory with camera photo capture","Shops & customer due tracking","Price manager — global + per-shop","PDF reports: sales, stock, dues","Manage customer portal access","Confirm shop order requests"] },
            { title:"Customer Portal", sub:"Each shop gets their own secure login", color:"#a78bfa", border:"rgba(124,58,237,0.25)", bg:"rgba(124,58,237,0.06)",
              features:["Browse product catalog with photos","See exclusive custom prices","Add to cart & place order request","View all past invoices & history","Download any invoice PDF anytime","See total purchased and dues","Shop profile and account details","Real-time stock availability"] }
          ].map(p=>(
            <div key={p.title} style={{background:p.bg,border:"0.5px solid "+p.border,borderRadius:12,overflow:"hidden"}}>
              <div style={{padding:"16px 20px",borderBottom:"0.5px solid "+p.border}}>
                <div style={{fontSize:16,fontWeight:800,color:"white",marginBottom:4}}>{p.title}</div>
                <div style={{fontSize:11,color:"#9ca3af"}}>{p.sub}</div>
              </div>
              <div style={{padding:"16px 20px"}}>
                {p.features.map(f=>(
                  <div key={f} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,fontSize:12,color:"#d1d5db"}}>
                    <div style={{width:16,height:16,borderRadius:"50%",background:"rgba(232,93,36,0.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      <Check style={{width:9,height:9,color:p.color}} />
                    </div>
                    {f}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{padding:"0 24px 48px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:12}}>How it works</div>
          <h2 style={{fontSize:28,fontWeight:900}}>Up and running in minutes</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,maxWidth:800,margin:"0 auto"}}>
          {steps.map((s,i)=>(
            <div key={s.num} style={{background:"#111118",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:10,padding:16,textAlign:"center",position:"relative"}}>
              {i<3 && <div style={{position:"absolute",top:28,right:-14,width:14,height:1,background:"linear-gradient(90deg,rgba(232,93,36,0.5),transparent)",zIndex:2}} />}
              <div style={{width:40,height:40,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:900,color:"white",margin:"0 auto 12px"}}>{s.num}</div>
              <div style={{fontSize:12,fontWeight:700,color:"white",marginBottom:6}}>{s.title}</div>
              <div style={{fontSize:10,color:"#9ca3af",lineHeight:1.5}}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div style={{padding:"0 24px 48px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:12}}>Testimonials</div>
          <h2 style={{fontSize:28,fontWeight:900}}>Loved by distributors</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,maxWidth:900,margin:"0 auto"}}>
          {testimonials.map(t=>(
            <div key={t.name} style={{background:"#111118",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:12,padding:18}}>
              <div style={{display:"flex",gap:2,marginBottom:10}}>
                {[1,2,3,4,5].map(i=><Star key={i} style={{width:12,height:12,fill:"#f97316",color:"#f97316"}} />)}
              </div>
              <p style={{fontSize:12,color:"#9ca3af",lineHeight:1.7,marginBottom:14}}>"{t.text}"</p>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:32,height:32,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"white",flexShrink:0}}>{t.init}</div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"white"}}>{t.name}</div>
                  <div style={{fontSize:10,color:"#6b7280"}}>{t.shop}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PRICING */}
      <div style={{padding:"0 24px 48px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:12}}>Pricing</div>
          <h2 style={{fontSize:28,fontWeight:900}}>Simple, transparent pricing</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,maxWidth:800,margin:"0 auto"}}>
          {[
            { name:"Starter", price:"Free", period:"forever", features:["100 invoices/month","50 products","PDF invoices","Owner dashboard"], btn:"Get Started Free", primary:false },
            { name:"Pro", price:"Rs.999", period:"/month", features:["Unlimited invoices","Unlimited products + photos","Customer portal","Custom price per shop","WhatsApp PDF share","PDF reports","Priority support"], btn:"Start Pro Trial", primary:true, popular:true },
            { name:"Enterprise", price:"Custom", period:"for distributors", features:["Everything in Pro","Multiple store locations","GST report generation","Barcode scanner","Dedicated support"], btn:"Contact Us", primary:false },
          ].map(p=>(
            <div key={p.name} style={{background:"#111118",border:p.popular?"1px solid #e85d24":"0.5px solid rgba(255,255,255,0.08)",borderRadius:12,padding:20,position:"relative"}}>
              {p.popular && <div style={{position:"absolute",top:-10,left:"50%",transform:"translateX(-50%)",background:"#e85d24",color:"white",fontSize:9,fontWeight:800,padding:"3px 14px",borderRadius:20,whiteSpace:"nowrap"}}>Most Popular</div>}
              <div style={{fontSize:11,fontWeight:700,color:"#6b7280",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>{p.name}</div>
              <div style={{fontSize:28,fontWeight:900,color:"white",marginBottom:2}}>{p.price}</div>
              <div style={{fontSize:11,color:"#6b7280",marginBottom:16}}>{p.period}</div>
              <div style={{height:"0.5px",background:"rgba(255,255,255,0.08)",marginBottom:14}} />
              {p.features.map(f=>(
                <div key={f} style={{display:"flex",alignItems:"center",gap:7,marginBottom:8,fontSize:11,color:"#d1d5db"}}>
                  <Check style={{width:13,height:13,color:"#f97316",flexShrink:0}} />
                  {f}
                </div>
              ))}
              <button onClick={()=>navigate("/login")} style={{width:"100%",padding:"10px",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer",border:"none",marginTop:16,background:p.primary?"#e85d24":"rgba(255,255,255,0.06)",color:"white",transition:"all 0.2s"}}>
                {p.btn}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{padding:"0 24px 32px"}}>
        <div style={{background:"#111118",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:16,padding:40,textAlign:"center",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(232,93,36,0.06),transparent 60%)",pointerEvents:"none"}} />
          <div style={{display:"inline-block",background:"rgba(232,93,36,0.12)",border:"0.5px solid rgba(232,93,36,0.3)",color:"#f97316",fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,marginBottom:16}}>Ready to get started?</div>
          <h2 style={{fontSize:26,fontWeight:900,marginBottom:10}}>Start managing {APP}<br />the smart way today</h2>
          <p style={{fontSize:13,color:"#9ca3af",marginBottom:24}}>Join U&i distributors across Pune saving hours every week</p>
          <div style={{display:"flex",gap:12,justifyContent:"center"}}>
            <button onClick={()=>navigate("/login")} style={{display:"flex",alignItems:"center",gap:8,padding:"13px 28px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer"}}>
              <ArrowRight style={{width:16,height:16}} /> Get Started Free
            </button>
            <button style={{padding:"13px 28px",background:"rgba(255,255,255,0.06)",color:"white",border:"0.5px solid rgba(255,255,255,0.15)",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer"}}>
              Call: 9359540810
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{padding:"20px 24px",borderTop:"0.5px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:24,height:24,background:"#e85d24",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center"}}><Package style={{width:12,height:12,color:"white"}} /></div>
          <span style={{fontSize:12,fontWeight:700,color:"white"}}>{APP}</span>
        </div>
        <div style={{fontSize:11,color:"#6b7280"}}>© 2026 {APP} · U&i Authorised Distributor · Pune</div>
        <div style={{display:"flex",gap:16}}>
          <span onClick={()=>navigate("/privacy")} style={{fontSize:11,color:"#6b7280",cursor:"pointer"}}>Privacy Policy</span>
          <span onClick={()=>navigate("/terms")} style={{fontSize:11,color:"#6b7280",cursor:"pointer"}}>Terms of Service</span>
          <span style={{fontSize:11,color:"#6b7280",cursor:"pointer"}}>Contact: 9359540810</span>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
      `}</style>
    </div>
  );
}