import type {Estado,Prioridad} from '@/types/ticket';
const styles:Record<Estado,string>={abierto:'bg-orange-50 text-orange-700','en curso':'bg-blue-50 text-blue-700',resuelto:'bg-emerald-50 text-emerald-700'};
export function StateBadge({value}:{value:Estado}){return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize whitespace-nowrap ${styles[value]||'bg-slate-100'}`}>{value}</span>}
export function Priority({value}:{value:Prioridad}){const colors={alta:'text-red-700',media:'text-amber-700',baja:'text-emerald-700'};return <span className={`capitalize text-sm font-medium ${colors[value]}`}>{value}</span>}
