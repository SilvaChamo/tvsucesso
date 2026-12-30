// Os estilos comuns entram em cada rota: a página principal tem os dela e não pode levar o reset do Tailwind
import HitTracker from "@/components/HitTracker";
import NewsletterPulse from "@/components/newsletter/NewsletterPulse";
export const metadata = { title: "Painel | TV Sucesso" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <HitTracker />
        <NewsletterPulse />
      </body>
    </html>
  );
}
