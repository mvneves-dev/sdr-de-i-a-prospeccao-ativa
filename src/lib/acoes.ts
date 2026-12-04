import { colEmpresas, colContatos, colConfig } from "./colecoes";
import type { Ajustes, NovaEmpresa } from "./tipos";
import type { Dados } from "./dados";
import { escolherOferta, gerarMensagem } from "./mensagem";

export async function cadastrar(d: Dados, n: NovaEmpresa) {
  const emp = await colEmpresas.criar({ ...n, cidade: n.cidade || d.ajustes.cidade });
  const o = escolherOferta(emp, d.ofertas);
  try {
    await colContatos.criar({
    empresa_id: emp.id,
    status: "a_mandar",
    sistema_sugerido: o?.nome,
    mensagem: o ? gerarMensagem(emp, o, d.ajustes) : "",
    exemplo: n.exemplo,
    });
  } catch (erro) {
    // O CSV ignora telefones já cadastrados; sem rollback, a empresa ficaria sem contato na fila.
    await colEmpresas.remover(emp.id);
    throw erro;
  }
}

export async function refazerFila(d: Dados) {
  for (const c of d.contatos) {
    if (c.status !== "a_mandar") continue;
    const emp = d.empresas.find((x) => x.id === c.empresa_id);
    if (!emp || emp.saiu) continue;
    const o = escolherOferta(emp, d.ofertas);
    if (!o) continue;
    await colContatos.atualizar(c.id, { sistema_sugerido: o.nome, mensagem: gerarMensagem(emp, o, d.ajustes) });
  }
}

export async function salvarAjustes(d: Dados, a: Ajustes) {
  for (const [chave, v] of Object.entries(a)) {
    const valor = String(v);
    const antigo = d.config.find((c) => c.chave === chave);
    if (antigo) await colConfig.atualizar(antigo.id, { valor });
    else await colConfig.criar({ chave, valor });
  }
}

export async function removerEmpresa(d: Dados, id: string) {
  for (const c of d.contatos) if (c.empresa_id === id) await colContatos.remover(c.id);
  await colEmpresas.remover(id);
}
