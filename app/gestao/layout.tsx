import "../globals.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  // Só marca as páginas do painel (para as medidas dos botões), sem mexer na disposição
  return <div className="painel contents">{children}</div>;
}
