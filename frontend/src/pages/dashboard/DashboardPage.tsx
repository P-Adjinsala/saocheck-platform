import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import DashboardHeader from "../../components/layout/DashboardHeader";

const alerts = [
  { level: "Critique", title: "Campagne de désinformation coordonnée détectée", source: "Facebook / Telegram", time: "Il y a 12 min" },
  { level: "Élevé", title: "Deepfake audio suspect repéré", source: "X / Twitter", time: "Il y a 34 min" },
  { level: "Moyen", title: "Fausse alerte de fermeture des axes routiers à N'Djamena", source: "WhatsApp", time: "Il y a 1 h" },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");

  return (
    <AppShell>
      <DashboardHeader title="Tableau de bord global" />
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div><p className="text-sm text-gray-500">Vue d'ensemble de la plateforme</p><h2 className="text-2xl font-bold text-gray-900">Tableau de bord global</h2></div>
          <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-100 px-3 py-1.5 rounded-full">● Système opérationnel</span>
        </div>

        {notice && <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 text-sm">{notice}</div>}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[['CONTENUS ANALYSÉS','1 284','↗ 18%','brand-red'],['CONTENUS SUSPECTS','173','↗ 7%','orange-600'],['ALERTES ACTIVES','24','↗ 12%','red-600'],['CONFIANCE IA MOY.','92,4%','↗ 2,1%','green-600']].map(([label,value,trend,tone]) => (
            <div key={label} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"><p className="text-xs font-bold tracking-wider text-gray-500">{label}</p><div className="flex items-end justify-between mt-3"><strong className="text-3xl font-bold text-gray-900">{value}</strong><span className={`text-xs font-semibold ${tone === 'brand-red' ? 'text-brand-red' : tone === 'orange-600' ? 'text-orange-600' : tone === 'red-600' ? 'text-red-600' : 'text-green-600'}`}>{trend}</span></div></div>
          ))}
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="xl:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between"><h2 className="font-bold text-lg">Dernières alertes</h2><button onClick={() => navigate('/veille')} className="text-sm text-brand-red font-semibold">Voir la veille →</button></div>
            <div className="divide-y divide-gray-100">{alerts.map((alert) => <button key={alert.title} onClick={() => setNotice(`Alerte sélectionnée : ${alert.title}`)} className="w-full text-left p-5 hover:bg-gray-50 transition-colors"><div className="flex gap-4"><span className="w-2 h-2 rounded-full bg-brand-red mt-2 shrink-0"/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-gray-900">{alert.title}</h3><span className="text-[11px] font-semibold bg-red-50 text-brand-red px-2 py-1 rounded">{alert.level}</span></div><p className="text-sm text-gray-500 mt-1">{alert.source} · {alert.time}</p></div></div></button>)}</div>
          </section>

          <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-5"><div className="flex justify-between items-center mb-5"><h2 className="font-bold text-lg">Rapports récents</h2><button onClick={() => navigate('/investigations')} className="text-gray-400 hover:text-gray-700">•••</button></div><div className="space-y-4">{['REP-042 · Incident frontalier','REP-041 · Rumeur économique','REP-040 · Communiqué Éducation','REP-039 · Décret officiel'].map((r,i)=><div key={r} className="flex items-center gap-3"><span className="w-9 h-9 rounded-lg bg-brand-lightred text-brand-red flex items-center justify-center text-xs font-bold">R{i+39}</span><div className="min-w-0"><p className="font-semibold text-sm truncate">{r}</p><p className="text-xs text-gray-500">Mis à jour aujourd'hui</p></div></div>)}</div></section>
        </div>

        <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-5"><div className="flex items-center justify-between mb-5"><h2 className="font-bold text-lg">Sources actives</h2><button onClick={() => navigate('/sources')} className="text-sm text-brand-red font-semibold">Gérer les sources →</button></div><div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">{['X / Twitter','Facebook','Telegram','News RSS','Radio Nationale','WhatsApp'].map((name)=><div key={name} className="border border-gray-200 rounded-lg p-4"><div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500"/><span className="font-semibold text-sm">{name}</span></div><p className="text-xs text-gray-500 mt-2">Surveillance active</p></div>)}</div></section>
      </div>
    </AppShell>
  );
}
