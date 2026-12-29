// Camada 1 e 2 da conversão: tira os estilos e a marcação da maquete HTML para public/site/maquete.css e components/site/*.tsx
// Temporário: apaga-se quando «/» deixar de depender do HTML. Os scripts da maquete ainda não são convertidos
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { parseDocument } from 'htmlparser2';

const html = readFileSync('public/maquete-mocambique-em-concerto.html', 'utf8');
const doc = parseDocument(html, { lowerCaseTags: false, lowerCaseAttributeNames: false, decodeEntities: true });
const todos = (n, f) => { f(n); (n.children || []).forEach((c) => todos(c, f)); };
const css = [], links = []; let corpo;
todos(doc, (n) => {
  if (n.name === 'body') corpo = n;
  if (n.name === 'style') {
    const t = n.children.map((c) => c.data).join('');
    const limpo = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, '""');
    const falta = limpo.split('{').length - limpo.split('}').length;
    if (falta) console.log('chavetas por fechar no estilo', css.length, falta);
    const media = n.attribs.media;
    css.push((media && media !== 'all' ? `@media ${media}{${t}}` : t) + '}'.repeat(Math.max(0, falta)));
  }
  if (n.name === 'link') links.push(n.attribs);
});

const NOMES = { popovertarget: 'popoverTarget', enterkeyhint: 'enterKeyHint', autocorrect: 'autoCorrect', autocapitalize: 'autoCapitalize', spellcheck: 'spellCheck', class: 'className', for: 'htmlFor', tabindex: 'tabIndex', maxlength: 'maxLength', minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', autoplay: 'autoPlay', playsinline: 'playsInline', srcset: 'srcSet', inputmode: 'inputMode', crossorigin: 'crossOrigin', colspan: 'colSpan', rowspan: 'rowSpan', allowfullscreen: 'allowFullScreen', referrerpolicy: 'referrerPolicy', fetchpriority: 'fetchPriority', novalidate: 'noValidate', enctype: 'encType', frameborder: 'frameBorder', datetime: 'dateTime', 'accept-charset': 'acceptCharset', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink', 'xml:space': 'xmlSpace' };
const LOGICOS = new Set(['hidden', 'disabled', 'required', 'multiple', 'muted', 'loop', 'autoPlay', 'playsInline', 'controls', 'open', 'readOnly', 'noValidate', 'allowFullScreen', 'autoFocus']);
const NUMEROS = new Set(['tabIndex', 'maxLength', 'minLength', 'colSpan', 'rowSpan', 'rows', 'cols', 'size', 'span']);
const VAZIOS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const estilo = (t) => '{{' + t.split(/;(?![^(]*\))/).map((d) => {
  const i = d.indexOf(':'); if (i < 0) return '';
  const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
  return `${k.startsWith('--') ? JSON.stringify(k) : camel(k.toLowerCase().replace(/^-ms-/, 'ms-'))}: ${JSON.stringify(v)}`;
}).filter(Boolean).join(', ') + '}' + (/(^|;)\s*--/.test(t) ? ' as React.CSSProperties' : '') + '}';

