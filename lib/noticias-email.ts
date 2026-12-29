import sanitizeHtml from 'sanitize-html';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { fetchNewsMails, mailConfigured, optimizeImage, type NewsMail } from '@/lib/redaccao-mail';
import { parseNewsDocx, plainText, type ParsedNews } from '@/lib/noticias-docx';
import { NETWORKS, configured, loadSettings, readRow, shareNews, writeRow } from '@/lib/social';
import { bucket } from '@/lib/jornal';
import { CATEGORIAS_BASE } from '@/lib/noticias-gestao';
import { slugificar } from '@/lib/category-palette';

/**
 * Notícias por e-mail: a redacção envia um Word no modelo fixo; cada notícia é criada no site.
 *  - com foto, remetente confirmado e sem dúvidas → publicada já, ou guardada como rascunho até à data pedida;
 *  - sem foto, ou com qualquer dúvida → fica pendente, para abrir, pôr a foto e publicar;
 *  - ao publicar, segue para as redes sociais ligadas.
 */

const SETTINGS_SLUG = 'noticias_email';
const LOG_SLUG = 'noticias_email_log';

export type EmailSettings = {
  /** Remetentes autorizados: um endereço completo ou «@dominio.com» */
  senders: string[];
  /** Só publica sozinho se o servidor de e-mail confirmar o remetente (SPF/DKIM) */
  requireVerified: boolean;
  share: boolean;
};
export type LogItem = { title: string; status: 'published' | 'scheduled' | 'pending' | 'erro'; note: string; slug?: string; when?: string };
export type LogEntry = { at: string; from: string; subject: string; items: LogItem[]; note?: string };
type Log = { done: string[]; entries: LogEntry[] };

export async function loadEmailSettings(): Promise<EmailSettings> {
  const row = await readRow<Partial<EmailSettings>>(SETTINGS_SLUG);
  return {
    senders: Array.isArray(row?.senders) ? row!.senders.map((s) => String(s).trim().toLowerCase()).filter(Boolean).slice(0, 30) : [],
    requireVerified: row?.requireVerified !== false,
    share: row?.share !== false,
  };
}

export async function saveEmailSettings(input: Partial<EmailSettings>): Promise<EmailSettings> {
  const cur = await loadEmailSettings();
  const senders = Array.isArray(input.senders)
    ? [...new Set(input.senders.map((s) => String(s).trim().toLowerCase()).filter((s) => /^(@[a-z0-9.-]+\.[a-z]{2,}|[^\s@]+@[a-z0-9.-]+\.[a-z]{2,})$/.test(s)))].slice(0, 30)
    : cur.senders;
  const next: EmailSettings = { senders, requireVerified: input.requireVerified ?? cur.requireVerified, share: input.share ?? cur.share };
  await writeRow(SETTINGS_SLUG, next);
  return next;
}

export async function loadEmailLog(): Promise<Log> {
  const row = await readRow<Partial<Log>>(LOG_SLUG);
  return { done: Array.isArray(row?.done) ? row!.done : [], entries: Array.isArray(row?.entries) ? row!.entries : [] };
}

const db = () => {
  const d = getSupabaseAdmin();
  if (!d) throw new Error('A base de dados não está configurada');
  return d;
};

const porExtenso = (iso: string) => new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Maputo' });
const maputo = (iso: string) => new Date(iso).toLocaleString('pt-PT', { timeZone: 'Africa/Maputo' });

