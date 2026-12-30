/**
 * O que os outros órgãos publicaram nas últimas 24 horas (copiado da busca de notícias do painel único).
 * Entra tudo como pendente, com a fonte: nada vai para o site sem revisão.
 */
import { createClient } from '@/lib/base-dados';
import { slugify } from '@/lib/cms';

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export const FEEDS: { url: string; label: string }[] = [
  { url: 'https://opais.co.mz/feed/', label: 'O País' },
  { url: 'https://jornalnoticias.co.mz/feed/', label: 'Jornal Notícias' },
  { url: 'https://cartamz.com/feed/', label: 'Carta de Moçambique' },
  { url: 'https://jornaldomingo.co.mz/feed/', label: 'Jornal Domingo' },
  { url: 'https://360mozambique.com/feed/', label: '360 Mozambique' },
];
const HORAS = 24;
const POR_FONTE = 5;

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&#8217;/g, "'").replace(/&#8216;/g, "'").replace(/&#8220;/g, '"').replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '-').replace(/&#8230;/g, '…').replace(/&nbsp;/g, ' ');
}

function extractTag(chunk: string, tag: string): string {
  const match = chunk.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!match) return '';
  return decodeHtmlEntities(match[1].replace('<![CDATA[', '').replace(']]>', '').trim());
}

export type RssItem = { title: string; link: string; pubDate: string; description: string; content: string };

/** Só segue redireccionamentos dentro do mesmo domínio: a fonte não pode mandar o servidor a outro endereço */
export async function pedir(url: string, ms: number): Promise<Response> {
  const fonte = host(url);
  let actual = url;
  for (let i = 0; fonte && i < 4; i++) {
    const res = await fetch(actual, { headers: { 'User-Agent': BROWSER_UA }, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(ms) });
    const destino = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
    if (!destino) return res;
    actual = new URL(destino, actual).toString();
    if (host(actual) !== fonte) break;
  }
  throw new Error(`Redireccionamento recusado para "${url}"`);
}

export async function fetchFeed(feedUrl: string): Promise<RssItem[]> {
  const res = await pedir(feedUrl, 15000);
  if (!res.ok) throw new Error(`Feed ${res.status} para "${feedUrl}"`);
  const xml = await res.text();
  const items: RssItem[] = [];
  for (const raw of xml.split('<item>').slice(1)) {
    const chunk = raw.split('</item>')[0];
    const title = extractTag(chunk, 'title');
    const link = extractTag(chunk, 'link');
    const pubDate = extractTag(chunk, 'pubDate');
    const description = extractTag(chunk, 'description').replace(/<[^>]+>/g, '').trim();
    const content = extractTag(chunk, 'content:encoded');
    if (title && link) items.push({ title, link, pubDate, description, content });
  }
  return items;
}

