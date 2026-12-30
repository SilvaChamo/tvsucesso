import { NextRequest, NextResponse } from 'next/server';
import { cleanText, guardForm } from '@/lib/antispam';
import { createClient } from '@/lib/base-dados';

export const dynamic = 'force-dynamic';

const TIPOS = ['Denúncia', 'Mensagem', 'Sugestão', 'Publicidade'];
const erro = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Chat do site: a mensagem entra nas Denúncias da produção */
export async function POST(req: NextRequest) {
  try {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const guard = await guardForm(req, b, 'denuncia');
    if (!guard.ok) return guard.silent ? NextResponse.json({ ok: true }) : erro(guard.error, guard.status);

    const tipo = String(b.topic);
    const mensagem = cleanText(b.message, 2000);
    const provincia = cleanText(b.province, 60);
    const distrito = cleanText(b.district, 80);
    const nome = b.is_anonymous ? '' : cleanText(b.sender_name, 120);
    if (!TIPOS.includes(tipo)) return erro('Pedido desconhecido');
    if (mensagem.length < 10) return erro('Escreva pelo menos 10 caracteres');
    if (!provincia || !distrito || (!b.is_anonymous && nome.length < 2)) return erro('Preencha os campos obrigatórios');

    const resumo = mensagem.replace(/\s+/g, ' ');
    const assunto = `${tipo === 'Denúncia' ? '' : `${tipo}: `}${resumo.length > 90 ? `${resumo.slice(0, 90)}…` : resumo}`;
    const { error } = await createClient().from('denuncias').insert({
      assunto,
      local: `${distrito}, ${provincia}`,
      contacto: [nome || 'Anónimo', cleanText(b.sender_contact, 160)].filter(Boolean).join(' · ').slice(0, 120),
      notas: mensagem,
      data: new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Maputo' }),
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[denuncias]', e);
    return erro('Não foi possível enviar. Tente mais tarde', 500);
  }
}
