import type { Ajustes, Empresa, Oferta } from "./tipos";
import { semAcento } from "./util";

const fim = (s: string) => s.trim().replace(/[.!?;,\s]+$/, "");

export function escolherOferta(e: Empresa, ofertas: Oferta[]): Oferta | undefined {
  if (ofertas.length === 0) return undefined;
  const cat = semAcento(e.categoria ?? "");
  let melhor: Oferta | undefined;
  let pontos = 0;
  for (const o of ofertas) {
    const termos = semAcento(o.para_quem).split(/[,;\/\n]+/).map((t) => t.trim()).filter((t) => t.length > 2);
    const p = termos.filter((t) => cat.includes(t) || (cat.length > 2 && t.includes(cat))).length;
    if (p > pontos) {
      pontos = p;
      melhor = o;
    }
  }
  return melhor;
}

export function gerarMensagem(e: Empresa, o: Oferta, a: Ajustes): string {
  const formal = a.tom === "formal";
  const oi = formal ? "Olá, tudo bem?" : "Oi, tudo bem?";
  const bom = (e.nota_google ?? 0) >= 4.5 && (e.avaliacoes_google ?? 0) >= 20;
  const gancho = bom
    ? `Vi que a ${e.nome} tem nota ${String(e.nota_google).replace(".", ",")} no Google, com ${e.avaliacoes_google} avaliações. Parabéns pelo trabalho!`
    : `Encontrei a ${e.nome}${e.bairro ? ` no ${e.bairro}` : ""} e quis falar direto com o responsável.`;
  const ramo = e.categoria ? `negócios de ${e.categoria.toLowerCase()}` : "negócios como o seu";
  const corpo = `Em ${ramo} é comum este problema: ${fim(o.dor)}. Eu trabalho com ${o.nome}: ${fim(o.resultado)}.`;
  const cta =
    a.tom === "direto"
      ? "Quer que eu te mostre como ficaria no seu caso?"
      : formal
        ? "Teria interesse em conhecer? Fico à disposição."
        : "Posso te mostrar rapidinho como funciona? Sem compromisso.";
  const saida = "Se preferir não receber mensagens minhas, é só me avisar que não escrevo mais.";
  return [oi, gancho, corpo, cta, `${a.assinatura}\n${saida}`].join("\n\n");
}

export function gerarFollowUp(e: Empresa, o: Oferta | undefined, a: Ajustes): string {
  const oi = a.tom === "formal" ? "Olá!" : "Oi!";
  const sobre = o ? ` sobre ${o.nome}` : "";
  return `${oi} Passando só para saber se você viu minha mensagem${sobre} para a ${e.nome}. Se não fizer sentido agora, sem problema, é só me dizer.\n\n${a.assinatura}`;
}
