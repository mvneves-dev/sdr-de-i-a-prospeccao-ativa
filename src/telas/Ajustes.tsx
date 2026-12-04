import { useState } from "react";
import type { Dados } from "../lib/dados";
import type { Tom } from "../lib/tipos";
import { salvarAjustes } from "../lib/acoes";
import { campo, btnPrim, Campo, Aviso } from "../components/ui";
import { lerConfiguracaoApify, salvarConfiguracaoApify, testarApify } from "../nucleo";

export default function Ajustes({ d }: { d: Dados }) {
  const [a, setA] = useState(d.ajustes);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [apify, setApify] = useState(lerConfiguracaoApify);
  const [integMsg, setIntegMsg] = useState("");
  const [integErro, setIntegErro] = useState("");
  const [testando, setTestando] = useState(false);

  async function salvar() {
    setMsg("");
    setErro("");
    if (!a.assinatura.trim()) return setErro("Escreva sua assinatura.");
    if (a.limite < 1 || a.limite > 50) return setErro("O limite diário deve ficar entre 1 e 50.");
    try {
      await salvarAjustes(d, { ...a, followup: Math.max(1, a.followup) });
      await d.recarregar();
      setMsg("Salvo. Vale para as próximas mensagens. Para as que já estão na fila, use Refazer em Ofertas.");
    } catch {
      setErro("Não consegui salvar. Tente de novo.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 lg:max-w-2xl lg:p-6">
      <Campo rotulo="Assinatura da mensagem">
        <input className={campo} value={a.assinatura} onChange={(e) => setA({ ...a, assinatura: e.target.value })} />
      </Campo>
      <Campo rotulo="Sua cidade (usada quando a planilha não traz)">
        <input className={campo} value={a.cidade} onChange={(e) => setA({ ...a, cidade: e.target.value })} />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo="Limite de envios por dia">
          <input className={campo} type="number" min={1} max={50} value={a.limite} onChange={(e) => setA({ ...a, limite: Number(e.target.value) })} />
        </Campo>
        <Campo rotulo="Follow-up em quantos dias">
          <input className={campo} type="number" min={1} value={a.followup} onChange={(e) => setA({ ...a, followup: Number(e.target.value) })} />
        </Campo>
      </div>
      <Campo rotulo="Tom da mensagem">
        <select className={campo} value={a.tom} onChange={(e) => setA({ ...a, tom: e.target.value as Tom })}>
          <option value="amigavel">Amigável</option>
          <option value="direto">Direto</option>
          <option value="formal">Formal</option>
        </select>
      </Campo>
      {erro && <Aviso alerta>{erro}</Aviso>}
      {msg && <Aviso>{msg}</Aviso>}
      <button className={`${btnPrim} w-full`} onClick={salvar}>Salvar ajustes</button>
      <section className="space-y-3 border-t border-stone-200 pt-4">
        <div><h2 className="font-semibold">Integração Apify (opcional)</h2><p className="text-xs text-stone-600">Use um Actor do Google Maps já executado. A importação da última execução sempre passa por prévia e confirmação.</p></div>
        <Campo rotulo="Token de API"><input className={campo} type="password" autoComplete="off" value={apify.token} onChange={e => setApify({ ...apify, token: e.target.value })} /></Campo>
        <Campo rotulo="URL base da API"><input className={campo} type="url" value={apify.baseUrl} onChange={e => setApify({ ...apify, baseUrl: e.target.value })} /></Campo>
        <Campo rotulo="ID do Actor"><input className={campo} value={apify.actorId} onChange={e => setApify({ ...apify, actorId: e.target.value })} placeholder="username/google-maps-scraper" /></Campo>
        <div className="flex flex-wrap gap-2">
          <button className={btnPrim} disabled={testando} onClick={async () => { setTestando(true); setIntegMsg(""); setIntegErro(""); try { setIntegMsg(await testarApify(apify)); } catch (e) { setIntegErro(e instanceof Error ? e.message : "Falha no teste Apify."); } finally { setTestando(false); } }}>Testar token</button>
          <button className={btnPrim} onClick={() => { try { salvarConfiguracaoApify(apify); setIntegErro(""); setIntegMsg("Configuração Apify salva neste navegador."); } catch { setIntegErro("Não foi possível salvar a configuração."); } }}>Salvar integração</button>
        </div>
        {integErro && <p role="alert" className="text-sm text-red-700">{integErro}</p>}{integMsg && <p role="status" className="text-sm text-emerald-700">{integMsg}</p>}
        <p className="text-xs text-amber-700">O token fica no navegador. Em produção, faça a chamada por um proxy backend para manter a credencial privada.</p>
      </section>
    </div>
  );
}
