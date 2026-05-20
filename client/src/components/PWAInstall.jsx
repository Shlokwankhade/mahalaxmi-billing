import { useState, useEffect } from "react";
import { X, Share, Plus, Download } from "lucide-react";
import useThemeStore from "../store/themeStore";

export default function PWAInstall() {
  const [show, setShow] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const android = /Android/.test(ua);

    setIsIOS(ios);
    setIsAndroid(android);

    // iOS - show after 3 seconds
    if (ios) {
      const shown = localStorage.getItem("pwa_banner_shown");
      if (!shown) {
        setTimeout(() => setShow(true), 3000);
      }
    }

    // Android/Chrome - wait for beforeinstallprompt
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      const shown = localStorage.getItem("pwa_banner_shown");
      if (!shown) {
        setTimeout(() => setShow(true), 3000);
      }
    });

    window.addEventListener("appinstalled", () => {
      setInstalled(true);
      setShow(false);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShow(false);
        setInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const handleClose = () => {
    setShow(false);
    localStorage.setItem("pwa_banner_shown", "1");
  };

  if (!show || installed) return null;

  const bg   = dk ? "#1a1a2e" : "#ffffff";
  const tc   = dk ? "#ffffff" : "#0a0a1a";
  const mc   = dk ? "rgba(255,255,255,0.6)" : "#44446a";
  const bdr  = dk ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";

  // iOS Banner
  if (isIOS) {
    return (
      <div style={{ position:"fixed",bottom:0,left:0,right:0,zIndex:9999,padding:"0 12px 12px",animation:"slideUp 0.4s ease" }}>
        <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}`}</style>
        <div style={{ background:bg,border:`0.5px solid ${bdr}`,borderRadius:20,padding:"16px 16px 20px",boxShadow:"0 -8px 40px rgba(0,0,0,0.2)",position:"relative" }}>
          {/* Arrow pointing down to Safari share button */}
          <div style={{ position:"absolute",bottom:-8,left:"50%",transform:"translateX(-50%)",width:0,height:0,borderLeft:"8px solid transparent",borderRight:"8px solid transparent",borderTop:`8px solid ${bdr}` }}/>

          <button onClick={handleClose} style={{ position:"absolute",top:12,right:12,background:"rgba(0,0,0,0.1)",border:"none",borderRadius:"50%",width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:mc }}>
            <X style={{ width:14,height:14 }}/>
          </button>

          <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:14 }}>
            <img src="/icon.svg" style={{ width:48,height:48,borderRadius:12,flexShrink:0 }} alt="App icon" onError={e=>e.target.style.display="none"} />
            <div>
              <p style={{ fontSize:15,fontWeight:800,color:tc,margin:0 }}>Install Mahalaxmi App</p>
              <p style={{ fontSize:12,color:mc,margin:"2px 0 0" }}>Add to your iPhone home screen</p>
            </div>
          </div>

          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            <div style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.03)",borderRadius:12,border:`0.5px solid ${bdr}` }}>
              <div style={{ width:32,height:32,background:"rgba(0,122,255,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Share style={{ width:16,height:16,color:"#007AFF" }}/>
              </div>
              <div>
                <p style={{ fontSize:13,fontWeight:600,color:tc,margin:0 }}>Step 1</p>
                <p style={{ fontSize:12,color:mc,margin:"1px 0 0" }}>Tap the <strong style={{ color:"#007AFF" }}>Share</strong> button at the bottom of Safari</p>
              </div>
            </div>

            <div style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.03)",borderRadius:12,border:`0.5px solid ${bdr}` }}>
              <div style={{ width:32,height:32,background:"rgba(232,93,36,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Plus style={{ width:16,height:16,color:"#e85d24" }}/>
              </div>
              <div>
                <p style={{ fontSize:13,fontWeight:600,color:tc,margin:0 }}>Step 2</p>
                <p style={{ fontSize:12,color:mc,margin:"1px 0 0" }}>Scroll down and tap <strong style={{ color:"#e85d24" }}>"Add to Home Screen"</strong></p>
              </div>
            </div>

            <div style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.03)",borderRadius:12,border:`0.5px solid ${bdr}` }}>
              <div style={{ width:32,height:32,background:"rgba(34,197,94,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Download style={{ width:16,height:16,color:"#22c55e" }}/>
              </div>
              <div>
                <p style={{ fontSize:13,fontWeight:600,color:tc,margin:0 }}>Step 3</p>
                <p style={{ fontSize:12,color:mc,margin:"1px 0 0" }}>Tap <strong style={{ color:"#22c55e" }}>"Add"</strong> — app appears on home screen!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Android Banner
  return (
    <div style={{ position:"fixed",bottom:16,left:12,right:12,zIndex:9999,animation:"slideUp 0.4s ease" }}>
      <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{ background:bg,border:`0.5px solid ${bdr}`,borderRadius:18,padding:"14px 16px",boxShadow:"0 8px 40px rgba(0,0,0,0.2)",display:"flex",alignItems:"center",gap:12 }}>
        <img src="/icon.svg" style={{ width:44,height:44,borderRadius:10,flexShrink:0 }} alt="icon" onError={e=>e.target.style.display="none"} />
        <div style={{ flex:1,minWidth:0 }}>
          <p style={{ fontSize:14,fontWeight:800,color:tc,margin:0 }}>Install Mahalaxmi App</p>
          <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Add to home screen for quick access</p>
        </div>
        <div style={{ display:"flex",gap:8,flexShrink:0 }}>
          <button onClick={handleClose} style={{ padding:"8px 12px",background:"transparent",border:`0.5px solid ${bdr}`,borderRadius:10,fontSize:12,fontWeight:600,color:mc,cursor:"pointer",fontFamily:"inherit" }}>
            Later
          </button>
          <button onClick={handleInstall} style={{ padding:"8px 16px",background:"#e85d24",border:"none",borderRadius:10,fontSize:12,fontWeight:700,color:"white",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(232,93,36,0.35)" }}>
            Install
          </button>
        </div>
      </div>
    </div>
  );
}