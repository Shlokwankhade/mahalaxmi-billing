import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Zap, BarChart2, Package, Users, FileText, Star, Shield, Phone, Check } from "lucide-react";
import { AppLogoIcon } from "../../components/AppLogo";
import ThemeToggle from "../../components/ThemeToggle";
import useThemeStore from "../../store/themeStore";

export default function Landing() {
  const navigate = useNavigate();
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const canvasRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => { setScrolled(window.scrollY > 30); setIsMobile(window.innerWidth < 768); };
    window.addEventListener("scroll", fn);
    window.addEventListener("resize", fn);
    return () => { window.removeEventListener("scroll", fn); window.removeEventListener("resize", fn); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = Array.from({ length: isMobile ? 15 : 40 }, () => ({
      x: Math.random()*canvas.width, y: Math.random()*canvas.height,
      r: Math.random()*2+0.5, vx:(Math.random()-0.5)*0.3, vy:(Math.random()-0.5)*0.3, o:Math.random()*0.4+0.1
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      particles.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>canvas.width) p.vx*=-1;
        if(p.y<0||p.y>canvas.height) p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(232,93,36,${p.o})`; ctx.fill();
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [isMobile]);

  // Theme colors
  const bg    = dk ? "#060609" : "#ffffff";
  const bg2   = dk ? "#0a0a14" : "#f8f8ff";
  const card  = dk ? "#111120" : "#ffffff";
  const tc    = dk ? "#ffffff" : "#111118";
  const mc    = dk ? "rgba(255,255,255,0.55)" : "#4a4a6a";
  const sc    = dk ? "rgba(255,255,255,0.35)" : "#7777a0";
  const bdr   = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";
  const nbg   = scrolled ? (dk?"rgba(6,6,9,0.96)":"rgba(255,255,255,0.96)") : "transparent";

  const features = [
    { icon:FileText,  title:"Smart Invoicing",   desc:"Create professional PDF invoices in 30 seconds. Auto-numbered, WhatsApp ready." },
    { icon:Package,   title:"Live Inventory",     desc:"Camera photo capture. Real-time stock. Low stock alerts. Barcode scanner."      },
    { icon:Users,     title:"Customer Portal",    desc:"Each shop gets their own login. Browse products, place orders, view invoices."   },
    { icon:BarChart2, title:"Sales Analytics",    desc:"Revenue charts, top products, shop-wise sales. Know your business numbers."     },
    { icon:Zap,       title:"Custom Pricing",     desc:"Set different prices per shop. Margins calculated automatically."               },
    { icon:Shield,    title:"Secure & Reliable",  desc:"JWT auth, encrypted data, Supabase cloud. Your data is always safe."           },
  ];

  const stats = [
    { value:"2 min", label:"Invoice creation" },
    { value:"100%",  label:"Stock accuracy"   },
    { value:"₹0",    label:"Setup cost"        },
    { value:"24/7",  label:"Always online"     },
  ];

  return (
    <div style={{ background:bg, color:tc, fontFamily:"Inter,system-ui,sans-serif", minHeight:"100vh", overflowX:"hidden", transition:"background 0.3s,color 0.3s" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        .feat:hover{transform:translateY(-3px);transition:transform 0.2s}
        a{color:inherit;text-decoration:none}
      `}</style>

      {/* NAVBAR */}
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:100,height:isMobile?52:60,display:"flex",alignItems:"center",justifyContent:"space-between",padding:isMobile?"0 16px":"0 40px",background:nbg,backdropFilter:scrolled?"blur(12px)":"none",borderBottom:scrolled?`0.5px solid ${bdr}`:"none",transition:"all 0.3s" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <AppLogoIcon size={isMobile?28:32} />
          {!isMobile && <span style={{ fontSize:13,fontWeight:700,color:tc }}>Mahalaxmi</span>}
        </div>
        <div style={{ display:"flex",gap:8,alignItems:"center" }}>
          <ThemeToggle size="sm" />
          <button onClick={()=>navigate("/customer/login")} style={{ padding:isMobile?"7px 12px":"8px 16px",background:dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.06)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:9,fontSize:isMobile?11:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            {isMobile?"Customer":"Customer Portal"}
          </button>
          <button onClick={()=>navigate("/login")} style={{ padding:isMobile?"7px 14px":"8px 18px",background:"#e85d24",color:"white",border:"none",borderRadius:9,fontSize:isMobile?11:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
            {isMobile?"Login":"Owner Login"}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position:"relative",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:isMobile?"80px 20px 40px":"100px 40px 60px",textAlign:"center",overflow:"hidden",background:dk?"#060609":"linear-gradient(135deg,#fff5f0,#ffffff,#f0f0ff)" }}>
        <canvas ref={canvasRef} style={{ position:"absolute",inset:0,pointerEvents:"none",opacity:dk?1:0.5 }} />
        <div style={{ position:"relative",maxWidth:700,animation:"fadeUp 0.8s ease both" }}>
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:dk?"rgba(232,93,36,0.1)":"rgba(232,93,36,0.08)",border:`0.5px solid rgba(232,93,36,0.25)`,borderRadius:20,padding:"6px 14px",marginBottom:isMobile?20:28 }}>
            <div style={{ width:6,height:6,background:"#22c55e",borderRadius:"50%" }} />
            <span style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.05em" }}>WORLD-CLASS BILLING SOFTWARE</span>
          </div>
          <h1 style={{ fontSize:isMobile?"clamp(30px,8vw,40px)":"clamp(48px,6vw,68px)",fontWeight:900,lineHeight:1.1,marginBottom:isMobile?16:20,letterSpacing:"-0.03em",color:tc }}>
            Mahalaxmi<br/>
            <span style={{ color:"#e85d24" }}>Mobile Accessories</span>
          </h1>
          <p style={{ fontSize:isMobile?14:17,color:mc,lineHeight:1.7,marginBottom:isMobile?28:36,maxWidth:520,margin:"0 auto 28px" }}>
            Complete billing, inventory and customer management for U&i distributors. Create professional invoices, track every product.
          </p>
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row",alignItems:"center" }}>
            <button onClick={()=>navigate("/login")} style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"15px 32px":"16px 36px",background:"#e85d24",color:"white",border:"none",borderRadius:12,fontSize:isMobile?15:16,fontWeight:800,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto",boxShadow:"0 8px 32px rgba(232,93,36,0.3)" }}>
              <Zap style={{ width:18,height:18 }}/> Get Started Free
            </button>
            <button onClick={()=>navigate("/customer/login")} style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:isMobile?"13px 28px":"14px 32px",background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:12,fontSize:isMobile?14:15,fontWeight:600,cursor:"pointer",fontFamily:"inherit",width:isMobile?"100%":"auto" }}>
              Customer Portal <ArrowRight style={{ width:16,height:16 }}/>
            </button>
          </div>
          {/* Stats */}
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:isMobile?8:16,marginTop:isMobile?32:48 }}>
            {stats.map(({ value,label })=>(
              <div key={label} style={{ background:dk?"rgba(255,255,255,0.05)":"rgba(232,93,36,0.06)",border:`0.5px solid ${dk?"rgba(255,255,255,0.08)":"rgba(232,93,36,0.15)"}`,borderRadius:12,padding:isMobile?"12px 8px":"16px" }}>
                <p style={{ fontSize:isMobile?20:26,fontWeight:900,color:"#e85d24",margin:0,lineHeight:1 }}>{value}</p>
                <p style={{ fontSize:isMobile?9:11,color:mc,margin:"4px 0 0",lineHeight:1.3 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:isMobile?"48px 20px":"80px 40px",background:bg2 }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?32:48 }}>
            <p style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8 }}>FEATURES</p>
            <h2 style={{ fontSize:isMobile?26:38,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.02em" }}>Everything you need</h2>
            <p style={{ fontSize:isMobile?13:15,color:mc,margin:0 }}>Built specifically for U&i mobile accessory distributors</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(3,1fr)",gap:isMobile?10:16 }}>
            {features.map(({ icon:Icon,title,desc },i)=>(
              <div key={title} className="feat" style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:14,padding:isMobile?"14px":"20px",boxShadow:dk?"none":"0 2px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ width:36,height:36,background:"rgba(232,93,36,0.1)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10 }}>
                  <Icon style={{ width:18,height:18,color:"#e85d24" }}/>
                </div>
                <p style={{ fontSize:isMobile?12:14,fontWeight:700,color:tc,margin:"0 0 6px" }}>{title}</p>
                <p style={{ fontSize:isMobile?10:12,color:mc,margin:0,lineHeight:1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TWO PANELS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 40px",background:bg }}>
        <div style={{ maxWidth:900,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:40 }}>
            <h2 style={{ fontSize:isMobile?24:34,fontWeight:900,color:tc,margin:"0 0 10px",letterSpacing:"-0.02em" }}>Owner Panel + Customer Portal</h2>
            <p style={{ fontSize:isMobile?13:15,color:mc,margin:0 }}>Complete control for the owner. Shops get their own secure portal.</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:isMobile?10:16 }}>
            {[
              { title:"Owner Panel",     sub:"Full control of your store",    color:"#e85d24", items:["Sales dashboard with live stats","Create invoices + auto PDF","Inventory with camera capture","Custom pricing per shop","Real-time order notifications","Analytics & reports"] },
              { title:"Customer Portal", sub:"Each shop gets their own login", color:"#a78bfa", items:["Browse product catalog","See exclusive custom prices","Add to cart, place orders","Track order status live","Download invoice PDFs","WhatsApp share invoices"] },
            ].map(({ title,sub,color,items })=>(
              <div key={title} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:16,overflow:"hidden",boxShadow:dk?"none":"0 2px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ padding:isMobile?"14px 16px":"18px 20px",borderBottom:`0.5px solid ${bdr}`,background:dk?`${color}08`:`${color}06` }}>
                  <p style={{ fontSize:isMobile?15:17,fontWeight:800,color,margin:"0 0 3px" }}>{title}</p>
                  <p style={{ fontSize:11,color:mc,margin:0 }}>{sub}</p>
                </div>
                <div style={{ padding:isMobile?"14px 16px":"18px 20px" }}>
                  {items.map(item=>(
                    <div key={item} style={{ display:"flex",alignItems:"flex-start",gap:10,marginBottom:10 }}>
                      <div style={{ width:18,height:18,background:`${color}15`,border:`0.5px solid ${color}30`,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1 }}>
                        <Check style={{ width:10,height:10,color }}/>
                      </div>
                      <span style={{ fontSize:isMobile?12:13,color:mc,lineHeight:1.4 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 40px",background:bg2 }}>
        <div style={{ maxWidth:900,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:40 }}>
            <p style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8 }}>HOW IT WORKS</p>
            <h2 style={{ fontSize:isMobile?24:34,fontWeight:900,color:tc,margin:0,letterSpacing:"-0.02em" }}>Up and running in minutes</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)",gap:isMobile?10:14 }}>
            {[
              { n:"1",icon:"📦",title:"Add Products",    desc:"Enter U&i products with SKU, price, stock. Capture photos with camera." },
              { n:"2",icon:"🏪",title:"Add Shops",       desc:"Add buyer shops. Set custom prices. Give them portal login."           },
              { n:"3",icon:"🧾",title:"Create Invoice",  desc:"Select shop, add products. PDF downloads instantly."                   },
              { n:"4",icon:"📊",title:"Track Everything",desc:"Stock updates auto. Track dues. WhatsApp invoice."                    },
            ].map(({ n,icon,title,desc })=>(
              <div key={n} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:14,padding:isMobile?"14px":"20px",textAlign:"center",boxShadow:dk?"none":"0 2px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ width:36,height:36,background:"#e85d24",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:800,color:"white",margin:"0 auto 10px" }}>{n}</div>
                <div style={{ fontSize:24,marginBottom:8 }}>{icon}</div>
                <p style={{ fontSize:isMobile?12:13,fontWeight:700,color:tc,margin:"0 0 6px" }}>{title}</p>
                <p style={{ fontSize:isMobile?10:11,color:mc,margin:0,lineHeight:1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding:isMobile?"48px 20px":"80px 40px",background:bg }}>
        <div style={{ maxWidth:900,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:isMobile?28:40 }}>
            <p style={{ fontSize:11,fontWeight:700,color:"#e85d24",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8 }}>TESTIMONIALS</p>
            <h2 style={{ fontSize:isMobile?24:34,fontWeight:900,color:tc,margin:0 }}>Loved by distributors</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(3,1fr)",gap:isMobile?10:16 }}>
            {[
              { name:"Ramesh Kumar", shop:"Kumar Electronics, Pune",    text:"Invoice PDF looks so professional. My customers are impressed. Save 2 hours daily." },
              { name:"Suresh Patil",  shop:"Patil Mobile Store, Nashik", text:"Customer portal is amazing. Shops order themselves now. I just confirm and bill."   },
              { name:"Vijay Sharma", shop:"Sharma Electronics, Nagpur",  text:"Stock tracking is perfect. Low stock alerts save me from running out of products."  },
            ].map(({ name,shop,text })=>(
              <div key={name} style={{ background:card,border:`0.5px solid ${bdr}`,borderRadius:14,padding:isMobile?"16px":"20px",boxShadow:dk?"none":"0 2px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ display:"flex",gap:3,marginBottom:10 }}>
                  {[1,2,3,4,5].map(i=><Star key={i} style={{ width:14,height:14,fill:"#fbbf24",color:"#fbbf24" }}/>)}
                </div>
                <p style={{ fontSize:isMobile?12:13,color:mc,margin:"0 0 14px",lineHeight:1.6 }}>"{text}"</p>
                <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0 }}>{name}</p>
                <p style={{ fontSize:10,color:sc,margin:"2px 0 0" }}>{shop}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:isMobile?"48px 20px":"80px 40px",background:bg2 }}>
        <div style={{ maxWidth:600,margin:"0 auto",background:dk?"rgba(232,93,36,0.08)":"rgba(232,93,36,0.06)",border:"0.5px solid rgba(232,93,36,0.2)",borderRadius:20,padding:isMobile?"32px 20px":"48px 40px",textAlign:"center" }}>
          <h2 style={{ fontSize:isMobile?26:38,fontWeight:900,color:tc,margin:"0 0 12px",letterSpacing:"-0.02em" }}>
            Start managing your store<br/>
            <span style={{ color:"#e85d24" }}>the smart way today</span>
          </h2>
          <p style={{ fontSize:isMobile?13:15,color:mc,margin:"0 0 28px" }}>Join U&i distributors across Maharashtra saving hours every week</p>
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexDirection:isMobile?"column":"row" }}>
            <button onClick={()=>navigate("/login")} style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"15px 32px",background:"#e85d24",color:"white",border:"none",borderRadius:12,fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 8px 32px rgba(232,93,36,0.3)" }}>
              <ArrowRight style={{ width:18,height:18 }}/> Get Started Free
            </button>
            <a href="tel:9359540810" style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"13px 28px",background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)",color:tc,border:`0.5px solid ${bdr}`,borderRadius:12,fontSize:14,fontWeight:600 }}>
              <Phone style={{ width:16,height:16 }}/> Call: 9359540810
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding:isMobile?"24px 20px":"32px 40px",borderTop:`0.5px solid ${bdr}`,background:bg }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?16:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <AppLogoIcon size={28}/>
            <div>
              <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0 }}>Mahalaxmi Mobile Accessories</p>
              <p style={{ fontSize:10,color:sc,margin:"2px 0 0" }}>U&i Authorised Distributor · Warud, Maharashtra</p>
            </div>
          </div>
          <div style={{ display:"flex",gap:20,flexWrap:"wrap" }}>
            {[["Privacy Policy","/privacy"],["Terms of Service","/terms"],["9359540810","tel:9359540810"]].map(([label,href])=>(
              <a key={label} href={href} style={{ fontSize:12,color:sc }}>{label}</a>
            ))}
          </div>
          <p style={{ fontSize:11,color:sc,margin:0 }}>© 2026 Mahalaxmi Mobile Accessories</p>
        </div>
      </footer>
    </div>
  );
}