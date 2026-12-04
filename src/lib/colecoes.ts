import { db } from "../nucleo";
import type { Empresa, Contato, Oferta, Config } from "./tipos";

export const colEmpresas = db.colecao<Empresa>("empresas");
export const colContatos = db.colecao<Contato>("contatos");
export const colOfertas = db.colecao<Oferta>("ofertas");
export const colConfig = db.colecao<Config>("configuracoes");
