import { useState } from "react";
import { Plus, Search, Ban, Star } from "lucide-react";
import type { Dados } from "../lib/dados";
import { colEmpresas, colContatos } from "../lib/colecoes";
import { cadastrar, removerEmpresa } from "../lib/acoes";
import { limparTelefone, mostrarTelefone } from "../lib/util";
import { semAcento } from "../lib/util";
import { campo, btnPrim, btnSec, Campo, Aviso, Vazio } from "../components/ui";
import Confirmar from "../components/Confirmar";

const VAZIO = { nome: "", categoria: "", bairro: "", telefone: "", site: "", instagram: "", observacao: "" };

export default function Empresas({ d }: { d: Dados }) {
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState(false);
  const [f, setF] = useState(VAZIO);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const q = semAcento(busca);
  const lista = d.empresas.filter((e) => !q || semAcento(`${e.nome} ${e.categoria ?? ""} ${e.bairro ?? ""}`).includes(q));
  const set = (k: keyof typeof VAZIO) => (ev: { target: { value: string } }) => setF({ ...f, [k]: ev.target.value });

  async function salvar() {
    setErro("");
    if (!f.nome.trim()) return setErro("Escreva o nome da empresa.");
    const t = limparTelefone(f.telefone);
    if (!t.tel) return setErro(`Telefone não aceito: ${t.motivo}. Use um celular com DDD.`);
    if (d.empresas.some((e) => e.telefone === t.tel)) return setErro("Já existe uma empresa com esse telefone.");
    setSalvando(true);
    try {
      await cadastrar(d, {
        nome: f.nome.trim(), categoria: f.categoria.trim() || undefined, bairro: f.bairro.trim() || undefined,
        telefone: t.tel, site: f.site.trim() || undefined, instagram: f.instagram.trim() || undefined,
        observacao: f.observacao.trim() || undefined, origem: "manual", saiu: false,
      });
      await d.recarregar();
      setF(VAZIO);
      setAberto(false);
    } catch {
      setErro("Não consegui salvar. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  }

  async function alternarSaiu(id: string, saiu: boolean) {
    try {
      await colEmpresas.atualizar(id, { saiu: !saiu });
      if (!saiu) for (const c of d.contatos) if (c.empresa_id === id && c.status === "a_mandar") await colContatos.atualizar(c.id, { status: "sem_interesse" });
      await d.recarregar();
    } catch {
      setErro("Não consegui atualizar.");
    }
  }

  const nota = (e: (typeof lista)[number]) =>
    e.nota_google ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
        <Star className="h-3 w-3" /> {String(e.nota_google).replace(".", ",")} ({e.avaliacoes_google ?? 0})
      </span>
    ) : null;

  const acoes = (e: (typeof lista)[number]) => (
    <div className="flex flex-wrap items-center gap-2">
      <button className={btnSec} onClick={() => alternarSaiu(e.id, e.saiu)}>
        <Ban className="h-4 w-4" /> {e.saiu ? "Voltar para a lista" : "Pediu para sair"}
      </button>
      <Confirmar perigo rotulo="Apagar" pergunta="Apagar empresa e contato?" onConfirm={async () => { await removerEmpresa(d, e.id); await d.recarregar(); }} />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 lg:max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-stone-400" />
          <input className={`${campo} pl-9`} placeholder="Buscar por nome, ramo ou bairro" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <button className={btnPrim} onClick={() => setAberto(!aberto)}>
          <Plus className="h-4 w-4" /> Nova
        </button>
      </div>

      {aberto && (
        <div className="lg:fixed lg:inset-0 lg:z-40 lg:flex lg:items-center lg:justify-center lg:bg-black/40 lg:p-6">
          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:max-h-[90dvh] lg:w-full lg:max-w-xl lg:overflow-y-auto lg:p-6 lg:shadow-xl">
            <Campo rotulo="Nome da empresa *"><input className={campo} value={f.nome} onChange={set("nome")} /></Campo>
            <Campo rotulo="Celular com DDD *"><input className={campo} inputMode="tel" placeholder="(19) 99999-0000" value={f.telefone} onChange={set("telefone")} /></Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Ramo"><input className={campo} placeholder="Barbearia" value={f.categoria} onChange={set("categoria")} /></Campo>
              <Campo rotulo="Bairro"><input className={campo} value={f.bairro} onChange={set("bairro")} /></Campo>
            </div>
            <Campo rotulo="Site"><input className={campo} value={f.site} onChange={set("site")} /></Campo>
            <Campo rotulo="Instagram"><input className={campo} value={f.instagram} onChange={set("instagram")} /></Campo>
            <Campo rotulo="Observação"><input className={campo} value={f.observacao} onChange={set("observacao")} /></Campo>
            {erro && <Aviso alerta>{erro}</Aviso>}
            <div className="flex gap-2">
              <button className={btnPrim} disabled={salvando} onClick={salvar}>{salvando ? "Salvando..." : "Salvar e escrever mensagem"}</button>
              <button className={btnSec} onClick={() => setAberto(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {!aberto && erro && <Aviso alerta>{erro}</Aviso>}

      {d.empresas.length === 0 && <Vazio titulo="Nenhuma empresa ainda" texto="Cadastre uma empresa ou importe uma planilha na aba Importar." />}
      {d.empresas.length > 0 && lista.length === 0 && <Vazio titulo="Nada encontrado" texto="Tente buscar por outro nome ou ramo." />}

      <div className="space-y-4 lg:hidden">
        {lista.map((e) => (
          <div key={e.id} className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-stone-900">{e.nome}</p>
                <p className="text-sm text-stone-500">{[e.categoria, e.bairro, e.cidade].filter(Boolean).join(" · ")}</p>
                <p className="text-sm text-stone-500">{mostrarTelefone(e.telefone)}</p>
              </div>
              {nota(e)}
            </div>
            {e.saiu && <p className="text-sm font-medium text-red-700">Pediu para não receber mensagens</p>}
            {acoes(e)}
          </div>
        ))}
      </div>

      {lista.length > 0 && (
        <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white lg:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Empresa</th>
                <th className="px-4 py-3">Ramo</th>
                <th className="px-4 py-3">Bairro e cidade</th>
                <th className="px-4 py-3">Telefone</th>
                <th className="px-4 py-3">Nota</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {lista.map((e) => (
                <tr key={e.id} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">{e.nome}</p>
                    {e.saiu && <p className="text-xs font-medium text-red-700">Pediu para não receber mensagens</p>}
                  </td>
                  <td className="px-4 py-3 text-stone-600">{e.categoria}</td>
                  <td className="px-4 py-3 text-stone-600">{[e.bairro, e.cidade].filter(Boolean).join(" · ")}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-600">{mostrarTelefone(e.telefone)}</td>
                  <td className="px-4 py-3">{nota(e)}</td>
                  <td className="px-4 py-3">{acoes(e)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
