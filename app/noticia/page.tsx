import PaginaInterior from "@/components/site/PaginaInterior";

export const metadata = {
  title: "Notícia | Tv Sucesso",
};

const ARTIGOS = [
  { titulo: "MINISTRO GARANTE MEDICAMENTOS ATÉ 2027, MAS UTENTES DE MALEICE QUEIXAM-SE DE FALTA", resumo: "A situação levanta questionamentos sobre a disponibilidade de medicamentos nas unidades sanitárias, sobretudo depois de o ministro da Saúde", data: "18 Dez 2026", url: "https://tvsucesso.co.mz/ministro-garante-medicamentos-ate-2027-mas-utentes-de-maleice-queixam-se-de-falta/" },
  { titulo: "COMANDANTE GERAL DA PRM PROMETE CAÇA AOS POLÍCIAS CORRUPTOS DURANTE A QUADRA FESTIVA", resumo: "Joaquim Sive reforçou a necessidade de intensificar as medidas de prevenção e combate aos fenómenos criminais, com vista a garantir a segurança dos cidadãos", url: "https://tvsucesso.co.mz/comandante-geral-da-prm-promete-caca-aos-policias-corruptos-durante-a-quadra-festiva/" },
  { titulo: "ANTUÍA DIZ QUE NUNCA FOI AMANTE DE TITOS E ACUSA-O DE MENTIR", resumo: "Depois de terem sido apresentadas as versões de Antuía e do seu ex-marido, senhor Titos, sobre o conflito que os separa, a nossa equipa", url: "https://tvsucesso.co.mz/antuia-diz-que-nunca-foi-amante-de-titos-e-acusa-o-de-mentir/" },
  { titulo: "MOÇAMBIQUE VAI COLOCAR 3 MIL CONDENADOS SOB VIGILÂNCIA DE PULSEIRAS ELECTRÓNICAS", resumo: "O Governo iniciou esta quinta-feira, na antiga Cadeia Civil, a aplicação de pulseiras electrónicas a condenados que reúnam os requisitos legais", url: "https://tvsucesso.co.mz/mocambique-vai-colocar-3-mil-condenados-sob-vigilancia-de-pulseiras-electronicas/" },
  { titulo: "ZIMPETO: BATATAS RETIRADAS DO LIXO ESTÃO A SER LAVADAS E VENDIDAS AO PÚBLICO", resumo: "O caso levanta preocupações sobre a saúde pública, sobretudo nesta época festiva, em que a procura por batata aumenta consideravelmente", url: "https://tvsucesso.co.mz/zimpeto-batatas-retiradas-do-lixo-estao-a-ser-lavadas-e-vendidas-ao-publico/" },
  { titulo: "PANGAIA ARRASA PROVAS DO MINISTÉRIO PÚBLICO: “NÃO HÁ VÍDEOS DE MONDLANE A MANDAR DESTRUIR”", resumo: "Marcelino Pangaia, no programa De Frente Com O Povo considera que o Ministério Público fracassou na tentativa de sustentar a acusação através dos vídeos", url: "https://tvsucesso.co.mz/pangaia-arrasa-provas-do-ministerio-publico-nao-ha-videos-de-mondlane-a-mandar-destruir/" },
  { titulo: "ACTIVISTA SOCIAL DIZ QUE BERNARDINO RAFAEL É PEÇA-CHAVE NO JULGAMENTO DE MONDLANE", resumo: "O activista considera estranha a ausência de Bernardino Rafael, por entender que este é uma peça-chave na produção de provas", url: "https://tvsucesso.co.mz/activista-social-diz-que-bernardino-rafael-e-peca-chave-no-julgamento-de-mondlane/" },
];

export default function NoticiaPage() {
  return (
    <PaginaInterior titulo="Notícia">
      <h2>Últimos artigos</h2>
      <ul className="mq-lista-noticias">
        {ARTIGOS.map((a) => (
          <li key={a.url} className="mq-noticia">
            <a href={a.url}>
              <h3>{a.titulo}</h3>
              <p>{a.resumo}</p>
              {a.data && <span className="mq-noticia-data">{a.data}</span>}
            </a>
          </li>
        ))}
      </ul>
    </PaginaInterior>
  );
}
