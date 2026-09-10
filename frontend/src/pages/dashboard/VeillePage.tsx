import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import DashboardHeader from "../../components/layout/DashboardHeader";

const items = [
  { id: 1, title: "Campagne de désinformation coordonnée détectée", source: "Facebook", category: "Politique", risk: "Critique", confidence: 96, time: "12 min" },
  { id: 2, title: "Deepfake audio suspect repéré", source: "X / Twitter", category: "Média", risk: "Élevé", confidence: 91, time: "34 min" },
  { id: 3, title: "Fausse alerte de fermeture des axes routiers", source: "WhatsApp", category: "Sécurité", risk: "Moyen", confidence: 88, time: "1 h" },
  { id: 4, title: "Rumeur sur une nouvelle mesure économique", source: "Telegram", category: "Économie", risk: "Moyen", confidence: 83, time: "2 h" },
  { id: 5, title: "Publication virale sur les inscriptions scolaires", source: "News RSS", category: "Éducation", risk: "Faible", confidence: 79, time: "3 h" },
];

export default function VeillePage() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState("Tous");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const filtered = useMemo(() => items.filter((item) => (filter === "Tous" || item.risk === filter) && item.title.toLowerCase().includes(query.toLowerCase())), [filter, query]);

  return <AppShell><DashboardHeader title="Veille intelligente" /><div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
    <div><h2 className="text-2xl font-bold text-gray-900">Veille intelligente</h2><p className="text-sm text-gray-500 mt-1">Surveillez les signaux, tendances et contenus à risque en temps réel.</p></div>
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col lg:flex-row gap-3">
      <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Rechercher dans la veille..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-secondary" />
      <select value={filter} onChange={(e)=>setFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"><option>Tous</option><option>Critique</option><option>Élevé</option><option>Moyen</option><option>Faible</option></select>
      <button onClick={()=>setQuery("")} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">Réinitialiser</button>
    </div>
    <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"><div className="px-5 py-4 border-b border-gray-100 flex justify-between"><h3 className="font-bold">Signaux détectés</h3><span className="text-sm text-gray-500">{filtered.length} résultat(s)</span></div><div className="divide-y divide-gray-100">{filtered.map((item)=><article key={item.id} className="p-5 hover:bg-gray-50"><div className="flex flex-col md:flex-row md:items-center gap-4"><div className="flex-1"><div className="flex flex-wrap gap-2 items-center"><h3 className="font-bold text-gray-900">{item.title}</h3><span className="text-[11px] px-2 py-1 rounded bg-red-50 text-brand-red font-semibold">{item.risk}</span></div><p className="text-sm text-gray-500 mt-2">{item.source} · {item.category} · Il y a {item.time}</p></div><div className="w-full md:w-32"><p className="text-xs text-gray-500">Confiance IA</p><div className="h-2 bg-gray-100 rounded-full mt-2 overflow-hidden"><div className="h-full bg-brand-red rounded-full" style={{width:`${item.confidence}%`}}/></div><p className="text-xs font-semibold mt-1">{item.confidence}%</p></div><button className="text-brand-red font-semibold text-sm">Analyser →</button></div></article>)}</div></section>
  </div></AppShell>;
}
