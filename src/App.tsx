import { useState } from "react";
import { Send, Filter, Building2, Upload, Menu } from "lucide-react";
import { useDados } from "./lib/dados";
import { apagarExemplos } from "./lib/exemplos";
import { Carregando, Erro, Aviso } from "./components/ui";
import Confirmar from "./components/Confirmar";
import Hoje from "./telas/Hoje";
import Funil from "./telas/Funil";
import Empresas from "./telas/Empresas";
import Importar from "./telas/Importar";
import Mais from "./telas/Mais";

const ABAS = [
  { id: "hoje", nome: "Hoje", Icone: Send },
  { id: "funil", nome: "Funil", Icone: Filter },
  { id: "empresas", nome: "Empresas", Icone: Building2 },
  { id: "importar", nome: "Importar", Icone: Upload },
  { id: "mais", nome: "Mais", Icone: Menu },
];

export default function App() {
  const { dados, erro, recarregar } = useDados();
  const [aba, setAba] = useState("hoje");

  const temExemplo = !!dados && (dados.empresas.some((e) => e.exemplo) || dados.ofertas.some((o) => o.exemplo));

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="border-b border-stone-200 px-5 py-5">
          <h1 className="text-lg font-bold text-emerald-900">Prospecção ativa</h1>
          <p className="mt-1 text-xs text-stone-500">Prepare a primeira mensagem, revise e envie pelo WhatsApp</p>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {ABAS.map(({ id, nome, Icone }) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                aba === id ? "bg-emerald-50 text-emerald-800" : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Icone className="h-5 w-5" />
              {nome}
            </button>
          ))}
        </nav>
      </aside>

      <header className="border-b border-stone-200 bg-white lg:hidden">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <h1 className="text-lg font-bold text-emerald-900">Prospecção ativa</h1>
          <p className="text-xs text-stone-500">Prepare a primeira mensagem, revise e envie pelo WhatsApp</p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-4 lg:mx-0 lg:ml-60 lg:max-w-none lg:px-8 lg:pb-10 lg:pt-8">
        {erro && <Erro msg={erro} onTentar={recarregar} />}
        {!erro && !dados && <Carregando />}
        {dados && (
          <>
            {temExemplo && (
              <Aviso alerta>
                <p className="mb-2">VocÃª estÃ¡ vendo dados de exemplo para testar. Quando quiser comeÃ§ar de verdade, apague-os.</p>
                <Confirmar
                  perigo
                  rotulo="Apagar exemplos"
                  pergunta="Apagar todos os exemplos?"
                  onConfirm={async () => {
                    await apagarExemplos();
                    await recarregar();
                  }}
                />
              </Aviso>
            )}
            {aba === "hoje" && <Hoje d={dados} irPara={setAba} />}
            {aba === "funil" && <Funil d={dados} />}
            {aba === "empresas" && <Empresas d={dados} />}
            {aba === "importar" && <Importar d={dados} irPara={setAba} />}
            {aba === "mais" && <Mais d={dados} />}
          </>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] border-t border-stone-200 bg-white lg:hidden">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {ABAS.map(({ id, nome, Icone }) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                aba === id ? "text-emerald-800" : "text-stone-500"
              }`}
            >
              <Icone className="h-5 w-5" />
              {nome}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

