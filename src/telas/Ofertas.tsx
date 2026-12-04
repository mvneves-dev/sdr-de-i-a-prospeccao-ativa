import { useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import type { Dados } from "../lib/dados";
import { colOfertas } from "../lib/colecoes";
import { refazerFila } from "../lib/acoes";
import { campo, btnPrim, btnSec, Campo, Aviso, Vazio } from "../components/ui";
import Confirmar from "../components/Confirmar";

const VAZIO = { nome: "", para_quem: "", dor: "", resultado: "" };

export default function Ofertas({ d }: { d: Dados }) {
  const [f, setF] = useState(VAZIO);
  const [editando, setEditando] = useState<string | null>(null);
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const set = (k: keyof typeof VAZIO) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function salvar() {
    setErro("");
    if (!f.nome.trim() || !f.dor.trim() || !f.resultado.trim()) return setErro("Preencha nome, dor e resultado.");
    try {
      if (editando) await colOfertas.atualizar(editando, f);
      else await colOfertas.criar(f);
      await d.recarregar();
      setF(VAZIO);
      setEditando(null);
      setAberto(false);
    } catch {
      setErro("Não consegui salvar. Tente de novo.");
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">
        Cadastre os sistemas que você vende. O sistema escolhe a oferta pelo ramo da empresa e usa a dor e o resultado na mensagem.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={btnPrim} onClick={() => { setF(VAZIO); setEditando(null); setAberto(true); }}>
          <Plus className="h-4 w-4" /> Nova oferta
        </button>
        <Confirmar
          rotulo={<><RefreshCw className="h-4 w-4" /> Refazer mensagens da fila</>}
          pergunta="Isso troca o texto das mensagens ainda não enviadas."
          onConfirm={async () => {
            try { await refazerFila(d); await d.recarregar(); setOk("Mensagens da fila refeitas."); } catch { setErro("Não consegui refazer."); }
          }}
        />
      </div>
      {ok && <Aviso>{ok}</Aviso>}

      {aberto && (
        <div className="lg:fixed lg:inset-0 lg:z-40 lg:flex lg:items-center lg:justify-center lg:bg-black/40 lg:p-6">
          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:max-h-[90dvh] lg:w-full lg:max-w-xl lg:overflow-y-auto lg:p-6 lg:shadow-xl">
            <Campo rotulo="Nome do sistema"><input className={campo} placeholder="Atendente de I.A no WhatsApp" value={f.nome} onChange={set("nome")} /></Campo>
            <Campo rotulo="Para quem (ramos separados por vírgula)"><input className={campo} placeholder="clínica, salão, barbearia" value={f.para_quem} onChange={set("para_quem")} /></Campo>
            <Campo rotulo="Dor do cliente"><textarea className={`${campo} py-2`} rows={2} value={f.dor} onChange={set("dor")} /></Campo>
            <Campo rotulo="Resultado (sem prometer número)"><textarea className={`${campo} py-2`} rows={2} value={f.resultado} onChange={set("resultado")} /></Campo>
            {erro && <Aviso alerta>{erro}</Aviso>}
            <div className="flex gap-2">
              <button className={btnPrim} onClick={salvar}>Salvar</button>
              <button className={btnSec} onClick={() => setAberto(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {!aberto && erro && <Aviso alerta>{erro}</Aviso>}

      {d.ofertas.length === 0 && <Vazio titulo="Nenhuma oferta" texto="Sem oferta o sistema não consegue escrever a mensagem. Cadastre a primeira." />}
      <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0 2xl:grid-cols-3">
        {d.ofertas.map((o) => (
          <div key={o.id} className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4">
            <p className="font-semibold text-stone-900">{o.nome}</p>
            <p className="text-sm text-stone-500">Para: {o.para_quem}</p>
            <p className="text-sm text-stone-700">Dor: {o.dor}</p>
            <p className="text-sm text-stone-700">Resultado: {o.resultado}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button className={btnSec} onClick={() => { setF({ nome: o.nome, para_quem: o.para_quem, dor: o.dor, resultado: o.resultado }); setEditando(o.id); setAberto(true); }}>
                Editar
              </button>
              <Confirmar perigo rotulo="Apagar" onConfirm={async () => { await colOfertas.remover(o.id); await d.recarregar(); }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
