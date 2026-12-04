import { colEmpresas, colContatos, colOfertas, colConfig } from "./colecoes";
import { AJUSTES_PADRAO } from "./tipos";
import type { NovaEmpresa, Status } from "./tipos";
import { escolherOferta, gerarMensagem } from "./mensagem";
import { agoraLocal, maisDias } from "./util";

let semeando: Promise<void> | null = null;

const OFERTAS = [
  {
    nome: "Atendente de I.A no WhatsApp",
    para_quem: "loja, restaurante, pet shop, academia, imobiliária",
    dor: "clientes perguntam preço e horário o dia todo e ficam sem resposta fora do expediente",
    resultado: "responde as dúvidas na hora e deixa para você só as conversas que importam",
  },
  {
    nome: "Agenda com lembrete automático",
    para_quem: "clínica, salão, barbearia, estética, dentista, consultório",
    dor: "a agenda vive com faltas e horários vazios porque o cliente esquece de confirmar",
    resultado: "organiza a agenda e lembra cada cliente do horário, para diminuir as faltas",
  },
  {
    nome: "Follow-up de orçamentos",
    para_quem: "oficina, mecânica, marcenaria, móveis, reforma, construção",
    dor: "o orçamento é enviado e depois ninguém lembra de voltar a falar com o cliente",
    resultado: "avisa na hora certa de chamar cada cliente de novo, sem esquecer ninguém",
  },
];

const e = (nome: string, categoria: string, bairro: string, n: number, a: number, tel: string): NovaEmpresa => ({
  nome, categoria, bairro, nota_google: n, avaliacoes_google: a, telefone: tel,
  cidade: AJUSTES_PADRAO.cidade, origem: "planilha", saiu: false, exemplo: true,
});

const EMPRESAS: [NovaEmpresa, Status][] = [
  [e("Clínica Sorriso Vivo", "Clínica odontológica", "Centro", 4.8, 132, "5519988880001"), "a_mandar"],
  [e("Pet Shop Quatro Patas", "Pet shop", "Jardim Europa", 4.3, 41, "5519988880002"), "a_mandar"],
  [e("Auto Center Irmãos Silva", "Oficina mecânica", "Vila Nova", 4.1, 23, "5519988880003"), "a_mandar"],
  [e("Barbearia Dom Navalha", "Barbearia", "Vila Nova", 4.6, 87, "5519988880004"), "enviado"],
  [e("Studio Bela Forma", "Salão de beleza", "Centro", 4.9, 210, "5519988880005"), "respondeu"],
  [e("Móveis Planejados Aurora", "Marcenaria", "Distrito Industrial", 4.4, 35, "5519988880006"), "a_mandar"],
];

async function rodar() {
  const ofertas = [];
  for (const o of OFERTAS) ofertas.push(await colOfertas.criar({ ...o, exemplo: true }));
  for (const [chave, valor] of Object.entries({ ...AJUSTES_PADRAO, semeado: "1" })) {
    await colConfig.criar({ chave, valor: String(valor) });
  }
  for (const [dados, status] of EMPRESAS) {
    const emp = await colEmpresas.criar(dados);
    const o = escolherOferta(emp, ofertas);
    const base = {
      empresa_id: emp.id, status, exemplo: true,
      sistema_sugerido: o?.nome, mensagem: o ? gerarMensagem(emp, o, AJUSTES_PADRAO) : "",
    };
    if (status === "enviado") {
      await colContatos.criar({ ...base, enviado_em: agoraLocal(), follow_up_em: maisDias(0) });
    } else if (status === "respondeu") {
      await colContatos.criar({ ...base, enviado_em: agoraLocal(), respondeu_em: maisDias(0), anotacao: "Pediu valores. Combinar conversa amanhã." });
    } else await colContatos.criar(base);
  }
}

export function semear() {
  if (!semeando) semeando = rodar();
  return semeando;
}

export async function apagarExemplos() {
  for (const c of await colContatos.listar()) if (c.exemplo) await colContatos.remover(c.id);
  for (const x of await colEmpresas.listar()) if (x.exemplo) await colEmpresas.remover(x.id);
  for (const o of await colOfertas.listar()) if (o.exemplo) await colOfertas.remover(o.id);
}
