'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, CircleAlert, CircleSlash, ExternalLink, Eye, EyeOff, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { CarregandoTexto } from '@/components/Carregando';
import { emissaoAgora, proximaEmissao } from '@/lib/grelha';

type Programa = { nome: string; horario: string; imagem?: string };

const DO_JORNAL = 'da TV Sucesso';
const O_JORNAL = 'a TV Sucesso';
const PELO_JORNAL = 'pela TV Sucesso';
const SITE_ID = 'tvsucesso.co.mz';

type Share = 'facebook' | 'reels' | 'instagram' | 'linkedin';
/** Redes sem cartão próprio: só se publica nelas pela Metricool. */
const SO_METRICOOL = { twitter: 'X (Twitter)', threads: 'Threads', bluesky: 'Bluesky' };
type SoMetricool = keyof typeof SO_METRICOOL;
type KeyName = 'metaPageId' | 'metaPageToken' | 'metaIgId' | 'linkedinOrgId' | 'linkedinToken' | 'metricoolToken' | 'metricoolUserId' | 'metricoolBlogId';
type KeyState = 'painel' | 'servidor' | 'em-falta';
type Conn = { network: 'facebook' | 'instagram' | 'linkedin'; state: 'ligado' | 'erro' | 'sem-chaves'; detail: string };
type Custom = { id: string; name: string; url: string };
type Data = {
  settings: Record<Share | SoMetricool, boolean>;
  profiles: Record<string, string> & { custom?: Custom[] };
  configured: Record<Share, boolean>;
  keys: Record<KeyName, KeyState>;
  connection: Conn[] | null;
  metricool: { configured: boolean; networks: string[]; error: string | null; off: boolean };
};

type Campo = { id: string; label: string; ajuda?: string; tipo: 'perfil' | 'chave'; segredo?: boolean };
type Guia = { titulo: string; links: { texto: string; href: string }[]; passos: string[] };
type Cartao = {
  id: string;
  nome: string;
  texto: string;
  /** Rede que publica notícias (o interruptor guarda logo); sem isto o cartão só regista o endereço do perfil. */
  partilha?: Share;
  liga?: 'facebook' | 'instagram' | 'linkedin';
  nota?: string;
  /** Passo a passo para obter os dados de ligação, com as páginas para onde ir. */
  guia?: Guia;
  campos: Campo[];
  exemplo: string;
};

