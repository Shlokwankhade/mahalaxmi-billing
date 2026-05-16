export function Skeleton({ width="100%", height=16, radius=6, style={} }) {
  return (
    <div style={{ width, height, borderRadius:radius, background:"var(--bg-hover)", position:"relative", overflow:"hidden", ...style }}>
      <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,transparent,var(--bg-panel),transparent)", animation:"skeletonShimmer 1.5s infinite" }} />
      <style>{`@keyframes skeletonShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>
    </div>
  );
}

export function TableSkeleton({ rows=5, cols=6 }) {
  return (
    <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:14, overflow:"hidden" }}>
      <div style={{ background:"var(--bg-panel)", padding:"11px 16px", display:"flex", gap:16 }}>
        {Array(cols).fill(0).map((_,i)=><Skeleton key={i} width={80+i*10} height={10} />)}
      </div>
      {Array(rows).fill(0).map((_,i)=>(
        <div key={i} style={{ padding:"14px 16px", borderBottom:"0.5px solid var(--border)", display:"flex", gap:16, alignItems:"center" }}>
          <Skeleton width={32} height={32} radius={8} style={{ flexShrink:0 }} />
          {Array(cols-1).fill(0).map((_,j)=><Skeleton key={j} width={(80+j*15)+"%"} height={10} />)}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ count=4 }) {
  return (
    <div style={{ display:"grid", gridTemplateColumns:`repeat(${count},1fr)`, gap:10 }}>
      {Array(count).fill(0).map((_,i)=>(
        <div key={i} style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:14, padding:16 }}>
          <Skeleton width={36} height={36} radius={10} style={{ marginBottom:12 }} />
          <Skeleton width="60%" height={10} style={{ marginBottom:8 }} />
          <Skeleton width="80%" height={22} />
        </div>
      ))}
    </div>
  );
}