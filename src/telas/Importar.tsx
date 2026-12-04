import { useMemo, useState } from "react";
import { Upload } from "lucide-react";
import type { Dados } from "../lib/dados";
import { analisar } from "../lib/csv";
import { cadastrar } from "../lib/acoes";
import { mostrarTelefone } from "../lib/util";
import { btnPrim, Aviso } from "../components/ui";
import { buscarUltimaExecucaoApify } from "../nucleo";

export default function Importar({ d, irPara }: { d: Dados; irPara: (a: string) => void }) {
  const [texto, setTexto] = useState("");
  const [fazendo, setFazendo] = useState(false);
  const [feitas, setFeitas] = useState(0);
  const [pronto, setPronto] = useState("");
  const [erro, setErro] = useState("");
  const [buscandoApify, setBuscandoApify] = useState(false);
  const [origemApify, setOrigemApify] = useState(false);
  const a = useMemo(() => (texto.trim() ? analisar(texto, d.empresas) : null), [texto, d.empresas]);

  async function lerArquivo(f?: File) {
    if (!f) return;
    setPronto("");
    if (/\.xlsx?$/i.test(f.name)) {
      setErro("Arquivo Excel nÃ£o Ã© lido aqui. No Excel, use Salvar como e escolha CSV, depois envie o CSV.");
      return;
    }
    setErro("");
    setTexto(await f.text());
    setOrigemApify(false);
  }

  async function buscarApify() {
    setBuscandoApify(true); setErro(""); setPronto("");
    try {
      const itens = await buscarUltimaExecucaoApify();
      const cab = ["title", "categoryName", "city", "neighborhood", "phone", "website", "instagram", "totalScore", "reviewsCount"];
      const celula = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const valor = (x: Record<string, unknown>, keys: string[]) => keys.map(k => x[k]).find(v => v !== undefined && v !== null) ?? "";
      const csv = [cab.join(","), ...itens.map(x => [
        valor(x, ["title", "name", "businessName"]), valor(x, ["categoryName", "category", "category_name"]),
        valor(x, ["city", "cityName"]), valor(x, ["neighborhood", "street"]), valor(x, ["phone", "phoneUnformatted", "phoneNumber"]),
        valor(x, ["website", "url"]), valor(x, ["instagram"]), valor(x, ["totalScore", "rating", "score"]), valor(x, ["reviewsCount", "reviews", "reviewCount"]),
      ].map(celula).join(","))].join("\n");
      setTexto(csv); setOrigemApify(true);
      if (!itens.length) setErro("A Ãºltima execuÃ§Ã£o nÃ£o retornou empresas. Execute o Actor e tente novamente.");
    } catch (e) { setErro(e instanceof Error ? e.message : "NÃ£o consegui consultar a Ãºltima execuÃ§Ã£o Apify."); }
    finally { setBuscandoApify(false); }
  }

  async function importar() {
    if (!a) return;
    setFazendo(true);
    setErro("");
    setFeitas(0);
    try {
      for (const n of a.validas) {
        await cadastrar(d, n);
        setFeitas((x) => x + 1);
      }
      setPronto(`${a.validas.length} empresas importadas. As mensagens jÃ¡ estÃ£o na fila.`);
      setTexto("");
    } catch {
      setErro("A importaÃ§Ã£o parou no meio. As que jÃ¡ entraram ficaram salvas; reenvie o arquivo para continuar (as repetidas sÃ£o ignoradas).");
    } finally {
      await d.recarregar();
      setFazendo(false);
    }
  }

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-sm text-stone-600">
          Envie um CSV da exportaÃ§Ã£o do Google Maps (colunas title, categoryName, city, neighborhood, phone, website, totalScore, reviewsCount) ou um
          simples com: nome, categoria, cidade, telefone, site, instagram.
        </p>
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
          <p>Com Apify configurada em Mais â†’ Ajustes, vocÃª tambÃ©m pode carregar a Ãºltima execuÃ§Ã£o do Actor e revisar os resultados abaixo antes de importar.</p>
          <button type="button" disabled={buscandoApify} onClick={buscarApify} className="mt-2 min-h-11 rounded-lg bg-emerald-800 px-4 font-semibold text-white disabled:opacity-50">{buscandoApify ? "Consultando Apify..." : "Buscar Ãºltima execuÃ§Ã£o Apify"}</button>
        </div>
        {origemApify && <p role="status" className="text-xs text-emerald-800">Resultados carregados para prÃ©via; nenhuma empresa foi importada ainda.</p>}
        <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-600 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800">
          <Upload className="h-4 w-4" /> Escolher arquivo CSV
          <input type="file" accept=".csv,.txt,.xlsx,.xls" className="hidden" onChange={(e) => lerArquivo(e.target.files?.[0])} />
        </label>
        <textarea
          value={texto}
          onChange={(e) => { setTexto(e.target.value); setPronto(""); setOrigemApify(false); }}
          rows={4}
          placeholder="Ou cole aqui o conteÃºdo da planilha, com a primeira linha de tÃ­tulos"
          className="w-full rounded-xl border border-stone-300 p-3 text-sm focus:border-emerald-600 focus:outline-none lg:min-h-[200px]"
        />
      </div>

      <div className="space-y-4">
        {erro && <Aviso alerta>{erro}</Aviso>}
        {pronto && (
          <Aviso>
            {pronto}{" "}
            <button className="font-semibold underline" onClick={() => irPara("hoje")}>Ver a fila</button>
          </Aviso>
        )}
        {a && a.lidas === 0 && <Aviso alerta>NÃ£o encontrei linhas. Confira se a primeira linha tem os tÃ­tulos das colunas.</Aviso>}

        {a && a.lidas > 0 && (
          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <p className="font-semibold text-stone-900">PrÃ©via: {a.lidas} linhas lidas, {a.validas.length} entram</p>
            {a.descartes.length > 0 && (
              <ul className="space-y-1 text-sm text-stone-600">
                {a.descartes.map((x) => (
                  <li key={x.motivo}>Descartadas: {x.qtd}, motivo: {x.motivo}</li>
                ))}
              </ul>
            )}
            <ul className="divide-y divide-stone-100 text-sm">
              {a.validas.slice(0, 5).map((v) => (
                <li key={v.telefone} className="py-2">
                  <p className="font-medium text-stone-800">{v.nome}</p>
                  <p className="text-stone-500">{[v.categoria, v.bairro].filter(Boolean).join(" Â· ")} Â· {mostrarTelefone(v.telefone)}</p>
                </li>
              ))}
            </ul>
            {a.validas.length > 5 && <p className="text-sm text-stone-500">e mais {a.validas.length - 5}...</p>}
            {d.ofertas.length === 0 && <Aviso alerta>Cadastre uma oferta em Mais para as mensagens serem escritas.</Aviso>}
            <button className={`${btnPrim} w-full`} disabled={fazendo || a.validas.length === 0} onClick={importar}>
              {fazendo ? `Importando ${feitas} de ${a.validas.length}...` : `Importar ${a.validas.length} empresas`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