/** Abre e fecha a deslizar (altura e transparência), sem piscar; fechado, o conteúdo não se pode focar nem ler. */
function Desliza({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      aria-hidden={!open}
      {...(open ? {} : ({ inert: '' } as object))}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** Interruptor redondo: a bola corre por dentro. */
function Interruptor({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${on ? 'bg-[var(--cor-principal)]' : 'bg-[#c3c4c7]'}`}
    >
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}

const CARTOES: Cartao[] = [
  {
    id: 'facebook', nome: 'Facebook (Página)', partilha: 'facebook', liga: 'facebook', exemplo: `https://www.facebook.com/${SITE_ID}`,
    texto: `Publica na Página ${DO_JORNAL} a foto da notícia com o título, o resumo e o link`,
    guia: {
      titulo: 'Como obter o ID e o token da Página do Facebook',
      links: [
        { texto: 'Criar a app na Meta', href: 'https://developers.facebook.com/apps' },
        { texto: 'Explorador da API do Graph', href: 'https://developers.facebook.com/tools/explorer' },
        { texto: 'Prolongar o token', href: 'https://developers.facebook.com/tools/debug/accesstoken' },
      ],
      passos: [
        `Entre com a conta que administra a Página ${DO_JORNAL} em developers.facebook.com, abra Minhas apps e carregue em Criar app (tipo Negócios). Se já tem uma app, use essa`,
        'Abra o Explorador da API do Graph, escolha a sua app e, em Permissões, junte: pages_manage_posts, pages_read_engagement, pages_show_list e instagram_content_publish. Carregue em Gerar token de acesso e aceite',
        'Abra Prolongar o token, cole o token e carregue em Depurar e depois em Prolongar token de acesso. Copie o token novo',
        `Volte ao Explorador, cole o token prolongado no campo Token de acesso, escreva me/accounts e carregue em Enviar. Na resposta, procure a Página ${DO_JORNAL}: o id é o ID da Página e o access_token é o Token de acesso da Página (este não expira)`,
        'Cole os dois valores nos campos abaixo e carregue em Guardar. Depois carregue em Verificar ligação: deve aparecer o nome da Página',
      ],
    },
    campos: [
      { id: 'facebook', label: 'Link da Página', tipo: 'perfil' },
      { id: 'metaPageId', label: 'ID da Página', ajuda: 'Passo 4 do guia acima: o id da Página, na resposta de me/accounts', tipo: 'chave' },
      { id: 'metaPageToken', label: 'Token de acesso da Página', ajuda: 'Passo 4 do guia acima: o access_token da Página, na resposta de me/accounts', tipo: 'chave', segredo: true },
    ],
  },
  {
    id: 'reels', nome: 'Facebook Reels', partilha: 'reels', exemplo: '',
    texto: 'Publica também nos Reels quando a notícia tem um vídeo MP4 no texto; com a partilha automática activa na Página, o Facebook envia o Reel ao Instagram ao mesmo tempo. Sem vídeo, só segue a publicação com foto',
    nota: 'Usa a mesma ligação da Página do Facebook: não precisa de mais dados',
    campos: [],
  },
  {
    id: 'instagram', nome: 'Instagram', partilha: 'instagram', liga: 'instagram', exemplo: `https://www.instagram.com/${SITE_ID}`,
    texto: 'Publica a foto da notícia com título e resumo na legenda. O Instagram não aceita links: o endereço fica no perfil',
    nota: 'Usa a ligação do Facebook: a conta Instagram Business ligada à Página é encontrada sozinha. O ID só é preciso se a Página tiver mais do que uma conta',
    campos: [
      { id: 'instagram', label: 'Link do perfil', tipo: 'perfil' },
      { id: 'metaIgId', label: 'ID da conta Instagram (opcional)', tipo: 'chave' },
    ],
  },
  {
    id: 'linkedin', nome: 'LinkedIn (Página)', partilha: 'linkedin', liga: 'linkedin', exemplo: `https://www.linkedin.com/company/${SITE_ID}`,
    texto: `Publica na Página ${DO_JORNAL} no LinkedIn o título, o resumo, a foto e o link da notícia`,
    guia: {
      titulo: 'Como obter o ID e o token da Página do LinkedIn',
      links: [
        { texto: 'Criar a app no LinkedIn', href: 'https://www.linkedin.com/developers/apps' },
        { texto: 'Gerar o token', href: 'https://www.linkedin.com/developers/tools/oauth/token-generator' },
      ],
      passos: [
        `Entre com a conta que administra a Página ${DO_JORNAL} no LinkedIn, abra Criar app e escolha a Página da empresa como dona da app`,
        'Na app, abra o separador Produtos e peça acesso à Community Management API. O LinkedIn precisa de aprovar o pedido, o que pode demorar alguns dias',
        'Com o acesso aprovado, abra Gerar o token, escolha a sua app, marque a permissão w_organization_social e carregue em Pedir token de acesso. Copie o token (dura cerca de 60 dias: depois é preciso gerar outro)',
        'O ID da Página é o número que aparece no endereço da sua Página no LinkedIn, em linkedin.com/company/NÚMERO',
        'Cole o ID e o token nos campos abaixo e carregue em Guardar. Depois carregue em Verificar ligação: deve aparecer o nome da Página',
      ],
    },
    campos: [
      { id: 'linkedin', label: 'Link da Página', tipo: 'perfil' },
      { id: 'linkedinOrgId', label: 'ID da Página (número)', ajuda: 'Passo 4 do guia acima: o número no endereço da Página', tipo: 'chave' },
      { id: 'linkedinToken', label: 'Token de acesso', ajuda: 'Passo 3 do guia acima: o token gerado com a permissão w_organization_social', tipo: 'chave', segredo: true },
    ],
  },
  { id: 'youtube', nome: 'YouTube', texto: `Rede usada ${PELO_JORNAL} (só regista o endereço)`, exemplo: `https://www.youtube.com/@EscolaSuperiordeJornalismo`, campos: [{ id: 'youtube', label: 'Link do canal', tipo: 'perfil' }] },
  { id: 'x', nome: 'X (Twitter)', texto: `Rede usada ${PELO_JORNAL} (só regista o endereço)`, exemplo: `https://x.com/${SITE_ID}`, campos: [{ id: 'x', label: 'Link do perfil', tipo: 'perfil' }] },
  { id: 'tiktok', nome: 'TikTok', texto: `Rede usada ${PELO_JORNAL} (só regista o endereço)`, exemplo: `https://www.tiktok.com/@${SITE_ID}`, campos: [{ id: 'tiktok', label: 'Link do perfil', tipo: 'perfil' }] },
  { id: 'whatsapp', nome: 'WhatsApp (canal)', texto: `Rede usada ${PELO_JORNAL} (só regista o endereço)`, exemplo: 'https://whatsapp.com/channel/…', campos: [{ id: 'whatsapp', label: 'Link do canal', tipo: 'perfil' }] },
];

const EXTRAS = ['youtube', 'x', 'tiktok', 'whatsapp'];

const EMISSAO = 'https://tvsucesso.co.mz/assistir-ao-vivo/';
const milhares = (n: number) => n.toLocaleString('pt-PT', { useGrouping: 'always' } as object);

// shortcut: números de exemplo (rede, seguidores, gostos, comentários, partilhas, alcance); passam a reais quando as redes forem ligadas
const RELATORIO: [string, ...number[]][] = [
  ['Facebook', 48200, 12600, 1320, 910, 86400],
  ['Instagram', 21500, 9800, 740, 380, 41200],
  ['YouTube', 15300, 5400, 620, 290, 33800],
  ['TikTok', 12900, 14200, 880, 1150, 57600],
  ['LinkedIn', 3100, 420, 65, 48, 5200],
  ['X (Twitter)', 2700, 310, 90, 120, 4600],
  ['WhatsApp (canal)', 6400, 530, 0, 210, 6100],
];
const inputCls = 'h-9 w-full border border-[#8c8f94] bg-white px-4 text-[13px] focus:border-[var(--cor-principal)] focus:outline-none';

// Cópia das Redes sociais do painel dos jornais
/** Redes sociais da TV Sucesso: em cada cartão, o interruptor liga a rede e mostra o link e os dados de ligação. Os segredos ficam cifrados no servidor. */
export default function RedesSociais() {
  const [data, setData] = useState<Data | null>(null);
  const [aba, setAba] = useState<'relatorio' | 'noar' | 'ligacoes'>('noar');
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  // O que se escreve nos campos (as chaves nunca voltam do servidor: em branco = manter).
  const [perfis, setPerfis] = useState<Record<string, string>>({});
  const [chaves, setChaves] = useState<Record<string, string>>({});
  const [extras, setExtras] = useState<Record<string, boolean>>({});
  const [custom, setCustom] = useState<Custom[]>([]);
  const [customLoaded, setCustomLoaded] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [vistas, setVistas] = useState<Record<string, boolean>>({});

  // Programa no ar (hora de Maputo): cada rede abre para mostrar quem o está a ver
  const [programas, setProgramas] = useState<Programa[]>([]);
  useEffect(() => {
    fetch('/api/programas', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => setProgramas(d?.programas ?? [])).catch(() => {});
  }, []);
  // De 30 em 30 segundos: quando um programa acaba, o seguinte passa sozinho para o cabeçalho
  const [, setRelogio] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRelogio((n) => n + 1), 30000);
    return () => clearInterval(id);
  }, []);
  const agora = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Maputo' }));
  const noAr = emissaoAgora(programas, agora).no;
  const proximos = programas
    .map((p) => ({ p, e: proximaEmissao(p.horario, agora) }))
    .flatMap(({ p, e }) => (e && !e.noAr ? [{ p, e }] : []))
    .sort((a, b) => a.e.ordem - b.e.ordem)
    .slice(0, 8);
  const quando = (d: Date) => {
    if (d.toDateString() === agora.toDateString()) return 'Hoje';
    const dia = d.toLocaleDateString('pt-PT', { weekday: 'long' });
    return dia[0].toUpperCase() + dia.slice(1);
  };

  // O painel carrega esta página escondida: o vídeo só existe enquanto ela está à vista, para não correr em fundo
  const [visivel, setVisivel] = useState(false);
  const [tocar, setTocar] = useState(false);
  useEffect(() => { if (!visivel) setTocar(false); }, [visivel]);
  const capa = programas.find((p) => p.nome === noAr?.nome)?.imagem;
  useEffect(() => {
    const ver = () => setVisivel(!window.frameElement || window.frameElement.getClientRects().length > 0);
    ver();
    const id = setInterval(ver, 1000);
    return () => clearInterval(id);
  }, []);
  // shortcut: pessoas de exemplo; passam a reais quando as redes forem ligadas. O WhatsApp (canal) não transmite
  const aoVivo = RELATORIO.filter(([rede]) => !rede.startsWith('WhatsApp')).map(([rede, seguidores]) => ({
    rede,
    id: rede.split(' ')[0].toLowerCase(),
    ligadas: Math.round((seguidores as number) * 0.026),
  }));

  const totalLigadas = aoVivo.reduce((t, r) => t + r.ligadas, 0);

  const load = useCallback(async (check: boolean) => {
    setChecking(check);
    try {
      const res = await fetch(`/api/redes-sociais${check ? '?check=1' : ''}`, { credentials: 'include', cache: 'no-store' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro ao carregar as redes sociais');
      setData((prev) => ({ ...d, connection: check ? d.connection : prev?.connection ?? null }));
      setPerfis((cur) => (Object.keys(cur).length ? cur : d.profiles || {}));
      if (!customLoaded) { setCustom(Array.isArray(d.profiles?.custom) ? d.profiles.custom : []); setCustomLoaded(true); }
      setExtras((cur) => (Object.keys(cur).length ? cur : Object.fromEntries(EXTRAS.map((k) => [k, Boolean(d.profiles?.[k])]))));
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err instanceof Error ? err.message : 'Erro ao carregar as redes sociais' });
    } finally {
      setChecking(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Primeiro os cartões; a verificação das ligações, que é demorada, vem depois
  useEffect(() => { load(false).then(() => load(true)); }, [load]);

  // Guia de activação: aberto por defeito enquanto a rede não está ligada; depois, o que o utilizador escolher.
  const [guias, setGuias] = useState<Record<string, boolean>>({});
  const guiaAberto = (c: Cartao) => guias[c.id] ?? (c.partilha ? !data?.configured[c.partilha] : c.id === 'metricool' && !data?.metricool.configured);
  // Metricool com os dados guardados: o interruptor liga ou desliga a partilha; sem dados, só abre o cartão.
  const ligado = (c: Cartao) => {
    if (c.partilha) return !!data?.settings[c.partilha];
    if (c.id === 'metricool' && data?.metricool.configured) return !data.metricool.off;
    return !!extras[c.id];
  };

  const guardar = async (c: Cartao, opts: { limpar?: boolean } = {}) => {
    setBusy(c.id);
    setMsg(null);
    try {
      const profiles: Record<string, string> = {};
      const keys: Record<string, string> = {};
      for (const f of c.campos) {
        if (f.tipo === 'perfil') profiles[f.id] = opts.limpar ? '' : perfis[f.id] || '';
        else if (chaves[f.id]?.trim()) keys[f.id] = chaves[f.id].trim();
      }
      const res = await fetch('/api/redes-sociais', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profiles, keys }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro ao guardar');
      setPerfis((cur) => ({ ...cur, ...d.profiles }));
      setChaves((cur) => Object.fromEntries(Object.entries(cur).filter(([k]) => !(k in keys))));
      setMsg({ tipo: 'ok', texto: `${c.nome}: guardado` });
      await load(true);
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err instanceof Error ? err.message : 'Erro ao guardar' });
    } finally {
      setBusy(null);
    }
  };

  const guardarOutras = async () => {
    setBusy('custom');
    setMsg(null);
    try {
      const res = await fetch('/api/redes-sociais', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profiles: { custom } }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro ao guardar');
      setCustom(d.profiles.custom || []);
      setMsg({ tipo: 'ok', texto: 'Outras redes: guardado' });
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err instanceof Error ? err.message : 'Erro ao guardar' });
    } finally {
      setBusy(null);
    }
  };

  const alternar = async (c: Cartao, on: boolean) => {
    if (!data) return;
    setMsg(null);
    if (c.partilha) return alternarRede(c.partilha, on);
    if (c.id === 'metricool' && data.metricool.configured) return alternarRede('metricool', on);
    setExtras({ ...extras, [c.id]: on });
    if (!on && perfis[c.id]) { setPerfis({ ...perfis, [c.id]: '' }); await guardar(c, { limpar: true }); }
  };

  // O interruptor muda logo no ecrã e grava; se a gravação falhar, volta atrás.
  const alternarRede = async (rede: Share | SoMetricool | 'metricool', on: boolean) => {
    if (!data) return;
    setMsg(null);
    const antes = data;
    setData(rede === 'metricool' ? { ...data, metricool: { ...data.metricool, off: !on } } : { ...data, settings: { ...data.settings, [rede]: on } });
    try {
      const res = await fetch('/api/redes-sociais', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [rede]: on }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro ao guardar');
      // A Metricool muda o que está ligado nos outros cartões: lê-se tudo de novo.
      if (rede === 'metricool') await load(true);
      else setData((cur) => (cur ? { ...cur, settings: d.settings } : cur));
    } catch (err) {
      setData(antes);
      setMsg({ tipo: 'erro', texto: err instanceof Error ? err.message : 'Erro ao guardar' });
    }
  };

  if (!data) {
    return msg ? <p className="text-[13px] text-[#d63638]">{msg.texto}</p> : <CarregandoTexto texto="" />;
  }

  const estadoLigacao = (c: Cartao) => {
    if (c.id === 'metricool') {
      const m = data.metricool;
      if (!m.configured) return <><CircleSlash className="mt-px h-3.5 w-3.5 shrink-0 text-[#646970]" /><span className="text-[#646970]">Sem ligação: faltam os três dados abaixo</span></>;
      if (m.error) return <><CircleAlert className="mt-px h-3.5 w-3.5 shrink-0 text-[#d63638]" /><span className="text-[#d63638]">Erro na ligação: {m.error}</span></>;
      const redes = m.networks.map((n) => CARTOES.find((x) => x.partilha === n)?.nome ?? SO_METRICOOL[n as SoMetricool]);
      return <><CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-[var(--cor-principal)]" /><span className="text-[var(--cor-escura)]">{redes.length ? `Ligado. Redes: ${redes.join(', ')}` : 'Ligado, ainda sem redes: ligue-as em app.metricool.com'}</span></>;
    }
    if (!c.partilha) return null;
    const conn = c.liga ? data.connection?.find((x) => x.network === c.liga) : undefined;
    if (!data.configured[c.partilha]) return <><CircleSlash className="mt-px h-3.5 w-3.5 shrink-0 text-[#646970]" /><span className="text-[#646970]">Sem ligação: faltam os dados de ligação</span></>;
    if (c.id === 'reels') return <><CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-[var(--cor-principal)]" /><span className="text-[var(--cor-escura)]">Dados da Página definidos</span></>;
    if (!conn) return <span className="text-[#646970]">{checking ? 'A verificar a ligação…' : 'Ligação por verificar'}</span>;
    return conn.state === 'ligado'
      ? <><CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-[var(--cor-principal)]" /><span className="text-[var(--cor-escura)]">Ligado. {conn.detail}</span></>
      : <><CircleAlert className="mt-px h-3.5 w-3.5 shrink-0 text-[#d63638]" /><span className="text-[#d63638]">Erro na ligação: {conn.detail}</span></>;
  };

  const origem = (s: KeyState) => (s === 'painel' ? 'definido' : s === 'servidor' ? 'definido no servidor' : 'em falta');

  return (
    <div className="ec-admin text-[#2c3338]">
      {/* Separadores em forma de pasta, como o Silva desenhou, com o botão na mesma linha */}
      <div className="-mx-3 -mt-3 mb-[18px] flex items-stretch bg-white pt-3 md:-mx-[18px] md:-mt-[18px] md:pt-[18px]">
        <span aria-hidden="true" className="w-3 shrink-0 border-b border-[#ccd0d4] md:w-[18px]" />
        <div role="tablist" className="flex">
          {(['noar', 'relatorio', 'ligacoes'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={aba === t} onClick={() => setAba(t)} className={`aba-tab self-end !no-underline flex items-center justify-center whitespace-nowrap rounded-t-md border text-sm max-sm:text-[12px] ${t === 'relatorio' ? 'px-3 max-sm:px-2' : 'px-5 max-sm:px-2'} ${aba === t ? 'border-[#ccd0d4] border-b-transparent font-semibold text-[color:var(--cor-escura)]' : 'border-transparent border-b-[#ccd0d4] text-[#50575e]'}`}>
              {{ relatorio: 'Relatório', noar: 'No ar', ligacoes: 'Ligações' }[t]}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 items-end justify-end border-b border-[#ccd0d4] pl-2 pr-3 md:pr-[18px]">
          <button onClick={() => load(true)} disabled={checking} aria-label="Verificar ligação" title="Verificar ligação" className={`mb-[3px] shrink-0 ${aba === 'ligacoes' ? 'flex' : 'hidden'} h-7 items-center gap-1.5 border border-[var(--cor-principal)] px-4 max-sm:px-2 text-[13px] font-medium text-[var(--cor-principal)] hover:bg-[#f6f7f7] disabled:opacity-50`}>
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} /> <span className="max-sm:hidden">Verificar ligação</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className={`mb-4 border px-4 py-2 text-[13px] ${msg.tipo === 'ok' ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'}`}>{msg.texto}</div>
      )}

      {aba === 'noar' ? (
        <div className="no-ar">
          {noAr && (
            // Programa no ar, com o aspecto do popup do programa; cada rede abre a emissão nessa rede
            <div className="cartao mb-[18px] grid overflow-hidden rounded-lg bg-[#141414] !text-white md:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
              <div className="flex min-w-0 items-center bg-black">
                {/* O vídeo vem directamente do Kick (o mesmo leitor do site): não passa pelo nosso servidor */}
                <div className="aspect-video w-full">
                  {/* Primeiro a imagem do programa, à espera do play; o leitor só entra ao carregar */}
                  {visivel && (tocar ? (
                    <iframe src="https://player.kick.com/TvSucesso?autoplay=true" title="Tv Sucesso em directo" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full border-0" />
                  ) : (
                    <button type="button" onClick={() => setTocar(true)} aria-label={`Ver ${noAr.nome} em directo`} className="group relative block h-full w-full overflow-hidden !rounded-none">
                      {capa && <img src={capa} alt="" className="h-full w-full object-cover" />}
                      <span className="absolute inset-0 bg-[#1c2e5c]/55 transition-colors group-hover:bg-[#1c2e5c]/35" />
                      {/* O mesmo play dos cartões de programa do site */}
                      <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-white/85 bg-[rgba(11,17,30,.8)] pl-[3px] text-white transition-colors group-hover:border-[#1877f2] group-hover:bg-[#1877f2]">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5 p-3">
                <div className="mb-1 px-1">
                  <p className="text-[clamp(16px,2vw,22px)] font-extrabold uppercase leading-tight !text-white">{noAr.nome}</p>
                  <p className="mt-1 text-[12px] font-semibold !text-[#e5e7eb]">No ar: até {noAr.ate}</p>
                  <p className="-mx-1 mt-2 flex items-center justify-between border-t border-white/20 px-4 pt-2 text-[12px] !text-[#d1d5db]">
                    <span className="uppercase">Pessoas ligadas</span> <strong className="text-[18px] font-bold text-[#e5a93c]">{milhares(totalLigadas)}</strong>
                  </p>
                </div>
                {aoVivo.map((r) => (
                  <a key={r.rede} href={data.profiles[r.id] || EMISSAO} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center justify-between gap-3 whitespace-nowrap rounded-md bg-white/10 px-4 text-[13px] font-semibold !text-white hover:bg-white/20">
                    {r.rede}
                    <span className="!text-[#e5a93c]">{milhares(r.ligadas)}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
          {!noAr && <p className="mb-[18px] text-[13px] text-[#50575e]">Nenhum programa no ar agora</p>}
          <p className="mb-2 text-[15px] font-bold text-[#1d2327]">A seguir</p>
          <div className="entra-itens grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {proximos.map(({ p, e }) => (
              <div key={p.nome + e.ordem} className="cartao overflow-hidden rounded-lg border border-[#ccd0d4] bg-white">
                <div className="capa-cartao aspect-video bg-[#1b2234]">{p.imagem && <img src={p.imagem} alt="" loading="lazy" className="h-full w-full object-cover" />}</div>
                <div className="px-3 py-2">
                  <p className="truncate text-[13px] font-bold text-[#1d2327]" title={p.nome}>{p.nome}</p>
                  <p className="text-[12px] text-[#646970]">{quando(e.data)}, {e.horas}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-[#646970]">Números de exemplo até as redes serem ligadas</p>
        </div>
      ) : aba === 'relatorio' ? (
        <>
          <div className="cartao overflow-x-auto border border-[#ccd0d4] bg-white">
            <table className="w-full border-collapse text-[13px] text-[#1d2327]">
              <thead>
                <tr className="whitespace-nowrap border-b border-[#ccd0d4] bg-[#f6f7f7] text-[15px]">
                  {['Rede', 'Seguidores', 'Gostos', 'Comentários', 'Partilhas', 'Alcance'].map((t, i) => (
                    <th key={t} className={`px-4 py-3 ${i ? 'text-right' : 'text-left'}`}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RELATORIO.map(([rede, ...n]) => (
                  <tr key={rede} className="whitespace-nowrap even:bg-[#f6f7f9]">
                    <td className="px-4 py-2.5 font-semibold">{rede}</td>
                    {n.map((v, i) => <td key={i} className="px-4 py-2.5 text-right">{v.toLocaleString('pt-PT')}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] text-[#646970]">Números de exemplo até as redes serem ligadas</p>
        </>
      ) : (
        <>
      <div className="divide-y divide-[#ccd0d4] cartao-redes overflow-hidden border border-[#ccd0d4] bg-white">
        {CARTOES.map((c) => {
          const on = ligado(c);
          return (
            <div key={c.id} className="p-4">
              <div className="flex items-start gap-3">
                <Interruptor on={on} label={`Ligar ${c.nome}`} onClick={() => alternar(c, !on)} />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#1d2327]">{c.nome}</p>
                  <p className="mt-0.5 text-[13px] leading-5 text-[#50575e]">{c.texto}</p>
                  {(c.partilha || c.id === 'metricool') && <Desliza open={on}><p className="mt-1.5 flex items-start gap-1.5 text-[12px]">{estadoLigacao(c)}</p></Desliza>}
                </div>
              </div>

              {(c.nota || c.guia || c.campos.length > 0) && (
                <Desliza open={on}>
                <div className="mt-3 space-y-3 border-t border-[#f0f0f1] pt-3 sm:ml-14">
                  {c.nota && <p className="text-[12px] leading-5 text-[#646970]">{c.nota}</p>}
                  {c.id === 'metricool' && (Object.keys(SO_METRICOOL) as SoMetricool[]).filter((n) => data.metricool.networks.includes(n)).map((n) => (
                    <div key={n} className="flex items-center gap-3 whitespace-nowrap text-[13px] font-medium text-[#1d2327]">
                      <Interruptor on={data.settings[n]} label={`Partilhar no ${SO_METRICOOL[n]}`} onClick={() => alternarRede(n, !data.settings[n])} />
                      {SO_METRICOOL[n]}
                    </div>
                  ))}
                  {c.guia && (
                    <div className="cartao border border-[#ccd0d4] bg-[#f6f7f7] text-[13px] leading-6 text-[#2c3338]">
                      <button type="button" aria-expanded={guiaAberto(c)} onClick={() => setGuias({ ...guias, [c.id]: !guiaAberto(c) })} className="flex w-full items-center justify-between gap-2 p-3 text-left font-medium text-[#1d2327]">
                        {c.guia.titulo}
                        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${guiaAberto(c) ? 'rotate-180' : ''}`} />
                      </button>
                      <Desliza open={guiaAberto(c)}>
                        <div className="px-3 pb-3">
                          <div className="flex flex-wrap gap-2">
                            {c.guia.links.map((l) => (
                              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="flex h-9 items-center gap-1.5 border border-[var(--cor-principal)] bg-white px-4 text-[13px] font-medium text-[var(--cor-principal)] hover:bg-[#f6f7f7]">
                                <ExternalLink className="h-4 w-4" /> {l.texto}
                              </a>
                            ))}
                          </div>
                          <ol className="mt-3 list-decimal space-y-2 pl-5">
                            {c.guia.passos.map((p) => <li key={p}>{p}</li>)}
                          </ol>
                        </div>
                      </Desliza>
                    </div>
                  )}
                  {c.campos.map((f) => (
                    <label key={f.id} className="block">
                      <span className="mb-1 flex flex-wrap items-center gap-x-2 text-[13px] font-medium text-[#1d2327]">
                        {f.label}
                        {f.tipo === 'chave' && <span className={`text-[12px] font-normal ${data.keys[f.id as KeyName] === 'em-falta' ? 'text-[#646970]' : 'text-[var(--cor-escura)]'}`}>({origem(data.keys[f.id as KeyName])})</span>}
                      </span>
                      <span className="flex items-center gap-2">
                        {f.segredo ? (
                          <span className="flex min-w-0 flex-1">
                            <input
                              type={vistas[f.id] ? 'text' : 'password'}
                              autoComplete="off"
                              value={chaves[f.id] || ''}
                              placeholder={data.keys[f.id as KeyName] !== 'em-falta' ? 'Deixe em branco para manter' : ''}
                              onChange={(e) => setChaves({ ...chaves, [f.id]: e.target.value })}
                              className={inputCls}
                            />
                            <button type="button" aria-label={vistas[f.id] ? 'Esconder' : 'Mostrar'} onClick={() => setVistas({ ...vistas, [f.id]: !vistas[f.id] })} className="flex h-9 w-9 shrink-0 items-center justify-center border border-l-0 border-[#8c8f94] text-[#50575e]">
                              {vistas[f.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </span>
                        ) : (
                          <input
                            type={f.tipo === 'perfil' ? 'url' : 'text'}
                            autoComplete="off"
                            value={f.tipo === 'perfil' ? perfis[f.id] || '' : chaves[f.id] || ''}
                            placeholder={f.tipo === 'perfil' ? c.exemplo : data.keys[f.id as KeyName] !== 'em-falta' ? 'Deixe em branco para manter' : ''}
                            onChange={(e) => (f.tipo === 'perfil' ? setPerfis({ ...perfis, [f.id]: e.target.value }) : setChaves({ ...chaves, [f.id]: e.target.value }))}
                            className={inputCls}
                          />
                        )}
                        {f.tipo === 'perfil' && perfis[f.id] && (
                          <a href={perfis[f.id]} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${c.nome}`} className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--cor-principal)] text-[var(--cor-principal)] hover:bg-[#f6f7f7]">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </span>
                      {f.ajuda && <span className="mt-1 block text-[12px] text-[#646970]">{f.ajuda}</span>}
                    </label>
                  ))}
                  {c.campos.length > 0 && (
                    <div className="flex justify-end">
                      <button onClick={() => guardar(c)} disabled={busy === c.id} className="flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-5 text-[13px] font-medium text-white hover:bg-[var(--cor-escura)] disabled:opacity-50">
                        <Save className="h-4 w-4" /> {busy === c.id ? 'A guardar…' : 'Guardar'}
                      </button>
                    </div>
                  )}
                </div>
                </Desliza>
              )}
            </div>
          );
        })}
      </div>
      {/* Redes acrescentadas à mão: aparecem no cabeçalho do site junto com as outras */}
      <div className="cartao mt-4 border border-[#ccd0d4] bg-white p-4">
        <p className="text-[14px] font-semibold text-[#1d2327]">Outras redes</p>
        <p className="mt-0.5 text-[13px] leading-5 text-[#50575e]">Acrescente qualquer outra rede ou página que {O_JORNAL} use</p>
        <div className="mt-3 space-y-2">
          {custom.map((c, i) => (
            <div key={c.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input value={c.name} placeholder="Nome (ex.: Telegram)" maxLength={40} onChange={(e) => setCustom(custom.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} className={`${inputCls} sm:w-44 sm:shrink-0`} />
              <input type="url" value={c.url} placeholder="https://…" onChange={(e) => setCustom(custom.map((x, k) => (k === i ? { ...x, url: e.target.value } : x)))} className={inputCls} />
              <button type="button" aria-label={`Remover ${c.name || 'rede'}`} onClick={() => setCustom(custom.filter((_, k) => k !== i))} className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#ccd0d4] text-[#d63638] hover:bg-[#f6f7f7]">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => setCustom([...custom, { id: Math.random().toString(36).slice(2, 10), name: '', url: '' }])} className="flex h-9 items-center gap-1.5 border border-[var(--cor-principal)] px-4 text-[13px] font-medium text-[var(--cor-principal)] hover:bg-[#f6f7f7]">
            <Plus className="h-4 w-4" /> Adicionar rede
          </button>
          <button onClick={guardarOutras} disabled={busy === 'custom'} className="flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-5 text-[13px] font-medium text-white hover:bg-[var(--cor-escura)] disabled:opacity-50">
            <Save className="h-4 w-4" /> {busy === 'custom' ? 'A guardar…' : 'Guardar'}
          </button>
        </div>
      </div>
      <p className="mt-3 text-[12px] text-[#646970]">Os tokens e IDs ficam cifrados no servidor e nunca voltam ao navegador</p>
        </>
      )}
    </div>
  );
}
