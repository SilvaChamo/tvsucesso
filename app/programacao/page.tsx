import PaginaInterior from "@/components/site/PaginaInterior";

export const metadata = {
  title: "Programação | Tv Sucesso",
};

const PROGRAMAS = [
  { hora: "00:05 – 02:05", tipo: "Filme", nome: "FILME DE MOTIVAÇÃO" },
  { hora: "02:05 – 03:15", tipo: "Notícias", nome: "QUARTO PODER" },
  { hora: "03:25 – 04:25", tipo: "Documentário", nome: "DOCUMENTÁRIO" },
  { hora: "04:25 – 05:50", tipo: "Música", nome: "SHOW GOSPEL" },
  { hora: "06:00 – 09:00", tipo: "", nome: "6 ÀS 9" },
  { hora: "09:00 – 11:00", tipo: "", nome: "EXPRESSO DA MANHÃ" },
  { hora: "11:00 – 13:00", tipo: "", nome: "CASOS DO DIA" },
  { hora: "13:00 – 13:30", tipo: "", nome: "JORNAL DAS 13" },
  { hora: "13:30 – 14:30", tipo: "Novela", nome: "SANGUE OCULTO" },
  { hora: "14:30 – 16:00", tipo: "Magazine", nome: "A NOSSA HORA" },
  { hora: "16:00 – 18:00", tipo: "", nome: "BATIDAS" },
  { hora: "18:00 – 19:00", tipo: "", nome: "CIDADÃO REPORTER" },
];

export default function ProgramacaoPage() {
  return (
    <PaginaInterior titulo="Programação">
      <h2>Programas de sucesso</h2>
      <ul className="mq-lista-programas">
        {PROGRAMAS.map((p) => (
          <li key={p.nome} className="mq-programa">
            <span className="mq-programa-hora">{p.hora}</span>
            {p.tipo && <span className="mq-programa-tipo">{p.tipo}</span>}
            <span className="mq-programa-nome">{p.nome}</span>
          </li>
        ))}
      </ul>
    </PaginaInterior>
  );
}
