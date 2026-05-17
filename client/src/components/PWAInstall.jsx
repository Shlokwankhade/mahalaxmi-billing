import { useState, useEffect } from "react";
import { Download, X, Smartphone } from "lucide-react";
import useThemeStore from "../store/themeStore";

export default function PWAInstall() {
  const [prompt, setPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const mobile = window.innerWidth < 768;

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const handler = (e) => {
      e.preventDefault();
      setPrompt(e);
      setTimeout(() => setShow(true), 4000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setShow(false);
    setPrompt(null);
  };

  if (!show || !prompt) return null;

  return (
    <>
      <style>{`@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
      <div style={{ position:"fixed", bottom:mobile?72:20, left:mobile?12:20, right:mobile?12:"auto", zIndex:9999, animation:"slideUp 0.4s ease" }}>
        <div style={{ background:dk?"#111120":"#ffffff", border:"0.5px solid rgba(232,93,36,0.3)", borderRadius:16, padding:"14px 16px", boxShadow:"0 8px 32px rgba(0,0,0,0.25)", display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:40, height:40, background:"#e85d24", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <Smartphone style={{ width:20, height:20, color:"white" }} />
          </div>
          <div style={{ flex:1 }}>
            <p style={{ fontSize:13, fontWeight:700, color:dk?"white":"#111118", margin:0 }}>Install App</p>
            <p style={{ fontSize:11, color:dk?"rgba(255,255,255,0.4)":"#8888a8", margin:"2px 0 0" }}>Add to home screen</p>
          </div>
          <button onClick={install} style={{ padding:"8px 14px", background:"#e85d24", color:"white", border:"none", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
            Install
          </button>
          <button onClick={()=>setShow(false)} style={{ width:30, height:30, border:"none", background:"transparent", cursor:"pointer", color:dk?"rgba(255,255,255,0.4)":"#8888a8", display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}>
            <X style={{ width:14, height:14 }} />
          </button>
        </div>
      </div>
    </>
  );
}