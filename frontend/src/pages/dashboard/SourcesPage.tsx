import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import DashboardHeader from "../../components/layout/DashboardHeader";

const initialSources = ['Twitter / X','Facebook','Telegram','News RSS','Radio Nationale du Tchad','WhatsApp Business'];
export default function SourcesPage() {
  const navigate = useNavigate(); const [sources,setSources]=useState(initialSources.map((name,i)=>({name,active:i!==2,keywords:i+3})));
  function toggle(name:string){setSources(s=>s.map(x=>x.name===name?{...x,active:!x.active}:x));}
  return <AppShell><DashboardHeader title="Sources surveillées" /><div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"><div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">Sources surveillées</h2><p className="text-sm text-gray-500 mt-1">Centralisez les canaux suivis par SaoCheck.AI.</p></div><button onClick={()=>navigate('/sources/nouvelle')} className="bg-brand-red text-white px-4 py-2.5 rounded-lg text-sm font-semibold">＋ Lier une source</button></div><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{sources.map(s=><article key={s.name} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"><div className="flex justify-between gap-3"><div><h3 className="font-bold">{s.name}</h3><p className="text-xs text-gray-500 mt-1">{s.keywords} mots-clés surveillés</p></div><span className={`text-xs font-semibold px-2 py-1 rounded-full ${s.active?'bg-green-50 text-green-700':'bg-gray-100 text-gray-500'}`}>{s.active?'Active':'Inactive'}</span></div><div className="flex gap-2 mt-6"><button onClick={()=>toggle(s.name)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm font-semibold">{s.active?'Déconnecter':'Activer'}</button><button onClick={()=>navigate('/sources/nouvelle')} className="px-3 border border-gray-200 rounded-lg text-sm">Modifier</button></div></article>)}</div></div></AppShell>;
}
