import "../globals.css";
import Link from "next/link";
import Newsletter from "@/components/newsletter/Newsletter";

export const metadata = { title: "Newsletter | TV Sucesso" };

export default function NewsletterPage() {
  return (
    <main className="min-h-screen bg-cream px-4 py-10">
      <div className="mx-auto max-w-md rounded-lg border border-navy-100 bg-white p-6">
        <h1 className="titulo-seccao mb-2 font-serif font-bold uppercase text-navy-900">Newsletter</h1>
        <Newsletter />
        <Link href="/" className="mt-4 inline-block text-xs font-semibold text-navy-900 hover:text-crimson">Voltar ao site</Link>
      </div>
    </main>
  );
}
