import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import DashboardHeader from "../../components/layout/DashboardHeader";

const modes = ['Vérification de fait','Analyse d’image','Analyse de source','Détection de manipulation'];

export default function InvestigationsPage() {
  const [mode, setMode] = useState(modes[0]);
  const [content, setContent] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function analyze(event: React.FormEvent) {
    event.preventDefault(); if (!content.trim()) return; setLoading(true); setResult(null);
    window.setTimeout(()=>{ setLoading(false); setResult(`Analyse terminée en mode « ${mode} ». Le moteur IA recommande une vérification humaine avant publication.`); }, 700);
  }

  return <AppShell><DashboardHeader title="Investigations IA" /><div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
    <div><h2 className="text-2xl font-bold text-gray-900">Atelier d'Investigations IA & Fact-Checking</h2><p className="text-sm text-gray-500 mt-1">Transformez un signal en analyse structurée, traçable et vérifiable.</p></div>
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">{modes.map((m,i)=><button key={m} onClick={()=>setMode(m)} className={`p-4 rounded-xl border text-left transition-colors ${mode===m?'border-brand-red bg-brand-lightred':'border-gray-200 bg-white hover:bg-gray-50'}`}><span className="text-xs text-gray-400">0{i+1}</span><p className="font-bold mt-2">{m}</p><p className="text-xs text-gray-500 mt-1">Pipeline spécialisé</p></button>)}</div>
    <form onSubmit={analyze} className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4"><div className="flex items-center justify-between"><h3 className="font-bold text-lg">Nouvelle investigation</h3><span className="text-xs font-semibold text-brand-red bg-brand-lightred px-2 py-1 rounded">{mode}</span></div><textarea value={content} onChange={(e)=>setContent(e.target.value)} rows={8} placeholder="Collez ici le contenu, l’URL ou les éléments à analyser..." className="w-full border border-gray-200 rounded-lg p-4 text-sm resize-y outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/10"/><div className="flex justify-end"><button disabled={loading || !content.trim()} className="bg-brand-red disabled:opacity-50 text-white px-5 py-2.5 rounded-lg font-semibold text-sm">{loading?'Analyse en cours…':'Lancer l’analyse IA'}</button></div>{result && <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">{result}</div>}</form>
  </div></AppShell>;
}
