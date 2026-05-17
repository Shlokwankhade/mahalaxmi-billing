import useLangStore from "../store/langStore";
import useThemeStore from "../store/themeStore";
const LANGS = [{ code:"en",label:"EN" },{ code:"hi",label:"हि" },{ code:"mr",label:"म" }];
export default function LangSwitcher() {
  const { lang, setLang } = useLangStore();
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  return (
    <div style={{ display:"flex",gap:2,background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.05)",borderRadius:8,padding:2,border:`0.5px solid ${dk?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.08)"}` }}>
      {LANGS.map(l=>(
        <button key={l.code} onClick={()=>setLang(l.code)} title={l.code}
          style={{ padding:"4px 8px",borderRadius:6,border:"none",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",background:lang===l.code?"#e85d24":"transparent",color:lang===l.code?"white":dk?"rgba(255,255,255,0.5)":"rgba(0,0,0,0.5)" }}>
          {l.label}
        </button>
      ))}
    </div>
  );
}