import { useState, useEffect } from "react";
import { Download, X, Smartphone } from "lucide-react";
import useThemeStore from "../store/themeStore";

export default function PWAInstall() {
  const [prompt, setPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const [installed, setInstalled] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    const handler = (e) => {
      e.preventDefault();
      setPrompt(e);
      // Show install banner after 3 seconds
      setTimeout(() => setShow(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setShow(false);
    setPrompt(null);
  };

  if (!show || installed || !prompt) return null;

  return (
    <div style={{ position:"fixed", bottom:isMobile()?70:20, left:isMobile()?12:20, right:isMobile()?12:"auto", zIndex:999, animation:"slideUpSheet 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
      <style>{`@keyframes slideUpSheet{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
      <div style={{ background:dk?"#111120":"#ffffff", border:"0.5px solid rgba(232,93,36,0.3)", borderRadius:16, padding:"14px 16px", boxShadow:"0 8px 32px rgba(0,0,0,0.3)", display:"flex", alignItems:"center", gap:12, maxWidth:360, margin:"0 auto" }}>
        <div style={{ width:40, height:40, background:"#e85d24", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <Smartphone style={{ width:20, height:20, color:"white" }} />
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ fontSize:13, fontWeight:700, color:dk?"white":"#111118", margin:0 }}>Install App</p>
          <p style={{ fontSize:11, color:dk?"rgba(255,255,255,0.45)":"#8888a8", margin:"2px 0 0" }}>Add Mahalaxmi to home screen</p>
        </div>
        <div style={{ display:"flex", gap:6, flexShrink:0 }}>
          <button onClick={install}
            style={{ display:"flex", alignItems:"center", gap:5, padding:"8px 14px", background:"#e85d24", color:"white", border:"none", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap" }}>
            <Download style={{ width:13, height:13 }} /> Install
          </button>
          <button onClick={()=>setShow(false)}
            style={{ width:32, height:32, border:"none", background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.05)", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:dk?"rgba(255,255,255,0.4)":"#8888a8" }}>
            <X style={{ width:14, height:14 }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function isMobile() { return window.innerWidth < 768; }