/** Cabeçalho simples das páginas públicas de notícias */
export default function BannerInterior({ title, imagem }: { title?: React.ReactNode; imagem?: string; [k: string]: unknown }) {
  return (
    <header className="bg-[#1C2E5C] bg-cover bg-center text-white" style={imagem ? { backgroundImage: `url("${imagem}")`, height: "clamp(180px, 30vw, 360px)" } : undefined}>
      {title && <h1 className="mx-auto max-w-[1312px] px-4 py-8 text-2xl font-extrabold md:text-4xl">{title}</h1>}
    </header>
  );
}
