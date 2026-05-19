import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Zap, BarChart2, Package, Users, FileText, Star, Shield, Phone, Check, TrendingUp, Clock } from "lucide-react";
import { AppLogoIcon } from "../../components/AppLogo";
import ThemeToggle from "../../components/ThemeToggle";
import useThemeStore from "../../store/themeStore";

export default function Landing() {
  const navigate = useNavigate();
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const fn = () => { setScrolled(window.scrollY > 30); setIsMobile(window.innerWidth < 768); };
    window.addEventListener("scroll", fn); window.addEventListener("resize", fn);
    return () => { window.removeEventListener("scroll", fn); window.removeEventListener("resize", fn); };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveFeature(p => (p+1)%6), 2500);
    return () => clearInterval(t);
  }, []);

  const bg   = dk ? "#07070f" : "#ffffff";
  const bg2  = dk ? "#0d0d1a" : "#f7f7ff";
  const card = dk ? "#12121f" : "#ffffff";
  const tc   = dk ? "#ffffff" : "#0a0a1a";
  const mc   = dk ? "rgba(255,255,255,0.6)" : "#44446a";
  const sc   = dk ? "rgba(255,255,255,0.35)" : "#8888aa";
  const bdr  = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const nbg  = scrolled ? (dk?"rgba(7,7,15,0.96)":"rgba(255,255,255,0.96)") : "transparent";

  const features = [
    { icon:FileText,  color:"#e85d24", title:"Smart Invoicing",   desc:"Create professional PDF invoices in 30 seconds. Auto-numbered, WhatsApp ready instantly." },
    { icon:Package,   color:"#f97316", title:"Live Inventory",     desc:"Camera photo capture. Barcode scanner. Real-time stock. Low stock alerts."               },
    { icon:Users,     color:"#a78bfa", title:"Customer Portal",    desc:"Each shop gets their own login. Browse products, place orders, view invoices."            },
    { icon:BarChart2, color:"#22c55e", title:"Sales Analytics",    desc:"Revenue charts, top products, shop-wise sales. Know your business numbers."               },
    { icon:Zap,       color:"#fbbf24", title:"Custom Pricing",     desc:"Set different prices per shop. Margins calculated and color coded automatically."         },
    { icon:Shield,    color:"#60a5fa", title:"Secure & Reliable",  desc:"JWT auth, encrypted data, Supabase cloud. 99.9% uptime. Your data always safe."          },
  ];

  return (
    <div style={{ background:bg, color:tc, fontFamily:"Inter,system-ui,sans-serif", minHeight:"100vh", overflowX:"hidden", transition:"background 0.3s,color 0.3s" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes pulse2{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.7;transform:scale(0.97)}}
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        .nav-btn:hover{opacity:0.85;transform:translateY(-1px)}
        .feat-card:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(232,93,36,0.15)!important}
        .step-card:hover{transform:translateY(-3px)}
        .cta-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px rgba(232,93,36,0.4)!important}
        *{transition-property:none}
        .feat-card,.step-card,.cta-btn,.nav-btn{transition:transform 0.2s,box-shadow 0.2s,opacity 0.2s!important}
      `}</style>

      {/* NAVBAR */}
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:100,height:isMobile?56:64,display:"flex",alignItems:"center",justifyContent:"space-between",padding:isMobile?"0 16px":"0 48px",background:nbg,backdropFilter:scrolled?"blur(16px)":"none",borderBottom:scrolled?`0.5px solid ${bdr}`:"none",transition:"background 0.3s,border 0.3s,backdrop-filter 0.3s" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={isMobile?30:34} />
          {!isMobile && (
            <div>
              <p style={{ fontSize:13,fontWeight:800,color:tc,margin:0,lineHeight:1 }}>Mahalaxmi</p>
              <p style={{ fontSize:9,color:sc,margin:0,letterSpacing:"0.05em" }}>MOBILE ACCESSORIES</p>
            </div>
          )}
        </div>
        <div style={{ display:"flex",gap:8,alignItems:"center" }}>
          <ThemeToggle size="sm" />
          <button className="nav-btn" onClick={()=>navigate("/customer/login")}
            style={{ padding:isMobile?"8px 14px":"9px 18px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:10,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            {isMobile?"Customer":"Customer Portal"}
          </button>
          <button className="nav-btn" onClick={()=>navigate("/login")}
            style={{ padding:isMobile?"8px 16px":"9px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(232,93,36,0.35)" }}>
            {isMobile?"Login":"Owner Login"}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:isMobile?"80px 20px 40px":"110px 40px 60px",textAlign:"center",position:"relative",overflow:"hidden",background:dk?"#07070f":bg }}>
        {/* Background blobs */}
        <div style={{ position:"absolute",top:"10%",left:"50%",transform:"translateX(-50%)",width:isMobile?300:600,height:isMobile?300:600,background:"radial-gradient(circle,rgba(232,93,36,0.08) 0%,transparent 70%)",pointerEvents:"none" }} />
        <div style={{ position:"absolute",bottom:"20%",left:"10%",width:200,height:200,background:"radial-gradient(circle,rgba(167,139,250,0.06) 0%,transparent 70%)",pointerEvents:"none" }} />
        <div style={{ position:"absolute",bottom:"20%",right:"10%",width:200,height:200,background:"radial-gradient(circle,rgba(34,197,94,0.06) 0%,transparent 70%)",pointerEvents:"none" }} />

        <div style={{ position:"relative",maxWidth:680,animation:"fadeUp 0.8s ease both" }}>
          {/* Badge */}
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:dk?"rgba(232,93,36,0.1)":"rgba(232,93,36,0.08)",border:"0.5px solid rgba(232,93,36,0.3)",borderRadius:24,padding:"7px 16px",marginBottom:24 }}>
            <div style={{ width:7,height:7,background:"#22c55e",borderRadius:"50%",animation:"pulse2 2s infinite" }} />
            <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>World-Class Billing Software</span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize:isMobile?"clamp(32px,9vw,44px)":"clamp(52px,6vw,72px)",fontWeight:900,lineHeight:1.08,margin:"0 0 20px",letterSpacing:"-0.04em",color:tc }}>
            Mahalaxmi<br/>
            <span style={{ color:"#e85d24",display:"inline-block",animation:"float 3s ease-in-out infinite" }}>Mobile Accessories</span>
          </h1>

          {/* Subtitle */}
          <p style={{ fontSize:isMobile?15:18,color:mc,lineHeight:1.75,margin:"0 auto 32px",maxWidth:520 }}>
            Complete billing, inventory and customer management for <strong style={{ color:tc }}>U&i distributors</strong>. Create professional invoices in 30 seconds.
          </p>

          {/* Social proof */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:28 }}>
            <div style={{ display:"flex" }}>
              {["R","S","V","K"].map((l,i)=>(
                <div key={l} style={{ width:28,height:28,borderRadius:"50%",background:`hsl(${i*40+10},70%,55%)`,border:`2px solid ${bg}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"white",marginLeft:i?-8:0 }}>{l}</div>
              ))}
            </div>
            <div style={{ textAlign:"left" }}>
              <div style={{ display:"flex",gap:1 }}>{[1,2,3,4,5].map(i=><Star key={i} style={{ width:12,height:12,fill:"#fbbf24",color:"#fbbf24" }}/>)}</div>
              <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Trusted by 20+ distributors</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",alignItems:"center",marginBottom:40 }}>
            <button className="cta-btn" onClick={()=>navigate("/login")}
              style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:isMobile?"16px 32px":"18px 40px",background:"#e85d24",color:"white",border:"none",borderRadius:14,fontSize:isMobile?15:17,fontWeight:800,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto",boxShadow:"0 8px 32px rgba(232,93,36,0.35)" }}>
              <Zap style={{ width:20,height:20 }}/> Get Started Free
            </button>
            <button className="nav-btn" onClick={()=>navigate("/customer/login")}
              style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"14px 28px":"16px 32px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:14,fontSize:isMobile?14:16,fontWeight:600,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto" }}>
              Customer Portal <ArrowRight style={{ width:16,height:16 }}/>
            </button>
          </div>

          {/* Stats */}
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:isMobile?8:12 }}>
            {[
              { value:"30s",   label:"Invoice creation", icon:"⚡" },
              { value:"100%",  label:"Stock accuracy",   icon:"📦" },
              { value:"₹0",    label:"Setup cost",        icon:"🎁" },
              { value:"24/7",  label:"Always online",     icon:"🌐" },
            ].map(({ value,label,icon })=>(
              <div key={label} style={{ background:dk?"rgba(255,255,255,0.04)":"rgba(232,93,36,0.05)",border:`0.5px solid ${dk?"rgba(255,255,255,0.07)":"rgba(232,93,36,0.12)"}`,borderRadius:14,padding:isMobile?"12px 8px":"16px 12px",textAlign:"center" }}>
                <p style={{ fontSize:isMobile?18:22,margin:0,lineHeight:1 }}>{icon}</p>
                <p style={{ fontSize:isMobile?18:24,fontWeight:900,color:"#e85d24",margin:"6px 0 3px",lineHeight:1 }}>{value}</p>
                <p style={{ fontSize:isMobile?9:10,color:sc,margin:0,lineHeight:1.3 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg2 }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?32:52 }}>
            <div style={{ display:"inline-block",background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:20,padding:"5px 14px",marginBottom:12 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>Features</span>
            </div>
            <h2 style={{ fontSize:isMobile?26:40,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.03em" }}>Everything you need</h2>
            <p style={{ fontSize:isMobile?13:16,color:mc,margin:0,maxWidth:480,marginLeft:"auto",marginRight:"auto" }}>Built specifically for U&i mobile accessory distributors in Maharashtra</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(3,1fr)",gap:isMobile?10:16 }}>
            {features.map(({ icon:Icon,color,title,desc },i)=>(
              <div key={title} className="feat-card"
                style={{ background:card,border:`0.5px solid ${i===activeFeature?"rgba(232,93,36,0.4)":bdr}`,borderRadius:16,padding:isMobile?"16px":"22px",boxShadow:i===activeFeature?(dk?"0 0 0 1px rgba(232,93,36,0.2),0 16px 40px rgba(232,93,36,0.1)":"0 0 0 1px rgba(232,93,36,0.15),0 8px 32px rgba(232,93,36,0.08)"):(dk?"none":"0 2px 12px rgba(0,0,0,0.05)"),transition:"all 0.3s!important",cursor:"default" }}>
                <div style={{ width:44,height:44,background:`${color}15`,border:`0.5px solid ${color}30`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
                  <Icon style={{ width:22,height:22,color }}/>
                </div>
                <p style={{ fontSize:isMobile?13:15,fontWeight:800,color:tc,margin:"0 0 8px" }}>{title}</p>
                <p style={{ fontSize:isMobile?11:12,color:mc,margin:0,lineHeight:1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TWO PANELS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg }}>
        <div style={{ maxWidth:920,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:44 }}>
            <h2 style={{ fontSize:isMobile?24:36,fontWeight:900,color:tc,margin:"0 0 10px",letterSpacing:"-0.03em" }}>Owner Panel + Customer Portal</h2>
            <p style={{ fontSize:isMobile?13:15,color:mc,margin:0 }}>Complete control for you. Your shops get their own secure portal.</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:isMobile?12:16 }}>
            {[
              { title:"Owner Panel",     sub:"Full control of your business",  color:"#e85d24", items:["Sales dashboard with live stats","Create invoices + auto PDF download","Inventory with camera photo capture","Custom pricing per shop","Real-time order notifications","Analytics, reports & due tracking"] },
              { title:"Customer Portal", sub:"Each shop gets their own login",  color:"#a78bfa", items:["Browse full product catalog with photos","See exclusive custom prices","Add to cart, place order requests","Track order status in real-time","Download and share invoice PDFs","Direct WhatsApp invoice sharing"] },
            ].map(({ title,sub,color,items })=>(
              <div key={title} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:18,overflow:"hidden",boxShadow:dk?"none":"0 4px 24px rgba(0,0,0,0.06)" }}>
                <div style={{ padding:isMobile?"16px 18px":"20px 24px",background:dk?`${color}10`:`${color}07`,borderBottom:`0.5px solid ${color}20` }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:4 }}>
                    <div style={{ width:8,height:8,borderRadius:"50%",background:color }} />
                    <p style={{ fontSize:isMobile?16:18,fontWeight:900,color,margin:0 }}>{title}</p>
                  </div>
                  <p style={{ fontSize:12,color:mc,margin:0,marginLeft:18 }}>{sub}</p>
                </div>
                <div style={{ padding:isMobile?"16px 18px":"20px 24px" }}>
                  {items.map((item,i)=>(
                    <div key={i} style={{ display:"flex",alignItems:"flex-start",gap:10,marginBottom:i===items.length-1?0:10 }}>
                      <div style={{ width:20,height:20,background:`${color}15`,border:`0.5px solid ${color}25`,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1 }}>
                        <Check style={{ width:11,height:11,color }}/>
                      </div>
                      <span style={{ fontSize:isMobile?12:13,color:mc,lineHeight:1.5 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg2 }}>
        <div style={{ maxWidth:920,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:44 }}>
            <div style={{ display:"inline-block",background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:20,padding:"5px 14px",marginBottom:12 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>How It Works</span>
            </div>
            <h2 style={{ fontSize:isMobile?24:36,fontWeight:900,color:tc,margin:0,letterSpacing:"-0.03em" }}>Up and running in 10 minutes</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)",gap:isMobile?10:14 }}>
            {[
              { n:"1",icon:"📦",title:"Add Products",    desc:"Enter U&i products with SKU, buying/selling price, stock. Take photos." },
              { n:"2",icon:"🏪",title:"Add Shops",       desc:"Add buyer shops. Set custom prices. Give portal login credentials."      },
              { n:"3",icon:"🧾",title:"Create Invoice",  desc:"Select shop, add products, set payment. PDF auto-downloads."            },
              { n:"4",icon:"📊",title:"Track & Grow",    desc:"Monitor stock, track dues, view analytics. WhatsApp invoices."          },
            ].map(({ n,icon,title,desc })=>(
              <div key={n} className="step-card" style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:16,padding:isMobile?"16px 12px":"22px 18px",textAlign:"center",boxShadow:dk?"none":"0 2px 12px rgba(0,0,0,0.05)" }}>
                <div style={{ width:40,height:40,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:"white",margin:"0 auto 12px",boxShadow:"0 6px 20px rgba(232,93,36,0.35)" }}>{n}</div>
                <div style={{ fontSize:isMobile?26:30,marginBottom:10 }}>{icon}</div>
                <p style={{ fontSize:isMobile?12:14,fontWeight:800,color:tc,margin:"0 0 6px" }}>{title}</p>
                <p style={{ fontSize:isMobile?10:11,color:mc,margin:0,lineHeight:1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg }}>
        <div style={{ maxWidth:920,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:44 }}>
            <div style={{ display:"inline-block",background:"rgba(251,191,36,0.1)",border:"0.5px solid rgba(251,191,36,0.25)",borderRadius:20,padding:"5px 14px",marginBottom:12 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#d97706",letterSpacing:"0.08em",textTransform:"uppercase" }}>⭐ Testimonials</span>
            </div>
            <h2 style={{ fontSize:isMobile?24:36,fontWeight:900,color:tc,margin:0,letterSpacing:"-0.03em" }}>Loved by distributors</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(3,1fr)",gap:isMobile?10:16 }}>
            {[
              { name:"Ramesh Kumar", role:"Kumar Electronics",   city:"Pune",   text:"Invoice PDF looks so professional. My customers are impressed. Saving 2+ hours every day now!" },
              { name:"Suresh Patil",  role:"Patil Mobile Store",  city:"Nashik", text:"Customer portal is game changing. Shops order themselves now. I just confirm and create invoice."  },
              { name:"Vijay Sharma", role:"Sharma Electronics",  city:"Nagpur", text:"Stock tracking is perfect. Low stock alerts save me from running out of earphones and cables."    },
            ].map(({ name,role,city,text },i)=>(
              <div key={name} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:16,padding:isMobile?"18px":"24px",boxShadow:dk?"none":"0 4px 24px rgba(0,0,0,0.06)",position:"relative",overflow:"hidden" }}>
                <div style={{ position:"absolute",top:16,right:18,fontSize:40,opacity:0.06,fontWeight:900,color:"#e85d24",lineHeight:1 }}>"</div>
                <div style={{ display:"flex",gap:2,marginBottom:12 }}>
                  {[1,2,3,4,5].map(i=><Star key={i} style={{ width:15,height:15,fill:"#fbbf24",color:"#fbbf24" }}/>)}
                </div>
                <p style={{ fontSize:isMobile?13:14,color:mc,margin:"0 0 16px",lineHeight:1.7,fontStyle:"italic" }}>"{text}"</p>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <div style={{ width:36,height:36,borderRadius:"50%",background:`hsl(${i*60+20},65%,55%)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"white",flexShrink:0 }}>{name[0]}</div>
                  <div>
                    <p style={{ fontSize:13,fontWeight:700,color:tc,margin:0 }}>{name}</p>
                    <p style={{ fontSize:10,color:sc,margin:"2px 0 0" }}>{role} · {city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg2 }}>
        <div style={{ maxWidth:640,margin:"0 auto",textAlign:"center" }}>
          <div style={{ background:dk?"linear-gradient(135deg,rgba(232,93,36,0.12),rgba(167,139,250,0.08))":"linear-gradient(135deg,rgba(232,93,36,0.07),rgba(167,139,250,0.05))",border:`0.5px solid rgba(232,93,36,0.2)`,borderRadius:24,padding:isMobile?"36px 24px":"56px 48px",boxShadow:dk?"0 0 80px rgba(232,93,36,0.06)":"0 8px 48px rgba(232,93,36,0.08)" }}>
            <div style={{ fontSize:isMobile?36:48,marginBottom:16 }}>🚀</div>
            <h2 style={{ fontSize:isMobile?26:40,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.03em" }}>
              Start managing<br/>
              <span style={{ color:"#e85d24" }}>the smart way</span>
            </h2>
            <p style={{ fontSize:isMobile?13:16,color:mc,margin:"0 0 32px",lineHeight:1.6 }}>Join U&i distributors across Maharashtra saving hours every week. Zero setup cost.</p>
            <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",marginBottom:20 }}>
              <button className="cta-btn" onClick={()=>navigate("/login")}
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:isMobile?"16px 28px":"18px 36px",background:"#e85d24",color:"white",border:"none",borderRadius:14,fontSize:isMobile?15:17,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 8px 32px rgba(232,93,36,0.35)" }}>
                <ArrowRight style={{ width:20,height:20 }}/> Get Started Free
              </button>
              <a href="tel:9359540810"
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"14px 24px":"16px 28px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:14,fontSize:isMobile?14:15,fontWeight:600,textDecoration:"none" }}>
                <Phone style={{ width:17,height:17 }}/> 9359540810
              </a>
            </div>
            <p style={{ fontSize:11,color:sc,margin:0 }}>✓ No credit card required &nbsp;·&nbsp; ✓ Free forever &nbsp;·&nbsp; ✓ Setup in 10 minutes</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding:isMobile?"24px 20px":"36px 48px",borderTop:`0.5px solid ${bdr}`,background:bg }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?16:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <AppLogoIcon size={30}/>
            <div>
              <p style={{ fontSize:13,fontWeight:800,color:tc,margin:0 }}>Mahalaxmi Mobile Accessories</p>
              <p style={{ fontSize:10,color:sc,margin:"2px 0 0" }}>U&i Authorised Distributor · Warud, Maharashtra</p>
            </div>
          </div>
          <div style={{ display:"flex",gap:20,flexWrap:"wrap",alignItems:"center" }}>
            <a href="/privacy" style={{ fontSize:12,color:sc }}>Privacy Policy</a>
            <a href="/terms"   style={{ fontSize:12,color:sc }}>Terms of Service</a>
            <a href="tel:9359540810" style={{ fontSize:12,color:sc }}>9359540810</a>
          </div>
          <p style={{ fontSize:11,color:sc,margin:0 }}>© 2026 Mahalaxmi Mobile Accessories</p>
        </div>
      </footer>
    </div>
  );
}