const CAIXA = /<(article|div|section)\b[^>]*class=["'][^"']*\b(?:entry-content|td-post-content|post-content|article-content|article-body|post-body)\b[^"']*["'][^>]*>/i;

/** O elemento que começa em `inicio`, até ao fecho que lhe corresponde */
function elemento(html: string, inicio: number, tag: string): string {
  const marcas = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  marcas.lastIndex = inicio;
  let fundo = 0;
  for (let m = marcas.exec(html); m; m = marcas.exec(html)) {
    fundo += m[1] ? -1 : 1;
    if (!fundo) return html.slice(inicio, m.index);
  }
  return html.slice(inicio);
}

/** Só os parágrafos do artigo: sem código, menus, formulários nem rodapé */
export function paragrafos(html: string): string[] {
  const limpo = html.replace(/<!--[\s\S]*?-->|<(script|style|noscript|template|svg|nav|header|footer|aside|form)\b[\s\S]*?<\/\1>/gi, '');
  const ler = (bloco: string) =>
    [...bloco.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
      .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim())
      .filter((p) => p.length > 40 && !/^(share|leia também|leia mais|related|publicidade|source:|fonte:|o (conteúdo|artigo|post) .+ (aparece|apareceu)|the post .+ appeared first)/i.test(p));
  const caixa = CAIXA.exec(limpo);
  if (caixa) return ler(elemento(limpo, caixa.index, caixa[1]));
  // Sem caixa conhecida: o <article> com mais texto (os outros são os «relacionados»)
  const artigos = [...limpo.matchAll(/<article\b/gi)].map((m) => ler(elemento(limpo, m.index, 'article')));
  const maior = artigos.sort((a, b) => b.join('').length - a.join('').length)[0];
  return maior?.length ? maior : ler(limpo);
}

/** Imagem principal (og:image) e parágrafos do artigo, tirados da página da fonte (sem IA, extracção directa). */
export async function fetchArticleContent(url: string): Promise<{ image: string | null; paragraphs: string[] }> {
  try {
    const res = await pedir(url, 10000);
    if (!res.ok) return { image: null, paragraphs: [] };
    const html = await res.text();
    const imageMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    const image = imageMatch ? decodeHtmlEntities(imageMatch[1]) : null;
    const paragraphs = paragrafos(html);
    return { image, paragraphs };
  } catch {
    return { image: null, paragraphs: [] };
  }
}

/** O texto que a própria fonte põe no feed é o mais limpo; sem ele (ou só com o resumo), lê-se a página */
export async function artigo(item: RssItem): Promise<{ image: string | null; paragraphs: string[] }> {
  const doFeed = paragrafos(item.content);
  const pagina = await fetchArticleContent(item.link);
  return { image: pagina.image, paragraphs: doFeed.join('').length >= 400 ? doFeed : pagina.paragraphs };
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const host = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.hostname.replace(/^www\./, '') : ''; } catch { return ''; } };
/** Só o que tem data e é das últimas 24 horas; a ligação tem de ser da própria fonte */
export const recente = (item: RssItem, feed: string, agora = Date.now()) => {
  const ts = new Date(item.pubDate).getTime();
  return ts > agora - HORAS * 3600 * 1000 && ts <= agora + 3600 * 1000 && host(item.link) !== '' && host(item.link) === host(feed);
};

export async function buscarNoticias(ensaio = false) {
  const base = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  // Também o lixo e o arquivo: o que foi apagado ou recusado não volta
  const { data: existentes, error } = await base.from('noticias').select('slug,title');
  if (error) throw new Error(error.message);
  const slugs = new Set((existentes ?? []).map((r) => String(r.slug)));
  const titulos = new Set((existentes ?? []).map((r) => norm(String(r.title ?? ''))));
  const fontes: Record<string, number | string> = {};
  let novas = 0;

  await Promise.all(FEEDS.map(async (feed) => {
    let itens: RssItem[];
    try {
      itens = await fetchFeed(feed.url);
    } catch {
      fontes[feed.label] = 'sem resposta';
      return;
    }
    let n = 0;
    for (const item of itens) {
      if (n >= POR_FONTE) break;
      const slug = slugify(item.title).slice(0, 120);
      const titulo = norm(item.title);
      if (!recente(item, feed.url) || !slug || slugs.has(slug) || titulos.has(titulo)) continue;
      slugs.add(slug);
      titulos.add(titulo);
      if (!ensaio) {
        const { image, paragraphs } = await artigo(item);
        const corpo = paragraphs.length ? paragraphs : [item.description || item.title];
        const quando = new Date(item.pubDate);
        const { error } = await base.from('noticias').insert({
          slug,
          title: item.title,
          excerpt: corpo[0].length > 160 ? `${corpo[0].slice(0, 157).trimEnd()}…` : corpo[0],
          body: [corpo.map((p) => `<p>${esc(p)}</p>`).join('') + `<p>Fonte: <a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">${esc(feed.label)}</a></p>`],
          image: image && host(image) ? image : '/studentes.jpg',
          estado: 'revisao',
          categorias: ['Últimas'],
          destaque: false,
          autor: feed.label,
          published_at: quando.toISOString(),
          date_label: quando.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }),
        });
        if (error) continue;
      }
      n++;
      novas++;
    }
    fontes[feed.label] = n;
  }));
  return { novas, fontes };
}
