import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Zap, BarChart2, Package, Users, FileText, Shield, Phone, Check } from "lucide-react";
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
    window.addEventListener("scroll", fn);
    window.addEventListener("resize", fn);
    return () => { window.removeEventListener("scroll", fn); window.removeEventListener("resize", fn); };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveFeature(p => (p+1)%6), 2500);
    return () => clearInterval(t);
  }, []);

  const bg   = dk ? "#07070f" : "#ffffff";
  const bg2  = dk ? "#0d0d1a" : "#f5f5ff";
  const card = dk ? "#13131f" : "#ffffff";
  const tc   = dk ? "#ffffff" : "#0a0a1a";
  const mc   = dk ? "rgba(255,255,255,0.6)" : "#44446a";
  const sc   = dk ? "rgba(255,255,255,0.3)" : "#8888aa";
  const bdr  = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const nbg  = scrolled ? (dk?"rgba(7,7,15,0.97)":"rgba(255,255,255,0.97)") : "transparent";

  const features = [
    { icon:FileText,  color:"#e85d24", title:"Smart Invoicing",    desc:"Professional PDF invoices in 30 seconds. Auto-numbered, WhatsApp ready instantly." },
    { icon:Package,   color:"#f97316", title:"Live Inventory",      desc:"Camera photo capture. Barcode scanner. Real-time stock with low stock alerts."    },
    { icon:Users,     color:"#a78bfa", title:"Customer Portal",     desc:"Each shop gets their own login. Browse products, place orders, view invoices."    },
    { icon:BarChart2, color:"#22c55e", title:"Sales Analytics",     desc:"Revenue charts, top products, shop-wise sales and outstanding dues tracking."     },
    { icon:Zap,       color:"#fbbf24", title:"Order Management",    desc:"Shops place orders from portal. You confirm and auto-create invoice instantly."      },
    { icon:Shield,    color:"#60a5fa", title:"Secure & Reliable",   desc:"JWT auth, encrypted data, Supabase cloud. 99.9% uptime guaranteed."              },
  ];

  return (
    <div style={{ background:bg, color:tc, fontFamily:"Inter,system-ui,sans-serif", minHeight:"100vh", overflowX:"hidden" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes glow{0%,100%{opacity:1}50%{opacity:0.5}}
        @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes gradMove{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
        .hov{transition:all 0.2s!important} .hov:hover{transform:translateY(-2px);opacity:0.9}
        .feat{transition:all 0.25s!important} .feat:hover{transform:translateY(-5px)}
        .step{transition:all 0.2s!important} .step:hover{transform:translateY(-4px)}
        html{scroll-behavior:smooth}
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:100,height:isMobile?56:64,display:"flex",alignItems:"center",justifyContent:"space-between",padding:isMobile?"0 16px":"0 52px",background:nbg,backdropFilter:scrolled?"blur(20px)":"none",borderBottom:scrolled?`0.5px solid ${bdr}`:"none",transition:"all 0.3s" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={isMobile?30:34}/>
          {!isMobile && <div>
            <p style={{ fontSize:13,fontWeight:800,color:tc,margin:0,lineHeight:1 }}>Mahalaxmi</p>
            <p style={{ fontSize:9,color:sc,margin:0,letterSpacing:"0.08em",fontWeight:600 }}>MOBILE ACCESSORIES</p>
          </div>}
        </div>
        <div style={{ display:"flex",gap:8,alignItems:"center" }}>
          <ThemeToggle size="sm"/>
          <button className="hov" onClick={()=>navigate("/customer/login")}
            style={{ padding:isMobile?"8px 14px":"9px 18px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:10,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            {isMobile?"Customer":"Customer Portal"}
          </button>
          <button className="hov" onClick={()=>navigate("/login")}
            style={{ padding:isMobile?"8px 16px":"9px 22px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 20px rgba(232,93,36,0.4)" }}>
            {isMobile?"Login":"Owner Login"}
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:isMobile?"80px 24px 48px":"110px 52px 60px",textAlign:"center",position:"relative",overflow:"hidden",background:dk?"#07070f":bg }}>
        {/* Animated mesh background */}
        <div style={{ position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none" }}>
          {/* Main glow */}
          <div style={{ position:"absolute",top:"30%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:600,background:dk?"radial-gradient(circle,rgba(232,93,36,0.12) 0%,rgba(194,65,12,0.06) 40%,transparent 70%)":"radial-gradient(circle,rgba(232,93,36,0.1) 0%,rgba(249,115,22,0.05) 40%,transparent 70%)",animation:"floatY 8s ease-in-out infinite" }}/>
          {/* Left purple glow */}
          <div style={{ position:"absolute",top:"20%",left:"-5%",width:400,height:400,background:dk?"radial-gradient(circle,rgba(167,139,250,0.08) 0%,transparent 70%)":"radial-gradient(circle,rgba(167,139,250,0.06) 0%,transparent 70%)",animation:"floatY 10s ease-in-out infinite reverse" }}/>
          {/* Right green glow */}
          <div style={{ position:"absolute",bottom:"10%",right:"-5%",width:350,height:350,background:dk?"radial-gradient(circle,rgba(34,197,94,0.06) 0%,transparent 70%)":"radial-gradient(circle,rgba(34,197,94,0.05) 0%,transparent 70%)",animation:"floatY 12s ease-in-out infinite" }}/>
          {/* Grid lines */}
          <div style={{ position:"absolute",inset:0,backgroundImage:dk?"linear-gradient(rgba(255,255,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.03) 1px,transparent 1px)":"linear-gradient(rgba(0,0,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.04) 1px,transparent 1px)",backgroundSize:"60px 60px" }}/>
          {/* Gradient overlay top */}
          <div style={{ position:"absolute",top:0,left:0,right:0,height:200,background:dk?"linear-gradient(to bottom,#07070f,transparent)":"linear-gradient(to bottom,#ffffff,transparent)" }}/>
          {/* Gradient overlay bottom */}
          <div style={{ position:"absolute",bottom:0,left:0,right:0,height:200,background:dk?"linear-gradient(to top,#07070f,transparent)":"linear-gradient(to top,#ffffff,transparent)" }}/>
          {/* Orange accent top-right */}
          <div style={{ position:"absolute",top:"-10%",right:"-10%",width:500,height:500,background:dk?"radial-gradient(circle,rgba(232,93,36,0.07) 0%,transparent 60%)":"radial-gradient(circle,rgba(232,93,36,0.06) 0%,transparent 60%)",animation:"floatY 9s ease-in-out infinite 2s" }}/>
          {/* Dot pattern */}
          <div style={{ position:"absolute",inset:0,backgroundImage:dk?"radial-gradient(rgba(255,255,255,0.08) 1px,transparent 1px)":"radial-gradient(rgba(0,0,0,0.06) 1px,transparent 1px)",backgroundSize:"32px 32px",opacity:0.4 }}/>
        </div>
        <div style={{ position:"absolute",top:"30%",right:"5%",width:250,height:250,background:"radial-gradient(circle,rgba(34,197,94,0.04) 0%,transparent 70%)",pointerEvents:"none" }}/>

        <div style={{ position:"relative",maxWidth:700,animation:"fadeUp 0.9s ease both" }}>
          {/* Big Logo + Name */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:isMobile?14:20,marginBottom:isMobile?28:40 }}>
            <div style={{ position:"relative" }}>
              <AppLogoIcon size={isMobile?64:88}/>
              <div style={{ position:"absolute",inset:-4,borderRadius:20,background:"rgba(232,93,36,0.15)",filter:"blur(12px)",zIndex:-1 }}/>
            </div>
            <div style={{ textAlign:"left" }}>
              <p style={{ fontSize:isMobile?36:56,fontWeight:900,color:tc,margin:0,lineHeight:0.95,letterSpacing:"-0.04em" }}>Mahalaxmi</p>
              <p style={{ fontSize:isMobile?18:26,fontWeight:700,color:"#e85d24",margin:"6px 0 0",letterSpacing:"0.01em" }}>Mobile Accessories</p>
              <p style={{ fontSize:isMobile?11:13,color:sc,margin:"4px 0 0",letterSpacing:"0.06em",fontWeight:500 }}>U&I AUTHORISED DISTRIBUTOR</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",alignItems:"center",marginBottom:isMobile?36:48 }}>
            <button className="hov" onClick={()=>navigate("/customer/login")}
              style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:isMobile?"16px 36px":"18px 44px",background:"#e85d24",color:"white",border:"none",borderRadius:14,fontSize:isMobile?16:18,fontWeight:800,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto",boxShadow:"0 8px 40px rgba(232,93,36,0.4)",letterSpacing:"-0.01em" }}>
              <Zap style={{ width:20,height:20 }}/> Get Started Free
            </button>

          </div>

          {/* Stats */}
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:isMobile?8:14 }}>
            {[
              { value:"30s",  label:"Invoice creation", color:"#e85d24" },
              { value:"100%", label:"Stock accuracy",   color:"#22c55e" },
              { value:"Rs.0", label:"Setup cost",       color:"#a78bfa" },
              { value:"24/7", label:"Always online",    color:"#60a5fa" },
            ].map(({ value,label,color })=>(
              <div key={label} style={{ background:dk?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.03)",border:`0.5px solid ${dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)"}`,borderRadius:14,padding:isMobile?"12px 6px":"18px 12px",textAlign:"center",backdropFilter:"blur(8px)" }}>
                <p style={{ fontSize:isMobile?20:26,fontWeight:900,color,margin:0,lineHeight:1 }}>{value}</p>
                <p style={{ fontSize:isMobile?9:11,color:sc,margin:"6px 0 0",lineHeight:1.3,fontWeight:500 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding:isMobile?"56px 24px":"88px 52px",background:bg2,position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",inset:0,backgroundImage:dk?"radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px)":"radial-gradient(rgba(0,0,0,0.04) 1px,transparent 1px)",backgroundSize:"40px 40px",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${dk?"rgba(232,93,36,0.3)":"rgba(232,93,36,0.2)"},transparent)` }}/>
        <div style={{ position:"absolute",bottom:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${dk?"rgba(232,93,36,0.3)":"rgba(232,93,36,0.2)"},transparent)` }}/>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?36:56 }}>
            <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.25)",borderRadius:24,padding:"6px 18px",marginBottom:14 }}>
              <div style={{ width:6,height:6,background:"#e85d24",borderRadius:"50%",animation:"glow 2s infinite" }}/>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>Features</span>
            </div>
            <h2 style={{ fontSize:isMobile?28:42,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.03em" }}>Everything you need</h2>
            <p style={{ fontSize:isMobile?13:16,color:mc,margin:0 }}>Built specifically for U&i mobile accessory distributors</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(3,1fr)",gap:isMobile?10:18 }}>
            {features.map(({ icon:Icon,color,title,desc },i)=>(
              <div key={title} className="feat"
                style={{ background:card,border:`0.5px solid ${i===activeFeature?color+"60":bdr}`,borderRadius:18,padding:isMobile?"16px":"24px",boxShadow:i===activeFeature?`0 0 0 1px ${color}20, 0 16px 48px ${color}10`:(dk?"none":"0 2px 16px rgba(0,0,0,0.04)"),cursor:"default",position:"relative",overflow:"hidden" }}>
                {i===activeFeature && <div style={{ position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${color},transparent)` }}/>}
                <div style={{ width:48,height:48,background:`${color}12`,border:`0.5px solid ${color}25`,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14 }}>
                  <Icon style={{ width:24,height:24,color }}/>
                </div>
                <p style={{ fontSize:isMobile?13:15,fontWeight:800,color:tc,margin:"0 0 8px",letterSpacing:"-0.01em" }}>{title}</p>
                <p style={{ fontSize:isMobile?11:12,color:mc,margin:0,lineHeight:1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding:isMobile?"56px 24px":"88px 52px",background:bg,position:"relative" }}>
        <div style={{ maxWidth:960,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?36:56 }}>
            <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.25)",borderRadius:24,padding:"6px 18px",marginBottom:14 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>How It Works</span>
            </div>
            <h2 style={{ fontSize:isMobile?28:42,fontWeight:900,color:tc,margin:0,letterSpacing:"-0.03em" }}>Up and running in 10 minutes</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)",gap:isMobile?10:16 }}>
            {[
              { n:"1",icon:"📦",color:"#e85d24", title:"Add Products",   desc:"Enter U&i products with SKU, price, stock. Take photos with camera."        },
              { n:"2",icon:"🏪",color:"#f97316", title:"Add Shops",      desc:"Add buyer shops. Set custom prices. Give portal login access."               },
              { n:"3",icon:"🧾",color:"#a78bfa", title:"Create Invoice", desc:"Select shop, add products, payment. PDF auto-downloads instantly."           },
              { n:"4",icon:"📊",color:"#22c55e", title:"Track & Grow",   desc:"Monitor stock, track dues, analytics. WhatsApp invoices to customers."       },
            ].map(({ n,icon,color,title,desc })=>(
              <div key={n} className="step" style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:18,padding:isMobile?"16px 14px":"24px 20px",textAlign:"center",boxShadow:dk?"none":"0 2px 16px rgba(0,0,0,0.04)",position:"relative",overflow:"hidden" }}>
                <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${color}80,${color})` }}/>
                <div style={{ width:48,height:48,background:`linear-gradient(135deg,${color},${color}cc)`,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:"white",margin:"0 auto 14px",boxShadow:`0 8px 24px ${color}40` }}>{n}</div>
                <div style={{ fontSize:isMobile?28:32,marginBottom:10 }}>{icon}</div>
                <p style={{ fontSize:isMobile?13:15,fontWeight:800,color:tc,margin:"0 0 8px",letterSpacing:"-0.01em" }}>{title}</p>
                <p style={{ fontSize:isMobile?11:12,color:mc,margin:0,lineHeight:1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:isMobile?"56px 24px":"88px 52px",background:bg2,position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",inset:0,backgroundImage:dk?"radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px)":"radial-gradient(rgba(0,0,0,0.04) 1px,transparent 1px)",backgroundSize:"40px 40px",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${dk?"rgba(232,93,36,0.3)":"rgba(232,93,36,0.2)"},transparent)` }}/>
        <div style={{ maxWidth:680,margin:"0 auto" }}>
          <div style={{ background:dk?"linear-gradient(135deg,rgba(232,93,36,0.1),rgba(167,139,250,0.07),rgba(232,93,36,0.05))":"linear-gradient(135deg,rgba(232,93,36,0.06),rgba(167,139,250,0.04))",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:28,padding:isMobile?"36px 24px":"60px 52px",textAlign:"center",position:"relative",overflow:"hidden" }}>
            <div style={{ position:"absolute",top:-40,right:-40,width:200,height:200,background:"radial-gradient(circle,rgba(232,93,36,0.08) 0%,transparent 70%)",pointerEvents:"none" }}/>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:20 }}>
              <AppLogoIcon size={isMobile?36:44}/>
              <div style={{ textAlign:"left" }}>
                <p style={{ fontSize:isMobile?18:22,fontWeight:900,color:tc,margin:0,lineHeight:1,letterSpacing:"-0.02em" }}>Mahalaxmi</p>
                <p style={{ fontSize:isMobile?12:14,fontWeight:700,color:"#e85d24",margin:"3px 0 0" }}>Mobile Accessories</p>
              </div>
            </div>
            <h2 style={{ fontSize:isMobile?28:42,fontWeight:900,color:tc,margin:"0 0 28px",letterSpacing:"-0.03em",lineHeight:1.1 }}>
              Start managing<br/><span style={{ color:"#e85d24" }}>the smart way</span>
            </h2>
            <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",marginBottom:24 }}>
              <button className="hov" onClick={()=>navigate("/login")}
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"15px 32px":"17px 40px",background:"#e85d24",color:"white",border:"none",borderRadius:14,fontSize:isMobile?15:17,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 8px 40px rgba(232,93,36,0.4)" }}>
                <ArrowRight style={{ width:18,height:18 }}/> Get Started Free
              </button>
              <a href="tel:9359540810"
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"13px 28px":"15px 32px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:14,fontSize:isMobile?14:15,fontWeight:600,textDecoration:"none" }}>
                <Phone style={{ width:16,height:16 }}/> 9359540810
              </a>
            </div>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:isMobile?14:24,flexWrap:"wrap" }}>
              {["No credit card","Free forever","10 min setup"].map(t=>(
                <div key={t} style={{ display:"flex",alignItems:"center",gap:6 }}>
                  <div style={{ width:18,height:18,background:"rgba(34,197,94,0.15)",border:"0.5px solid rgba(34,197,94,0.3)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <Check style={{ width:10,height:10,color:"#22c55e" }}/>
                  </div>
                  <span style={{ fontSize:12,color:sc,fontWeight:500 }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding:isMobile?"24px 24px":"36px 52px",borderTop:`0.5px solid ${bdr}`,background:bg }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?16:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <AppLogoIcon size={120}/>
            <div>
              <p style={{ fontSize:13,fontWeight:800,color:tc,margin:0 }}>Mahalaxmi Mobile Accessories</p>
              <p style={{ fontSize:10,color:sc,margin:"2px 0 0" }}>U&i Authorised Distributor · Warud, Maharashtra</p>
            </div>
          </div>
          <div style={{ display:"flex",gap:20,flexWrap:"wrap",alignItems:"center" }}>
            <a href="/privacy" style={{ fontSize:12,color:sc,textDecoration:"none" }}>Privacy Policy</a>
            <a href="/terms"   style={{ fontSize:12,color:sc,textDecoration:"none" }}>Terms of Service</a>
            <a href="tel:9359540810" style={{ fontSize:12,color:sc,textDecoration:"none" }}>9359540810</a>
          </div>
          <p style={{ fontSize:11,color:sc,margin:0 }}>© 2026 Mahalaxmi Mobile Accessories</p>
        </div>
      </footer>
    </div>
  );
}