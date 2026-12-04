type Registro = { id: string; criado_em: string; atualizado_em: string };
export type ConfiguracaoApify = { token: string; baseUrl: string; actorId: string };
const PREFIXO = "app:sdr-de-i-a-prospeccao-ativa:";
const agora = () => new Date().toISOString();
const novoId = () => globalThis.crypto?.randomUUID?.() ?? `reg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
function conferir(nome: string) { if (!/^[a-z0-9_]{1,40}$/.test(nome)) throw new Error("Nome de coleção inválido."); }
function ler<T extends Registro>(nome: string): T[] {
  try {
    const salvo = localStorage.getItem(PREFIXO + nome);
    if (salvo === null) return [];
    const lista: unknown = JSON.parse(salvo);
    if (!Array.isArray(lista) || lista.some(x => !x || typeof x !== "object" || typeof x.id !== "string" || !x.id)) throw new Error();
    return lista as T[];
  } catch { throw new Error("Não foi possível ler os dados locais. Os registros existentes foram preservados."); }
}
function gravar<T extends Registro>(nome: string, lista: T[]) {
  try { localStorage.setItem(PREFIXO + nome, JSON.stringify(lista)); }
  catch { throw new Error("O navegador não tem espaço disponível para guardar os dados."); }
}
export const db = {
  observar(callback: () => void) {
    const mudou = (ev: StorageEvent) => { if (!ev.key || ev.key.startsWith(PREFIXO)) callback(); };
    addEventListener("storage", mudou); return () => removeEventListener("storage", mudou);
  },
  colecao<T extends Registro>(nome: string) {
    return {
      listar: async (): Promise<T[]> => { conferir(nome); return ler<T>(nome); },
      obter: async (id: string): Promise<T | null> => { conferir(nome); return ler<T>(nome).find(x => x.id === id) ?? null; },
      criar: async (dados: Omit<T, keyof Registro> & Partial<Registro>): Promise<T> => {
        conferir(nome); const lista = ler<T>(nome); const iso = agora();
        const item = { ...dados, id: novoId(), criado_em: iso, atualizado_em: iso } as T;
        lista.unshift(item); gravar(nome, lista); return item;
      },
      atualizar: async (id: string, dados: Partial<T>): Promise<T> => {
        conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista[i] = { ...lista[i], ...dados, id: lista[i].id, criado_em: lista[i].criado_em, atualizado_em: agora() };
        gravar(nome, lista); return lista[i];
      },
      remover: async (id: string): Promise<void> => {
        conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista.splice(i, 1); gravar(nome, lista);
      },
    };
  },
};
export const compartilhados = { colecao: db.colecao, observar: db.observar };
const CHAVE = PREFIXO + "integracao:apify";
export function lerConfiguracaoApify(): ConfiguracaoApify {
  let salva: Partial<ConfiguracaoApify> = {};
  try { salva = JSON.parse(localStorage.getItem(CHAVE) ?? "{}"); } catch { /* usa padrões */ }
  return { token: salva.token ?? import.meta.env.VITE_APIFY_API_TOKEN ?? "", baseUrl: salva.baseUrl ?? import.meta.env.VITE_APIFY_BASE_URL ?? "https://api.apify.com/v2", actorId: salva.actorId ?? "" };
}
export function salvarConfiguracaoApify(c: ConfiguracaoApify) { localStorage.setItem(CHAVE, JSON.stringify(c)); }
function validar(c: ConfiguracaoApify) {
  if (!c.token.trim()) throw new Error("Informe o token de API da Apify em Ajustes.");
  if (!c.actorId.trim()) throw new Error("Informe o ID do Actor do Google Maps em Ajustes.");
}
async function requisicaoApify(path: string, c: ConfiguracaoApify) {
  const url = `${c.baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${c.token}` } });
  if (!res.ok) throw new Error(`Apify respondeu ${res.status}. Confira token, Actor, execução e CORS.`);
  return res;
}
export async function testarApify(c = lerConfiguracaoApify()) {
  validar(c);
  await requisicaoApify("users/me", c);
  return "Token Apify válido.";
}
export async function buscarUltimaExecucaoApify(c = lerConfiguracaoApify()): Promise<Record<string, unknown>[]> {
  validar(c);
  const actorId = encodeURIComponent(c.actorId.trim());
  const res = await requisicaoApify(`acts/${actorId}/runs/last/dataset/items?clean=true&format=json`, c);
  const dados: unknown = await res.json();
  if (!Array.isArray(dados)) throw new Error("A última execução não retornou uma lista de resultados.");
  return dados as Record<string, unknown>[];
}
export const arquivos = {
  async enviar(arquivo: Blob): Promise<{ id: string; url: string }> {
    if (!arquivo?.type.startsWith("image/") || arquivo.type.includes("svg")) throw new Error("Envie uma imagem JPG, PNG, WebP ou GIF.");
    const url = await new Promise<string>((resolve, reject) => { const leitor = new FileReader(); leitor.onload = () => resolve(String(leitor.result)); leitor.onerror = () => reject(new Error("Não foi possível abrir a imagem.")); leitor.readAsDataURL(arquivo); });
    return { id: novoId(), url };
  },
  async apagar(_id: string) {},
};
