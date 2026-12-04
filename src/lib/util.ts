import { format, parseISO, addDays } from "date-fns";

export const hojeISO = () => format(new Date(), "yyyy-MM-dd");
export const agoraLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");
export const maisDias = (n: number) => format(addDays(new Date(), n), "yyyy-MM-dd");

export function brData(iso?: string) {
  if (!iso) return "";
  try {
    return format(parseISO(iso), "dd/MM/yyyy");
  } catch {
    return "";
  }
}

export function semAcento(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function limparTelefone(raw?: string): { tel?: string; motivo?: string } {
  let d = (raw ?? "").split(/[;\/|]/)[0].replace(/\D/g, "");
  if (!d) return { motivo: "sem telefone" };
  d = d.replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  else if (!(d.startsWith("55") && (d.length === 12 || d.length === 13))) {
    return { motivo: "telefone inválido" };
  }
  const ddd = d.slice(2, 4);
  const num = d.slice(4);
  if (num.length === 9 && num[0] === "9") return { tel: d };
  if (num.length === 8 && /^[2-5]/.test(num)) return { motivo: "telefone fixo (sem WhatsApp)" };
  if (num.length === 8) return { tel: "55" + ddd + "9" + num };
  return { motivo: "telefone inválido" };
}

export function mostrarTelefone(tel?: string) {
  if (!tel) return "";
  const l = tel.slice(2);
  return `(${l.slice(0, 2)}) ${l.slice(2, l.length - 4)}-${l.slice(-4)}`;
}

export function linkWhats(tel: string, msg: string) {
  return `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;
}
