import type { ReactNode } from "react";
import { Loader2, AlertTriangle, Info } from "lucide-react";

export const campo =
  "w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";
export const btn =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrim = `${btn} bg-emerald-700 text-white hover:bg-emerald-800`;
export const btnSec = `${btn} border border-stone-300 bg-white text-stone-800 hover:bg-stone-100`;

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-stone-700">{rotulo}</span>
      {children}
    </label>
  );
}

export function Carregando() {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-stone-500">
      <Loader2 className="h-5 w-5 animate-spin" /> Carregando...
    </div>
  );
}

export function Erro({ msg, onTentar }: { msg: string; onTentar?: () => void }) {
  return (
    <div className="m-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <div className="flex gap-2">
        <AlertTriangle className="h-5 w-5 shrink-0" /> {msg}
      </div>
      {onTentar && (
        <button className={btnSec} onClick={onTentar}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
      <p className="font-semibold text-stone-800">{titulo}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">{texto}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export function Aviso({ children, alerta }: { children: ReactNode; alerta?: boolean }) {
  return (
    <div
      className={`flex gap-2 rounded-xl border p-3 text-sm ${
        alerta ? "border-amber-300 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
