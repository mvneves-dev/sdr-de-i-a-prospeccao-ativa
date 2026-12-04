import { useState } from "react";
import { MessageCircle, Check, RefreshCw, CalendarClock, Send } from "lucide-react";
import type { Dados } from "../lib/dados";
import type { Contato } from "../lib/tipos";
import { AJUSTES_PADRAO } from "../lib/tipos";
import { colContatos } from "../lib/colecoes";
import { agoraLocal, hojeISO, linkWhats, maisDias } from "../lib/util";
import { escolherOferta, gerarMensagem, gerarFollowUp } from "../lib/mensagem";
import { btnPrim, btnSec, btn, Aviso, Vazio } from "../components/ui";
import CartaoMensagem from "../components/CartaoMensagem";

const GRADE = "space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0 2xl:grid-cols-3";

export default function Hoje({ d, irPara }: { d: Dados; irPara: (a: string) => void }) {
  const [erro, setErro] = useState("");
  const [rasc, setRasc] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState("");
  const [segmento, setSegmento] = useState("");
  const [ofertasEscolhidas, setOfertasEscolhidas] = useState<Record<string, string>>({});
  const categorias = [...new Set(d.empresas.map(e => e.categoria).filter(Boolean))].sort();
  const semTelefone = d.empresas.filter(e => !e.saiu && !e.telefone).length;
  const hoje = hojeISO();
  const emp = new Map(d.empresas.map((e) => [e.id, e]));
  const enviadas = d.contatos.filter((c) => c.enviado_em?.slice(0, 10) === hoje).length;
  const limite = d.ajustes.limite;
  const cheio = enviadas >= limite;

  const fila = d.contatos.filter((c) => {
    const e = emp.get(c.empresa_id);
    return c.status === "a_mandar" && e && !e.saiu && e.telefone && (!segmento || e.categoria === segmento);
  });
  const follows = d.contatos.filter((c) => {
    const e = emp.get(c.empresa_id);
    return c.status === "enviado" && c.follow_up_em && c.follow_up_em <= hoje && e && !e.saiu && e.telefone && (!segmento || e.categoria === segmento);
  });

  async function agir(id: string, fn: () => Promise<unknown>) {
    setOcupado(id);
    setErro("");
    try {
      await fn();
      await d.recarregar();
    } catch {
      setErro("NÃ£o consegui salvar. Tente de novo.");
    } finally {
      setOcupado("");
    }
  }

  const msg = (c: Contato) => rasc[c.id] ?? c.mensagem ?? "";
  const msgF = (c: Contato) => {
    const e = emp.get(c.empresa_id)!;
    const o = d.ofertas.find((x) => x.nome === c.sistema_sugerido);
    return rasc["f" + c.id] ?? gerarFollowUp(e, o, d.ajustes);
  };

  function refazer(c: Contato) {
    const e = emp.get(c.empresa_id)!;
    const o = d.ofertas.find(o => o.id === ofertasEscolhidas[c.id]) || escolherOferta(e, d.ofertas);
    if (!o) return setErro("Nenhuma oferta combina com este segmento. Escolha uma oferta e revise a mensagem.");
    setOfertasEscolhidas(v => ({ ...v, [c.id]: o.id }));
    setRasc((r) => ({ ...r, [c.id]: gerarMensagem(e, o, d.ajustes) }));
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-emerald-900 p-4 text-white lg:max-w-xl">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-emerald-200">Mensagens de hoje</p>
            <p className="text-3xl font-bold">
              {enviadas}
              <span className="text-lg font-medium text-emerald-300"> / {limite}</span>
            </p>
          </div>
          <div className="text-right text-sm text-emerald-100">
            <p>{follows.length} follow-up(s)</p>
            <p>{fila.length} na fila</p>
          </div>
        </div>
        <div className="mt-3 h-2 rounded-full bg-emerald-950">
          <div className="h-2 rounded-full bg-lime-300" style={{ width: `${Math.min(100, (enviadas / Math.max(1, limite)) * 100)}%` }} />
        </div>
      </div>

      <section className="border-y border-stone-200 py-4"><div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-xl font-semibold">Uma abordagem para cada segmento</h1><label className="mt-3 block text-sm text-stone-600">Fila por segmento<select value={segmento} onChange={e => setSegmento(e.target.value)} className="mt-1 block min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3"><option value="">Todos os segmentos</option>{categorias.map(c => <option key={c} value={c}>{c}</option>)}</select></label></div><button onClick={() => irPara("importar")} className="min-h-11 rounded-lg border border-stone-300 px-4 font-medium">Importar empresas</button></div>{semTelefone > 0 && <button onClick={() => irPara("empresas")} className="mt-2 min-h-11 text-left text-sm text-emerald-800 underline">Revisar {semTelefone} empresas sem telefone →</button>}</section>
      <Aviso>
        O sistema escreve, vocÃª envia. Toque em "Abrir no WhatsApp", aperte enviar lÃ¡ e depois volte e toque em "Marquei como enviado".
        Nada Ã© mandado sozinho.
      </Aviso>
      {d.ajustes.assinatura === AJUSTES_PADRAO.assinatura && (
        <Aviso alerta>
          Sua assinatura ainda Ã© a padrÃ£o.{" "}
          <button className="min-h-11 px-2 font-semibold underline" onClick={() => irPara("mais")}>
            Ajuste em Mais, Ajustes
          </button>{" "}
          antes de mandar.
        </Aviso>
      )}
      {cheio && <Aviso alerta>VocÃª chegou ao limite de hoje. Continue amanhÃ£: poucas mensagens por dia protegem seu nÃºmero.</Aviso>}
      {erro && <Aviso alerta>{erro}</Aviso>}

      {follows.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-semibold text-stone-900">
            <CalendarClock className="h-5 w-5 text-amber-600" /> Follow-ups para hoje
          </h2>
          <div className={GRADE}>
            {follows.map((c) => {
              const e = emp.get(c.empresa_id)!;
              return (
                <CartaoMensagem key={c.id} titulo={e.nome} sub="JÃ¡ recebeu a primeira mensagem" valor={msgF(c)} onChange={(v) => setRasc((r) => ({ ...r, ["f" + c.id]: v }))}>
                  <a href={linkWhats(e.telefone!, msgF(c))} target="_blank" rel="noreferrer" className={btnPrim}>
                    <MessageCircle className="h-4 w-4" /> Abrir no WhatsApp
                  </a>
                  <button className={btnSec} disabled={ocupado === c.id} onClick={() => agir(c.id, () => colContatos.atualizar(c.id, { follow_up_em: "" }))}>
                    <Check className="h-4 w-4" /> JÃ¡ mandei
                  </button>
                  <button className={btnSec} disabled={ocupado === c.id} onClick={() => agir(c.id, () => colContatos.atualizar(c.id, { status: "respondeu", respondeu_em: hoje, follow_up_em: "" }))}>
                    Respondeu
                  </button>
                </CartaoMensagem>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold text-stone-900">
          <Send className="h-5 w-5 text-emerald-700" /> Fila para mandar
        </h2>
        {fila.length === 0 && (
          <Vazio titulo="Fila vazia" texto={segmento ? "Nenhum contato pronto neste segmento. Troque o filtro ou revise as empresas." : "Importe uma planilha ou cadastre uma empresa para o sistema escrever as mensagens."}>
            <button className={btnPrim} onClick={() => irPara("importar")}>
              Importar lista
            </button>
          </Vazio>
        )}
        <div className={GRADE}>
          {fila.map((c) => {
            const e = emp.get(c.empresa_id)!;
            const escolhida = d.ofertas.find(o => o.id === ofertasEscolhidas[c.id]);
            return (
              <CartaoMensagem
                key={c.id}
                titulo={e.nome}
                sub={[e.categoria, e.bairro].filter(Boolean).join(" Â· ")}
                etiqueta={escolhida?.nome || c.sistema_sugerido}
                valor={msg(c)}
                onChange={(v) => setRasc((r) => ({ ...r, [c.id]: v }))}
              >
                <label className="w-full text-sm text-stone-600">Oferta para {e.nome}<select aria-label={`Oferta para ${e.nome}`} value={ofertasEscolhidas[c.id] || ""} onChange={ev => {
                  const o = d.ofertas.find(o => o.id === ev.target.value);
                  setOfertasEscolhidas(v => ({ ...v, [c.id]: ev.target.value }));
                  if (o) setRasc(v => ({ ...v, [c.id]: gerarMensagem(e, o, d.ajustes) }));
                }} className="mt-1 min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3"><option value="">Escolher oferta para revisar</option>{d.ofertas.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>
                {!msg(c).trim() && <p className="text-sm text-stone-600">Escolha uma oferta ou escreva a mensagem antes de abrir o WhatsApp.</p>}
                {cheio ? (
                  <button className={btn + " bg-stone-200 text-stone-500"} disabled>
                    Limite do dia atingido
                  </button>
                ) : (
                  <>
                    {msg(c).trim() && <a href={linkWhats(e.telefone!, msg(c))} target="_blank" rel="noreferrer" className={btnPrim}>
                      <MessageCircle className="h-4 w-4" /> Abrir no WhatsApp
                    </a>}
                    <button
                      className={btnSec}
                      disabled={ocupado === c.id || !msg(c).trim()}
                      onClick={() =>
                        agir(c.id, () =>
                          colContatos.atualizar(c.id, { status: "enviado", enviado_em: agoraLocal(), follow_up_em: maisDias(d.ajustes.followup), mensagem: msg(c), sistema_sugerido: escolhida?.nome || c.sistema_sugerido }),
                        )
                      }
                    >
                      <Check className="h-4 w-4" /> Marquei como enviado
                    </button>
                  </>
                )}
                <button className={btnSec} onClick={() => refazer(c)}>
                  <RefreshCw className="h-4 w-4" /> Refazer
                </button>
              </CartaoMensagem>
            );
          })}
        </div>
      </section>
    </div>
  );
}

