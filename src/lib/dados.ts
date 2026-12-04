import { useCallback, useEffect, useState } from "react";
import { db } from "../nucleo";
import { colEmpresas, colContatos, colOfertas, colConfig } from "./colecoes";
import { AJUSTES_PADRAO } from "./tipos";
import type { Ajustes, Config, Contato, Empresa, Oferta, Tom } from "./tipos";
import { semear } from "./exemplos";

export type Dados = {
  empresas: Empresa[];
  contatos: Contato[];
  ofertas: Oferta[];
  config: Config[];
  ajustes: Ajustes;
  recarregar: () => Promise<void>;
};

export function ajustesDe(cfg: Config[]): Ajustes {
  const m = Object.fromEntries(cfg.map((c) => [c.chave, c.valor]));
  const lim = Number(m.limite);
  const fol = Number(m.followup);
  return {
    assinatura: m.assinatura || AJUSTES_PADRAO.assinatura,
    cidade: m.cidade || AJUSTES_PADRAO.cidade,
    limite: lim > 0 ? lim : AJUSTES_PADRAO.limite,
    tom: (["amigavel", "direto", "formal"].includes(m.tom) ? m.tom : AJUSTES_PADRAO.tom) as Tom,
    followup: fol > 0 ? fol : AJUSTES_PADRAO.followup,
  };
}

type Bruto = Omit<Dados, "ajustes" | "recarregar">;

export function useDados() {
  const [bruto, setBruto] = useState<Bruto | null>(null);
  const [erro, setErro] = useState("");

  const buscar = () => Promise.all([colEmpresas.listar(), colContatos.listar(), colOfertas.listar(), colConfig.listar()]);

  const recarregar = useCallback(async () => {
    try {
      setErro("");
      let [empresas, contatos, ofertas, config] = await buscar();
      if (empresas.length === 0 && ofertas.length === 0 && !config.some((c) => c.chave === "semeado")) {
        await semear();
        [empresas, contatos, ofertas, config] = await buscar();
      }
      setBruto({ empresas, contatos, ofertas, config });
    } catch {
      setErro("NÃ£o consegui carregar seus dados. Verifique a internet e tente de novo.");
    }
  }, []);

  useEffect(() => {
    void recarregar();
    return db.observar(() => { void recarregar(); });
  }, [recarregar]);

  const dados: Dados | null = bruto ? { ...bruto, ajustes: ajustesDe(bruto.config), recarregar } : null;
  return { dados, erro, recarregar };
}


