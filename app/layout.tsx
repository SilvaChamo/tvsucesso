// Os estilos comuns entram em cada rota: a página principal tem os dela e não pode levar o reset do Tailwind
export const metadata = { title: "Painel | TV Sucesso" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
