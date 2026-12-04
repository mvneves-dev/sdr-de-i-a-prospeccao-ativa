import type { Empresa, NovaEmpresa } from "./tipos";
import { limparTelefone, semAcento } from "./util";

export function lerCSV(texto: string): Record<string, string>[] {
  const t = texto.replace(/^\uFEFF/, "");
  const primeira = t.split(/\r?\n/)[0] ?? "";
  const sep = [";", "\t", ","]
    .map((s) => [s, primeira.split(s).length] as const)
    .sort((a, b) => b[1] - a[1])[0][0];
  const linhas: string[][] = [];
  let lin: string[] = [];
  let cel = "";
  let asp = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (asp) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          cel += '"';
          i++;
        } else asp = false;
      } else cel += c;
    } else if (c === '"') asp = true;
    else if (c === sep) {
      lin.push(cel);
      cel = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      lin.push(cel);
      cel = "";
      if (lin.some((x) => x.trim())) linhas.push(lin);
      lin = [];
    } else cel += c;
  }
  lin.push(cel);
  if (lin.some((x) => x.trim())) linhas.push(lin);
  if (linhas.length < 2) return [];
  const cab = linhas[0].map((h) => semAcento(h).replace(/[^a-z0-9]/g, ""));
  return linhas.slice(1).map((l) => Object.fromEntries(cab.map((h, i) => [h, (l[i] ?? "").trim()])));
}

const pegar = (r: Record<string, string>, nomes: string[]) => {
  for (const n of nomes) if (r[n]) return r[n];
  return "";
};

const numero = (s: string) => {
  const n = parseFloat(s.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
};

export type Analise = { lidas: number; validas: NovaEmpresa[]; descartes: { motivo: string; qtd: number }[] };

export function analisar(texto: string, existentes: Empresa[]): Analise {
  const linhas = lerCSV(texto);
  const vistos = new Set(existentes.map((e) => e.telefone).filter(Boolean));
  const validas: NovaEmpresa[] = [];
  const cont: Record<string, number> = {};
  const descartar = (m: string) => (cont[m] = (cont[m] ?? 0) + 1);
  for (const r of linhas) {
    const nome = pegar(r, ["title", "nome", "name", "empresa"]);
    if (!nome) {
      descartar("sem nome");
      continue;
    }
    const tel = limparTelefone(pegar(r, ["phone", "telefone", "whatsapp", "phoneunformatted", "celular"]));
    if (!tel.tel) {
      descartar(tel.motivo ?? "telefone inválido");
      continue;
    }
    if (vistos.has(tel.tel)) {
      descartar("telefone repetido (já na lista)");
      continue;
    }
    vistos.add(tel.tel);
    validas.push({
      nome,
      categoria: pegar(r, ["categoryname", "categoria", "category"]) || undefined,
      cidade: pegar(r, ["city", "cidade"]) || undefined,
      bairro: pegar(r, ["neighborhood", "bairro"]) || undefined,
      telefone: tel.tel,
      site: pegar(r, ["website", "site"]) || undefined,
      instagram: pegar(r, ["instagram"]) || undefined,
      nota_google: numero(pegar(r, ["totalscore", "notagoogle", "nota"])),
      avaliacoes_google: numero(pegar(r, ["reviewscount", "avaliacoes"])),
      origem: "planilha",
      saiu: false,
    });
  }
  return {
    lidas: linhas.length,
    validas,
    descartes: Object.entries(cont).map(([motivo, qtd]) => ({ motivo, qtd })),
  };
}
