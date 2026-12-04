import { Aviso } from "../components/ui";

const Item = ({ t, children }: { t: string; children: string }) => (
  <div>
    <p className="font-semibold text-stone-900">{t}</p>
    <p className="text-sm text-stone-600">{children}</p>
  </div>
);

export default function Ajuda() {
  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 lg:max-w-3xl lg:p-6">
      <Item t="Por que o envio é semiautomático">
        Disparar mensagem em massa para quem nunca falou com você queima o número: as pessoas denunciam e o WhatsApp bloqueia. O jeito seguro
        é poucas mensagens por dia, personalizadas, enviadas por você, com ritmo de gente. O sistema faz o trabalho pesado de organizar e escrever.
        Você só aperta enviar.
      </Item>
      <Item t="Como usar, em 5 passos">
        1) Cadastre suas ofertas em Mais. 2) Ajuste assinatura e limite diário. 3) Importe a lista de empresas em Importar. 4) Na aba Hoje,
        revise cada mensagem, abra no WhatsApp e envie. 5) Toque em "Marcei como enviado" e acompanhe respostas no Funil.
      </Item>
      <Item t="Como a mensagem é escrita">
        Por modelos prontos que usam os dados de cada empresa: nome, ramo, bairro e nota no Google. A oferta é escolhida pelo ramo que você
        informou em "Para quem". Você pode editar o texto antes de enviar.
      </Item>
      <Aviso alerta>
        O que ainda é feito à mão: não há I.A externa ligada, então o sistema não lê site nem Instagram da empresa. Também não envia nada
        sozinho e não avisa quando alguém responde: você marca a resposta no Funil. Excel (.xlsx) precisa ser salvo como CSV antes de importar.
      </Aviso>
      <Item t="Boas práticas">
        Comece com 10 a 15 mensagens por dia. Se alguém pedir para sair, toque em "Pediu para sair" na aba Empresas e nunca mais escreva.
        Não prometa número de resultado.
      </Item>
    </div>
  );
}
