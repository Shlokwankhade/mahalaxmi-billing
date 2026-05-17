import { useEffect, useRef, useState } from "react";
import { X, Camera, Zap } from "lucide-react";
export default function BarcodeScanner({ onDetected, onClose }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const [lastScan, setLastScan] = useState(null);
  const intervalRef = useRef(null);
  useEffect(() => { startCamera(); return () => { stopCamera(); clearInterval(intervalRef.current); }; }, []);
  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:"environment",width:{ideal:1280},height:{ideal:720} } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
      startScanning();
    } catch { setError("Camera not available. Please allow camera access in browser settings."); }
  };
  const startScanning = () => {
    if (!("BarcodeDetector" in window)) { setError("Barcode scanner requires Chrome 83+ or Edge. Please update your browser."); return; }
    const detector = new window.BarcodeDetector({ formats:["ean_13","ean_8","code_128","code_39","qr_code","upc_a","upc_e"] });
    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const barcodes = await detector.detect(videoRef.current);
        if (barcodes.length > 0) {
          const code = barcodes[0].rawValue;
          setLastScan(code);
          onDetected(code);
          if (videoRef.current) { videoRef.current.style.filter="brightness(2)"; setTimeout(()=>{ if(videoRef.current) videoRef.current.style.filter="none"; },200); }
        }
      } catch {}
    }, 400);
  };
  const stopCamera = () => { if(stream) stream.getTracks().forEach(t=>t.stop()); clearInterval(intervalRef.current); };
  const handleClose = () => { stopCamera(); onClose(); };
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.95)",zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Inter,system-ui,sans-serif" }}>
      <div style={{ width:"100%",maxWidth:440,padding:20 }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:36,height:36,background:"rgba(232,93,36,0.15)",border:"0.5px solid rgba(232,93,36,0.3)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center" }}>
              <Camera style={{ width:18,height:18,color:"#e85d24" }} />
            </div>
            <div>
              <p style={{ fontSize:15,fontWeight:800,color:"white",margin:0 }}>Barcode Scanner</p>
              <p style={{ fontSize:11,color:"rgba(255,255,255,0.4)",margin:"2px 0 0" }}>Point camera at product barcode</p>
            </div>
          </div>
          <button onClick={handleClose} style={{ width:34,height:34,border:"none",background:"rgba(255,255,255,0.08)",borderRadius:9,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"rgba(255,255,255,0.6)" }}>
            <X style={{ width:16,height:16 }} />
          </button>
        </div>
        {error ? (
          <div style={{ background:"rgba(248,113,113,0.1)",border:"0.5px solid rgba(248,113,113,0.3)",borderRadius:14,padding:24,textAlign:"center" }}>
            <p style={{ fontSize:13,color:"#f87171",margin:"0 0 12px",lineHeight:1.6 }}>{error}</p>
            <button onClick={handleClose} style={{ padding:"8px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ borderRadius:16,overflow:"hidden",position:"relative",background:"#000" }}>
              <video ref={videoRef} autoPlay playsInline style={{ width:"100%",height:280,objectFit:"cover",display:"block",transition:"filter 0.1s" }} />
              <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none" }}>
                <div style={{ width:220,height:120,position:"relative" }}>
                  {[[{top:0,left:0},{borderTop:true,borderLeft:true}],[{top:0,right:0},{borderTop:true,borderRight:true}],[{bottom:0,left:0},{borderBottom:true,borderLeft:true}],[{bottom:0,right:0},{borderBottom:true,borderRight:true}]].map(([pos,,],i)=>(
                    <div key={i} style={{ position:"absolute",width:24,height:24,...pos,
                      borderTop:(i<2)?"2px solid #e85d24":"none",borderBottom:(i>=2)?"2px solid #e85d24":"none",
                      borderLeft:(i%2===0)?"2px solid #e85d24":"none",borderRight:(i%2===1)?"2px solid #e85d24":"none" }} />
                  ))}
                  <div style={{ position:"absolute",top:0,left:0,right:0,height:2,background:"linear-gradient(90deg,transparent,#e85d24,transparent)",animation:"scanline 2s linear infinite" }} />
                </div>
              </div>
              <div style={{ position:"absolute",top:12,right:12,display:"flex",alignItems:"center",gap:5,background:"rgba(0,0,0,0.6)",padding:"4px 8px",borderRadius:20 }}>
                <div style={{ width:6,height:6,background:"#22c55e",borderRadius:"50%",animation:"pulse 1s infinite" }} />
                <span style={{ fontSize:10,color:"white",fontWeight:600 }}>Scanning</span>
              </div>
            </div>
            {lastScan && (
              <div style={{ marginTop:12,background:"rgba(34,197,94,0.1)",border:"0.5px solid rgba(34,197,94,0.3)",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:8 }}>
                <Zap style={{ width:16,height:16,color:"#22c55e",flexShrink:0 }} />
                <div>
                  <p style={{ fontSize:11,color:"rgba(255,255,255,0.5)",margin:0 }}>Detected</p>
                  <p style={{ fontSize:13,fontWeight:700,color:"white",margin:"2px 0 0",fontFamily:"monospace" }}>{lastScan}</p>
                </div>
              </div>
            )}
            <p style={{ fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",margin:"12px 0 0" }}>Detection is automatic — hold barcode steady</p>
          </>
        )}
      </div>
      <style>{`@keyframes scanline{0%{top:0}100%{top:100%}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );
}