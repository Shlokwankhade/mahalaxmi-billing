import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError:false, error:null }; }

  static getDerivedStateFromError(error) { return { hasError:true, error }; }

  componentDidCatch(error, info) { console.error("App error:", error, info); }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={{ minHeight:"100vh",background:"#060609",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Inter,system-ui,sans-serif",padding:24 }}>
        <div style={{ background:"#111120",border:"0.5px solid rgba(248,113,113,0.3)",borderRadius:16,padding:40,maxWidth:480,width:"100%",textAlign:"center" }}>
          <div style={{ fontSize:48,marginBottom:16 }}>⚠️</div>
          <h2 style={{ fontSize:20,fontWeight:800,color:"white",marginBottom:8 }}>Something went wrong</h2>
          <p style={{ fontSize:13,color:"rgba(255,255,255,0.45)",marginBottom:24,lineHeight:1.6 }}>The app encountered an error. Please refresh the page or go back to dashboard.</p>
          <div style={{ display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap" }}>
            <button onClick={()=>window.location.reload()} style={{ padding:"10px 20px",background:"#e85d24",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Refresh Page</button>
            <button onClick={()=>{this.setState({hasError:false});window.location.href="/dashboard";}} style={{ padding:"10px 20px",background:"rgba(255,255,255,0.06)",color:"white",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>Go to Dashboard</button>
          </div>
          {process.env.NODE_ENV==="development" && (
            <details style={{ marginTop:20,textAlign:"left" }}>
              <summary style={{ fontSize:11,color:"rgba(255,255,255,0.3)",cursor:"pointer" }}>Error details (dev only)</summary>
              <pre style={{ fontSize:10,color:"#f87171",marginTop:8,overflow:"auto",maxHeight:200,background:"rgba(248,113,113,0.05)",padding:10,borderRadius:6 }}>{this.state.error?.toString()}</pre>
            </details>
          )}
        </div>
      </div>
    );
  }
}