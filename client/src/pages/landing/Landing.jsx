import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Zap, BarChart2, Package, Users, FileText, Shield, Phone, Check, Star } from "lucide-react";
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
  const bg2  = dk ? "#0d0d1a" : "#f7f7ff";
  const card = dk ? "#12121f" : "#ffffff";
  const tc   = dk ? "#ffffff" : "#0a0a1a";
  const mc   = dk ? "rgba(255,255,255,0.6)" : "#44446a";
  const sc   = dk ? "rgba(255,255,255,0.35)" : "#8888aa";
  const bdr  = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const nbg  = scrolled ? (dk?"rgba(7,7,15,0.96)":"rgba(255,255,255,0.96)") : "transparent";

  const features = [
    { icon:FileText,  color:"#e85d24", title:"Smart Invoicing",   desc:"Professional PDF invoices in 30 seconds. Auto-numbered, WhatsApp ready." },
    { icon:Package,   color:"#f97316", title:"Live Inventory",     desc:"Camera photo capture. Barcode scanner. Real-time stock tracking."        },
    { icon:Users,     color:"#a78bfa", title:"Customer Portal",    desc:"Each shop gets their own login. Browse products and place orders."         },
    { icon:BarChart2, color:"#22c55e", title:"Sales Analytics",    desc:"Revenue charts, top products, shop-wise sales and dues tracking."         },
    { icon:Zap,       color:"#fbbf24", title:"Custom Pricing",     desc:"Set different prices per shop. Margins shown with color coding."          },
    { icon:Shield,    color:"#60a5fa", title:"Secure and Reliable",desc:"JWT auth, encrypted data, Supabase cloud. 99.9% uptime guaranteed."       },
  ];

  return (
    <div style={{ background:bg, color:tc, fontFamily:"Inter,system-ui,sans-serif", minHeight:"100vh", overflowX:"hidden" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes glow{0%,100%{opacity:1}50%{opacity:0.6}}
        .hov:hover{opacity:0.85;transform:translateY(-1px);transition:all 0.2s}
        .feat:hover{transform:translateY(-3px);transition:all 0.2s}
        .step:hover{transform:translateY(-3px);transition:all 0.2s}
      `}</style>

      {/* NAVBAR */}
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:100,height:isMobile?56:64,display:"flex",alignItems:"center",justifyContent:"space-between",padding:isMobile?"0 16px":"0 48px",background:nbg,backdropFilter:scrolled?"blur(16px)":"none",borderBottom:scrolled?`0.5px solid ${bdr}`:"none",transition:"all 0.3s" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <AppLogoIcon size={isMobile?30:34} />
          {!isMobile && (
            <div>
              <p style={{ fontSize:13,fontWeight:800,color:tc,margin:0,lineHeight:1 }}>Mahalaxmi</p>
              <p style={{ fontSize:9,color:sc,margin:0,letterSpacing:"0.06em",fontWeight:600 }}>MOBILE ACCESSORIES</p>
            </div>
          )}
        </div>
        <div style={{ display:"flex",gap:8,alignItems:"center" }}>
          <ThemeToggle size="sm" />
          <button className="hov" onClick={()=>navigate("/customer/login")}
            style={{ padding:isMobile?"8px 14px":"9px 18px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:10,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            {isMobile?"Customer":"Customer Portal"}
          </button>
          <button className="hov" onClick={()=>navigate("/login")}
            style={{ padding:isMobile?"8px 16px":"9px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(232,93,36,0.35)" }}>
            {isMobile?"Login":"Owner Login"}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:isMobile?"88px 20px 48px":"110px 48px 60px",textAlign:"center",position:"relative",overflow:"hidden",background:dk?"#07070f":bg }}>
        <div style={{ position:"absolute",top:"15%",left:"50%",transform:"translateX(-50%)",width:isMobile?280:560,height:isMobile?280:560,background:"radial-gradient(circle,rgba(232,93,36,0.07) 0%,transparent 70%)",pointerEvents:"none" }} />
        <div style={{ position:"absolute",bottom:"15%",left:"5%",width:180,height:180,background:"radial-gradient(circle,rgba(167,139,250,0.05) 0%,transparent 70%)",pointerEvents:"none" }} />
        <div style={{ position:"absolute",bottom:"15%",right:"5%",width:180,height:180,background:"radial-gradient(circle,rgba(34,197,94,0.05) 0%,transparent 70%)",pointerEvents:"none" }} />

        <div style={{ position:"relative",maxWidth:680,animation:"fadeUp 0.8s ease both" }}>
          {/* Live badge */}
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:dk?"rgba(232,93,36,0.1)":"rgba(232,93,36,0.08)",border:"0.5px solid rgba(232,93,36,0.3)",borderRadius:24,padding:"7px 16px",marginBottom:24 }}>
            <div style={{ width:7,height:7,background:"#22c55e",borderRadius:"50%",animation:"glow 2s infinite" }} />
            <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>World-Class Billing Software</span>
          </div>

          {/* Logo + Name in hero */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:16 }}>
            <AppLogoIcon size={isMobile?40:52} />
            <div style={{ textAlign:"left" }}>
              <p style={{ fontSize:isMobile?22:28,fontWeight:900,color:tc,margin:0,lineHeight:1.1,letterSpacing:"-0.02em" }}>Mahalaxmi</p>
              <p style={{ fontSize:isMobile?13:16,fontWeight:700,color:"#e85d24",margin:0,letterSpacing:"0.02em" }}>Mobile Accessories</p>
            </div>
          </div>

          {/* Tagline */}
          <h1 style={{ fontSize:isMobile?"clamp(28px,8vw,38px)":"clamp(44px,5vw,62px)",fontWeight:900,lineHeight:1.1,margin:"0 0 16px",letterSpacing:"-0.04em",color:tc }}>
            Billing made simple<br/>
            <span style={{ color:"#e85d24" }}>for U&i distributors</span>
          </h1>

          <p style={{ fontSize:isMobile?14:17,color:mc,lineHeight:1.75,margin:"0 auto 32px",maxWidth:500 }}>
            Create professional invoices in 30 seconds. Track inventory, manage shops and grow your business with one powerful app.
          </p>

          {/* CTA */}
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",alignItems:"center",marginBottom:40 }}>
            <button className="hov" onClick={()=>navigate("/login")}
              style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:isMobile?"16px 32px":"18px 40px",background:"#e85d24",color:"white",border:"none",borderRadius:14,fontSize:isMobile?15:17,fontWeight:800,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto",boxShadow:"0 8px 32px rgba(232,93,36,0.35)" }}>
              <Zap style={{ width:20,height:20 }}/> Get Started Free
            </button>
            <button className="hov" onClick={()=>navigate("/customer/login")}
              style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"14px 28px":"16px 32px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:14,fontSize:isMobile?14:16,fontWeight:600,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto" }}>
              Customer Portal <ArrowRight style={{ width:16,height:16 }}/>
            </button>
          </div>

          {/* Stats */}
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:isMobile?8:12 }}>
            {[
              { value:"30s",  label:"Invoice creation" },
              { value:"100%", label:"Stock accuracy"   },
              { value:"Rs.0", label:"Setup cost"       },
              { value:"24/7", label:"Always online"    },
            ].map(({ value,label })=>(
              <div key={label} style={{ background:dk?"rgba(255,255,255,0.04)":"rgba(232,93,36,0.05)",border:`0.5px solid ${dk?"rgba(255,255,255,0.07)":"rgba(232,93,36,0.12)"}`,borderRadius:14,padding:isMobile?"12px 6px":"16px 12px",textAlign:"center" }}>
                <p style={{ fontSize:isMobile?18:22,fontWeight:900,color:"#e85d24",margin:0,lineHeight:1 }}>{value}</p>
                <p style={{ fontSize:isMobile?9:10,color:sc,margin:"5px 0 0",lineHeight:1.3 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg2 }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?32:52 }}>
            <div style={{ display:"inline-block",background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:20,padding:"5px 16px",marginBottom:12 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>Features</span>
            </div>
            <h2 style={{ fontSize:isMobile?26:40,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.03em" }}>Everything you need</h2>
            <p style={{ fontSize:isMobile?13:16,color:mc,margin:0 }}>Built specifically for U&i mobile accessory distributors</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(3,1fr)",gap:isMobile?10:16 }}>
            {features.map(({ icon:Icon,color,title,desc },i)=>(
              <div key={title} className="feat"
                style={{ background:card,border:`0.5px solid ${i===activeFeature?"rgba(232,93,36,0.4)":bdr}`,borderRadius:16,padding:isMobile?"16px":"22px",boxShadow:i===activeFeature?(dk?"0 0 0 1px rgba(232,93,36,0.15),0 12px 32px rgba(232,93,36,0.08)":"0 0 0 1px rgba(232,93,36,0.1),0 8px 24px rgba(232,93,36,0.06)"):(dk?"none":"0 2px 12px rgba(0,0,0,0.04)") }}>
                <div style={{ width:44,height:44,background:`${color}15`,border:`0.5px solid ${color}25`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
                  <Icon style={{ width:22,height:22,color }}/>
                </div>
                <p style={{ fontSize:isMobile?12:14,fontWeight:800,color:tc,margin:"0 0 7px" }}>{title}</p>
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
            <h2 style={{ fontSize:isMobile?24:36,fontWeight:900,color:tc,margin:"0 0 10px",letterSpacing:"-0.03em" }}>Two powerful panels</h2>
            <p style={{ fontSize:isMobile?13:15,color:mc,margin:0 }}>Complete control for you. Your shops get their own secure portal.</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:isMobile?12:16 }}>
            {[
              { title:"Owner Panel",     sub:"Full control of your business",   color:"#e85d24", items:["Sales dashboard with live stats","Create invoices and auto PDF download","Inventory with camera photo capture","Custom pricing per shop","Real-time order notifications","Analytics and due tracking"] },
              { title:"Customer Portal", sub:"Each shop gets their own login",   color:"#a78bfa", items:["Browse full product catalog with photos","See exclusive custom prices","Add to cart and place order requests","Track order status in real-time","Download and share invoice PDFs","Direct WhatsApp invoice sharing"] },
            ].map(({ title,sub,color,items })=>(
              <div key={title} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:18,overflow:"hidden",boxShadow:dk?"none":"0 4px 24px rgba(0,0,0,0.06)" }}>
                <div style={{ padding:isMobile?"16px 18px":"20px 24px",background:dk?`${color}10`:`${color}07`,borderBottom:`0.5px solid ${color}20` }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:4 }}>
                    <div style={{ width:8,height:8,borderRadius:"50%",background:color,flexShrink:0 }} />
                    <p style={{ fontSize:isMobile?15:18,fontWeight:900,color,margin:0 }}>{title}</p>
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
            <div style={{ display:"inline-block",background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:20,padding:"5px 16px",marginBottom:12 }}>
              <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.08em",textTransform:"uppercase" }}>How It Works</span>
            </div>
            <h2 style={{ fontSize:isMobile?24:36,fontWeight:900,color:tc,margin:0,letterSpacing:"-0.03em" }}>Up and running in 10 minutes</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)",gap:isMobile?10:14 }}>
            {[
              { n:"1", title:"Add Products",   desc:"Enter U&i products with SKU, price and stock. Take photos with camera." },
              { n:"2", title:"Add Shops",      desc:"Add buyer shops. Set custom prices. Give them portal login access."     },
              { n:"3", title:"Create Invoice", desc:"Select shop, add products, set payment. PDF auto-downloads instantly."  },
              { n:"4", title:"Track and Grow", desc:"Monitor stock levels, track dues, view analytics. WhatsApp invoices."  },
            ].map(({ n,title,desc })=>(
              <div key={n} className="step" style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:16,padding:isMobile?"16px 12px":"22px 18px",textAlign:"center",boxShadow:dk?"none":"0 2px 12px rgba(0,0,0,0.04)" }}>
                <div style={{ width:44,height:44,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:900,color:"white",margin:"0 auto 14px",boxShadow:"0 6px 20px rgba(232,93,36,0.35)" }}>{n}</div>
                <p style={{ fontSize:isMobile?13:15,fontWeight:800,color:tc,margin:"0 0 8px" }}>{title}</p>
                <p style={{ fontSize:isMobile?11:12,color:mc,margin:0,lineHeight:1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:isMobile?"48px 20px":"80px 48px",background:bg }}>
        <div style={{ maxWidth:640,margin:"0 auto" }}>
          <div style={{ background:dk?"linear-gradient(135deg,rgba(232,93,36,0.1),rgba(167,139,250,0.07))":"linear-gradient(135deg,rgba(232,93,36,0.06),rgba(167,139,250,0.04))",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:24,padding:isMobile?"36px 24px":"56px 48px",textAlign:"center" }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:20 }}>
              <AppLogoIcon size={36} />
              <div style={{ textAlign:"left" }}>
                <p style={{ fontSize:16,fontWeight:900,color:tc,margin:0,lineHeight:1.1 }}>Mahalaxmi</p>
                <p style={{ fontSize:11,fontWeight:700,color:"#e85d24",margin:0 }}>Mobile Accessories</p>
              </div>
            </div>
            <h2 style={{ fontSize:isMobile?26:38,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.03em" }}>
              Start managing<br/>
              <span style={{ color:"#e85d24" }}>the smart way</span>
            </h2>
            <p style={{ fontSize:isMobile?13:15,color:mc,margin:"0 0 28px",lineHeight:1.6 }}>Join U&i distributors across Maharashtra saving hours every week. Zero setup cost.</p>
            <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",marginBottom:20 }}>
              <button className="hov" onClick={()=>navigate("/login")}
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"15px 28px":"17px 36px",background:"#e85d24",color:"white",border:"none",borderRadius:12,fontSize:isMobile?15:16,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 8px 32px rgba(232,93,36,0.35)" }}>
                <ArrowRight style={{ width:18,height:18 }}/> Get Started Free
              </button>
              <a href="tel:9359540810"
                style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"13px 24px":"15px 28px",background:dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.05)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:12,fontSize:isMobile?14:15,fontWeight:600,textDecoration:"none" }}>
                <Phone style={{ width:16,height:16 }}/> 9359540810
              </a>
            </div>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:isMobile?12:20,flexWrap:"wrap" }}>
              {["No credit card required","Free forever","Setup in 10 minutes"].map(t=>(
                <div key={t} style={{ display:"flex",alignItems:"center",gap:5 }}>
                  <div style={{ width:16,height:16,background:"rgba(34,197,94,0.15)",border:"0.5px solid rgba(34,197,94,0.3)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <Check style={{ width:9,height:9,color:"#22c55e" }}/>
                  </div>
                  <span style={{ fontSize:11,color:sc }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding:isMobile?"24px 20px":"36px 48px",borderTop:`0.5px solid ${bdr}`,background:bg2 }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?16:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <AppLogoIcon size={30}/>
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