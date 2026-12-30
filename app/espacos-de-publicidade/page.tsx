import "../globals.css";
import type { Metadata } from 'next';
import Link from 'next/link';
import AdSpacesPopup from '@/components/newsletter/AdSpacesPopup';
import { loadAds } from '@/lib/newsletter-ads';

export const metadata: Metadata = { title: 'Espaços de publicidade | TV Sucesso' };
export const dynamic = 'force-dynamic';

/** Os espaços de publicidade: os da newsletter (por omissão) e, no botão do cabeçalho, os do site */
export default async function PublicidadePage({ searchParams }: { searchParams: { ver?: string } }) {
  const site = searchParams.ver === 'site';
  const { prices } = await loadAds();
  const link = (
    <Link href={site ? '/espacos-de-publicidade' : '/espacos-de-publicidade?ver=site'} className="flex h-9 items-center justify-center whitespace-nowrap rounded-md border border-neutral-300 bg-white px-4 text-[13px] text-[#1d2327] hover:text-[#1C2E5C]">
      {site ? 'Publicidade na newsletter' : 'Publicidade no site'}
    </Link>
  );
  return (
    <main className="min-h-screen bg-cream px-2 py-6 sm:px-4">
      <div className="mx-auto w-full max-w-[760px] shadow-sm">
        <AdSpacesPopup prices={prices} headerLink={link} view={site ? 'site' : 'newsletter'} />
      </div>
    </main>
  );
}
