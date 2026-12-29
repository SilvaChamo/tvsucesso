import "./arquivo.css";
import Entrada from "@/components/gestao/Entrada";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f0f1f3]">
      <Entrada className="arquivo">{children}</Entrada>
    </main>
  );
}
