import Link from 'next/link';

export default function Pagina({ children, larga }: { children: React.ReactNode; larga?: boolean }) {
  return (
    <main className="min-h-screen bg-cream px-4 py-10">
      <div className={`mx-auto space-y-5 ${larga ? 'max-w-3xl' : 'max-w-md'}`}>
        {children}
        <Link href="/" className="inline-block text-xs font-semibold text-navy-900 hover:text-crimson">Voltar ao site</Link>
      </div>
    </main>
  );
}