function jsx(n, pai, nivel) {
  const p = '  '.repeat(nivel);
  if (n.type === 'text') {
    if (!n.data.trim() && ['table', 'thead', 'tbody', 'tfoot', 'tr', 'select', 'optgroup', 'colgroup'].includes(pai)) return '';
    return `${p}{${JSON.stringify(n.data.replace(/[ \t\r\n\f]+/g, ' '))}}\n`;
  }
  if (!n.name || n.name === 'script' || n.name === 'style' || n.name === 'noscript') return '';
  const a = [];
  for (const [k, v] of Object.entries(n.attribs)) {
    if (k.startsWith('on')) continue;
    let nome = (n.name.includes('-') && k === 'class' ? 'class' : NOMES[k]) || (/^(data|aria)-/.test(k) ? k : camel(k.replace(':', '-')));
    if (nome === 'style') { a.push(`style=${estilo(v)}`); continue; }
    if (nome === 'value' && ['input', 'select'].includes(n.name) && !['checkbox', 'radio', 'submit', 'button', 'hidden'].includes(n.attribs.type)) nome = 'defaultValue';
    if (nome === 'checked') { a.push('defaultChecked'); continue; }
    if (nome === 'selected') continue;
    if (nome === 'spellCheck') { a.push(`spellCheck={${v !== 'false'}}`); continue; }
    if (LOGICOS.has(nome)) { a.push(nome); continue; }
    if (NUMEROS.has(nome) && /^-?\d+$/.test(v)) { a.push(`${nome}={${v}}`); continue; }
    a.push(`${nome}=${/["\\\n&]/.test(v) ? `{${JSON.stringify(v)}}` : `"${v}"`}`);
  }
  let filhos = n.children || [];
  if (n.name === 'select') {
    let sel; todos(n, (o) => { if (o.name === 'option' && 'selected' in o.attribs) sel = o.attribs.value ?? o.children.map((c) => c.data).join(''); });
    if (sel !== undefined) a.push(`defaultValue={${JSON.stringify(sel)}}`);
  }
  if (n.name === 'textarea') { const t = filhos.map((c) => c.data).join(''); if (t) a.push(`defaultValue={${JSON.stringify(t)}}`); filhos = []; }
  const abre = `${p}<${n.name}${a.length ? ' ' + a.join(' ') : ''}`;
  if (VAZIOS.has(n.name)) return abre + ' />\n';
  const dentro = filhos.map((c) => jsx(c, n.name, nivel + 1)).join('');
  return dentro ? `${abre}>\n${dentro}${p}</${n.name}>\n` : `${abre} />\n`;
}

// Um componente por bloco; os blocos grandes partem-se nos filhos
rmSync('components/site', { recursive: true, force: true });
mkdirSync('components/site', { recursive: true }); mkdirSync('public/site', { recursive: true });
const usados = new Set();
const nomeDe = (n) => {
  const base = (n.attribs.id || n.attribs['data-elementor-type'] || n.attribs['data-sec'] || String(n.attribs.class || '').split(' ').find((c) => !/^(e-|elementor-element|tvsg-fb-gallery$)/.test(c)) || n.name)
    .replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^\d/, 'B$&') || 'Bloco';
  let nome = base, i = 2; while (usados.has(nome)) nome = base + i++;
  usados.add(nome); return nome;
};
function componente(n) {
  const nome = nomeDe(n), imports = [];
  const gerar = (x, pai, nivel) => {
    if (x.name && !['script', 'style', 'svg', 'select', 'table'].includes(x.name) && x !== n && jsx(x, pai, 0).length > 14000 && (x.children || []).some((c) => c.name)) {
      const f = componente(x); imports.push(f); return `${'  '.repeat(nivel)}<${f} />\n`;
    }
    const s = jsx(x, pai, nivel);
    if (!x.name || !(x.children || []).length || !s.includes('</' + x.name + '>')) return s;
    const linhas = s.split('\n'), abre = linhas[0];
    return `${abre}\n${x.children.map((c) => gerar(c, x.name, nivel + 1)).join('')}${'  '.repeat(nivel)}</${x.name}>\n`;
  };
  const marca = gerar(n, 'body', 2);
  writeFileSync(`components/site/${nome}.tsx`, `${imports.map((i) => `import ${i} from "./${i}";\n`).join('')}${imports.length ? '\n' : ''}export default function ${nome}() {\n  return (\n${marca}  );\n}\n`);
  return nome;
}
const blocos = corpo.children.filter((c) => c.name && !['script', 'style', 'noscript'].includes(c.name)).map(componente);
writeFileSync('public/site/maquete.css', css.join('\n'));
mkdirSync('app/nova', { recursive: true });
writeFileSync('app/nova/page.tsx', `// Cópia da página principal em TypeScript, em construção: só «/nova» a usa; «/» continua no HTML
${blocos.map((b) => `import ${b} from "@/components/site/${b}";`).join('\n')}

export default function Pagina() {
  return (
    <>
      <link rel="stylesheet" href="/site/maquete.css" />
      <script dangerouslySetInnerHTML={{ __html: ${JSON.stringify(`document.body.className=${JSON.stringify(corpo.attribs.class)}`)} }} />
${blocos.map((b) => `      <${b} />`).join('\n')}
    </>
  );
}
`);
console.log('estilos', css.length, 'blocos', blocos.length, 'componentes', usados.size);