async function uniqueSlug(base: string): Promise<string> {
  const { data, error } = await db().from('noticias').select('slug').like('slug', `${base}%`).limit(200);
  if (error) throw new Error(error.message);
  const taken = new Set((data ?? []).map((r) => String(r.slug)));
  if (!taken.has(base)) return base;
  for (let n = 2; n < 500; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
  return `${base}-${Date.now()}`;
}

/** Só a foto vai para o balde público; o Word nunca é guardado */
async function uploadPhoto(buf: Buffer, contentType: string, slug: string): Promise<string | null> {
  if (!/^image\/(jpe?g|png|webp)$/i.test(contentType)) return null;
  try {
    const packed = await optimizeImage(buf, contentType.toLowerCase());
    const name = `noticias/${slug}-${Math.random().toString(36).slice(2, 7)}.${packed.ext}`;
    const store = db().storage.from(bucket());
    const { error } = await store.upload(name, packed.buffer, { contentType: packed.contentType, upsert: false, cacheControl: '31536000' });
    return error ? null : store.getPublicUrl(name).data.publicUrl;
  } catch {
    return null;
  }
}

/** Partilha nas redes activas (ligadas e com chaves) uma notícia acabada de publicar */
async function shareEverywhere(slug: string): Promise<string> {
  try {
    const [s, ligadas] = await Promise.all([loadSettings(), configured()]);
    const wanted = NETWORKS.filter((n) => s[n] && ligadas[n]);
    if (!wanted.length) return '';
    const res = await shareNews(slug, wanted);
    const ok = res.filter((r) => r.status === 'ok').length;
    const bad = res.filter((r) => r.status === 'erro').length;
    return ok || bad ? `. Redes: ${ok} publicada(s)${bad ? `, ${bad} com erro` : ''}` : '';
  } catch {
    return '. Redes: falhou o envio';
  }
}

async function createOne(n: ParsedNews, mail: NewsMail, settings: EmailSettings): Promise<LogItem> {
  const title = n.title || '(sem título)';
  try {
    const problems = [...n.problems];
    if (!n.title || problems.some((p) => /Sem título|Sem texto/.test(p))) return { title, status: 'erro', note: `Não criada: ${problems.join('; ')}` };
    const guardadas = (await readRow<(string | { name: string })[]>('categorias'))?.map((c) => (typeof c === 'string' ? c : c.name)) ?? CATEGORIAS_BASE;
    const categoria = guardadas.find((c) => slugificar(c) === slugificar(n.category)) ?? n.category.trim();
    const slug = await uniqueSlug(slugificar(n.title).slice(0, 80) || 'noticia');

    let photoUrl: string | null = null;
    if (n.photo) photoUrl = await uploadPhoto(n.photo.buffer, n.photo.contentType, slug);
    else if (n.photoName) {
      const wanted = n.photoName.trim().toLowerCase();
      const file = mail.images.find((f) => f.filename.toLowerCase() === wanted) ?? mail.images.find((f) => f.filename.toLowerCase().startsWith(wanted.replace(/\.[a-z]+$/, '')));
      if (file) photoUrl = await uploadPhoto(file.buffer, file.contentType, slug);
      else problems.push(`A foto «${n.photoName}» não veio anexada ao e-mail`);
    }
    if (!photoUrl) problems.push('Sem foto');
    if (settings.requireVerified && !mail.verified) problems.push('Remetente não confirmado pelo servidor de e-mail (SPF/DKIM)');

    const later = n.when && Date.parse(n.when) > Date.now() ? n.when : null;
    const status = problems.length ? 'pending' : later ? 'scheduled' : 'published';
    const data = later && status === 'scheduled' ? later : new Date().toISOString();
    const excerpt = n.summary || plainText(n.html).slice(0, 200);
    const { error } = await db().from('noticias').insert({
      slug,
      title: n.title,
      excerpt,
      body: [sanitizeHtml(n.html) || excerpt],
      image: photoUrl || '/logo.jpg',
      categorias: categoria ? [categoria] : [],
      estado: status === 'published' ? 'publicado' : status === 'scheduled' ? 'rascunho' : 'revisao',
      published_at: data,
      date_label: porExtenso(data),
    });
    if (error) return { title, status: 'erro', note: `Não gravada: ${error.message}` };

    if (status === 'published') return { title, status, slug, note: `Publicada${settings.share ? await shareEverywhere(slug) : ''}` };
    if (status === 'scheduled') return { title, status, slug, when: later!, note: `Agendada para ${maputo(later!)}` };
    return { title, status, slug, note: `Pendente: ${problems.join('; ')}${n.when ? `. Data pedida: ${maputo(n.when)}` : ''}` };
  } catch (e) {
    return { title, status: 'erro', note: e instanceof Error ? e.message : 'Erro' };
  }
}

export type ProcessResult = { mails: number; created: number; pending: number; failed: number };

/** Lê os e-mails novos dos remetentes autorizados e cria as notícias dos Word. */
export async function processMailbox(max = 3): Promise<ProcessResult> {
  const settings = await loadEmailSettings();
  const result: ProcessResult = { mails: 0, created: 0, pending: 0, failed: 0 };
  if (!mailConfigured()) throw new Error('O e-mail ainda não está ligado ao servidor');
  if (!settings.senders.length) throw new Error('Guarde primeiro os remetentes autorizados');

  const log = await loadEmailLog();
  const mails = await fetchNewsMails(settings.senders, new Set(log.done), max);
  for (const mail of mails) {
    const entry: LogEntry = { at: new Date().toISOString(), from: mail.from, subject: mail.subject, items: [] };
    try {
      for (const doc of mail.docs) {
        const parsed = await parseNewsDocx(doc.buffer);
        if (!parsed.length) entry.items.push({ title: doc.filename, status: 'erro', note: 'Nenhuma notícia encontrada: o documento deve ter «Título:», «Categoria:», «Descrição:», «Foto:», «Data:» e «Texto:».' });
        for (const n of parsed) entry.items.push(await createOne(n, mail, settings));
      }
    } catch (e) {
      entry.note = e instanceof Error ? e.message : 'Erro ao ler o documento.';
    }
    result.mails += 1;
    for (const i of entry.items) {
      if (i.status === 'erro') result.failed += 1;
      else if (i.status === 'pending') result.pending += 1;
      else result.created += 1;
    }
    log.done = [...log.done, mail.key].slice(-300);
    log.entries = [entry, ...log.entries].slice(0, 40);
    await writeRow(LOG_SLUG, log);
  }
  return result;
}

/** Publica as agendadas cuja hora já chegou e que continuam em rascunho */
export async function publishDue(): Promise<number> {
  const log = await loadEmailLog();
  const settings = await loadEmailSettings();
  let published = 0;
  for (const item of log.entries.flatMap((e) => e.items)) {
    if (item.status !== 'scheduled' || !item.slug || !item.when || Date.parse(item.when) > Date.now()) continue;
    const { data, error } = await db().from('noticias').update({ estado: 'publicado' }).eq('slug', item.slug).eq('estado', 'rascunho').select('slug');
    if (error) throw new Error(error.message);
    item.status = 'published';
    item.note = 'Publicada';
    if (data?.length) {
      published += 1;
      if (settings.share) item.note += await shareEverywhere(item.slug);
    }
  }
  await writeRow(LOG_SLUG, log);
  return published;
}
