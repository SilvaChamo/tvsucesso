import { NextRequest, NextResponse } from 'next/server';
import { cleanText, clientIp, guardForm, isEmail } from '@/lib/antispam';
import { tooManyAttempts } from '@/lib/rate-limit';
import { cifrar, confere, COOKIE, criarSessao, db, DURACAO } from '@/lib/leitores';

export const dynamic = 'force-dynamic';

// Para quem não tem conta custar o mesmo tempo que para quem tem
const SEM_CONTA = cifrar('sem-conta');

const erro = (error: string, status = 400) => NextResponse.json({ error }, { status });

function entrar(id: string) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, criarSessao(id), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DURACAO });
  return res;
}

/** Criar conta de leitor (modo «criar») ou entrar. Os e-mails não são confirmados: o site ainda não envia correio */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const email = cleanText(body.email, 254).toLowerCase();
    const senha = String(body.password || '');
    if (!isEmail(email) || senha.length < 8 || senha.length > 128) return erro('Indique um e-mail válido e uma senha de 8 caracteres ou mais');

    if (body.modo !== 'criar') {
      // Também por endereço de rede: cada tentativa gasta processador
      if (tooManyAttempts(`leitor-ip|${clientIp(req)}`, 30, 15 * 60 * 1000) || tooManyAttempts(`leitor|${email}`, 8, 15 * 60 * 1000)) return erro('Demasiadas tentativas. Aguarde alguns minutos e tente de novo', 429);
      const { data } = await db().from('leitores').select('id, senha').eq('email', email).maybeSingle();
      // Sem conta compara-se na mesma, para o tempo não revelar que e-mails existem
      const certa = confere(senha, data?.senha || SEM_CONTA);
      return data && certa ? entrar(data.id) : erro('E-mail ou senha errados', 401);
    }

    const guard = await guardForm(req, body, 'registo', { max: 5, windowMs: 30 * 60 * 1000 });
    if (!guard.ok) return guard.silent ? NextResponse.json({ ok: true }) : erro(guard.error, guard.status);
    const nome = cleanText(body.name, 80);
    if (!nome) return erro('Indique o seu nome');
    const { data, error } = await db().from('leitores').insert({ email, nome, senha: cifrar(senha) }).select('id').single();
    if (error?.code === '23505') return erro('Não foi possível criar a conta com este e-mail. Se já a tem, entre', 409);
    if (error) throw error;
    return entrar(data.id);
  } catch (e) {
    console.error('[leitores]', e);
    return erro('Não foi possível. Tente mais tarde', 500);
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
