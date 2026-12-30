import { fotoExterna } from '@/lib/fotos-externas';
/**
 * Prepara uma foto no próprio navegador antes de a enviar: roda pela orientação, reduz o lado maior a `max` px e
 * grava em JPEG. Fotos já pequenas, GIF e SVG seguem como estão. Torna o envio rápido (centenas de KB, não dezenas de MB).
 */
export async function prepareImage(file: File, max = 2400, quality = 0.86): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 1_200_000 && file.type === 'image/jpeg') {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) { bitmap.close(); return file; }
    ctx.fillStyle = '#fff'; // fundo branco para PNG com transparência
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size && scale === 1) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

/**
 * Imagens da galeria (envio directo do navegador): converte para WebP com no máximo `maxBytes` (150 KB, o mesmo limite do servidor),
 * mantendo a qualidade (0,86 a 0,70) e só reduzindo a largura se não couber. GIF, SVG e ficheiros que não são imagem seguem como vieram,
 * tal como quando o navegador não sabe gravar WebP.
 */
export async function prepareWebp(file: File, maxBytes = 150 * 1024): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    let width = Math.min(bitmap.width, 1600);
    for (let step = 0; step < 10; step++) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = Math.round((bitmap.height * width) / bitmap.width);
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const q of [0.86, 0.82, 0.78, 0.74, 0.7]) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', q));
        if (!blob || blob.type !== 'image/webp') { bitmap.close(); return file; }
        if (blob.size <= maxBytes) { bitmap.close(); return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' }); }
      }
      width = Math.round(width * 0.9);
    }
    bitmap.close();
    return file;
  } catch {
    return file;
  }
}

export type CropRect = { x: number; y: number; width: number; height: number; light?: number };

/**
 * Recorta uma foto no navegador (área em píxeis da foto original) e devolve o ficheiro novo, no mesmo formato (PNG, WebP ou JPEG).
 * Fotos de outro endereço só se recortam se esse servidor o permitir (CORS); senão lança erro.
 */
export async function cropImage(src: string, rect: CropRect, fileName = 'foto'): Promise<File> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('A foto demorou demasiado a carregar.')), 20000);
    img.onload = () => { clearTimeout(timer); resolve(); };
    img.onerror = () => { clearTimeout(timer); reject(new Error('Não foi possível carregar a foto para recortar.')); };
    // Sem o parâmetro o navegador reutiliza a cópia já carregada (sem CORS) e o recorte falha.
    img.src = /^(blob|data):/.test(src) ? src : `${src}${src.includes('?') ? '&' : '?'}crop=${Date.now()}`;
  });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(rect.width));
  canvas.height = Math.max(1, Math.round(rect.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível recortar a foto.');
  drawWithLight(ctx, () => ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height, 0, 0, canvas.width, canvas.height), rect.light);
  const path = src.split(/[?#]/)[0].toLowerCase();
  const type = /\.png$/.test(path) ? 'image/png' : /\.webp$/.test(path) ? 'image/webp' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  if (!blob) throw new Error('Não foi possível recortar a foto (a origem não permite).');
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  return new File([blob], `${fileName.replace(/\.[^.]+$/, '')}.${ext}`, { type });
}

/** Nitidez: realça cada ponto em relação aos quatro vizinhos, à distância `r` (maior nas fotos grandes) */
export function afiar(dados: Uint8ClampedArray, largura: number, altura: number, forca: number, r = 1) {
  const antes = dados.slice();
  for (let y = 0; y < altura; y++) {
    const linha = y * largura, cima = Math.max(0, y - r) * largura, baixo = Math.min(altura - 1, y + r) * largura;
    for (let x = 0; x < largura; x++) {
      const i = (linha + x) * 4, n = (cima + x) * 4, s = (baixo + x) * 4;
      const o = (linha + Math.max(0, x - r)) * 4, e = (linha + Math.min(largura - 1, x + r)) * 4;
      for (let c = 0; c < 3; c++) dados[i + c] = antes[i + c] + forca * (4 * antes[i + c] - antes[n + c] - antes[s + c] - antes[o + c] - antes[e + c]);
    }
  }
}

function retocar(ctx: CanvasRenderingContext2D, forca: number, vezes: number) {
  if (!forca) return;
  const { width, height } = ctx.canvas;
  const img = ctx.getImageData(0, 0, width, height);
  for (let v = 0; v < vezes; v++) afiar(img.data, width, height, forca, Math.max(1, Math.round(width / 900)));
  ctx.putImageData(img, 0, 0);
}

export const sharpen = (ctx: CanvasRenderingContext2D, amount = 0) => retocar(ctx, amount / 100, 1);

/** Suavizar é `afiar` ao contrário: cada ponto aproxima-se dos vizinhos (duas passagens) */
export const soften = (ctx: CanvasRenderingContext2D, amount = 0) => retocar(ctx, -amount / 500, 2);

export function drawWithLight(ctx: CanvasRenderingContext2D, draw: () => void, light = 0) {
  draw();
  if (!light) return;
  ctx.save();
  ctx.globalAlpha = Math.abs(light) / 100;
  if (light > 0) {
    ctx.globalCompositeOperation = 'lighter';
    draw();
  } else {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  ctx.restore();
}

// Antes de se substituir uma foto, a original fica guardada em _originais/
const MARK = `/tvsucesso-media/`;
const ORIGINALS = `${MARK}_originais/`;

export async function originalOf(url: string): Promise<string> {
  const clean = url.split('?')[0];
  if (!clean.includes(MARK) || clean.includes(ORIGINALS)) return url;
  const copy = clean.replace(MARK, ORIGINALS);
  const res = await fetch(`${copy}?v=${Date.now()}`, { method: 'HEAD' }).catch(() => null);
  return res?.ok ? copy : url;
}

/** Grava por cima da própria foto, sem a duplicar. Devolve null quando não dá (fora da biblioteca ou sem permissão) */
export async function replacePhoto(url: string, file: File): Promise<string | null> {
  const clean = url.split('?')[0];
  if (!clean.includes(MARK) || clean.includes(ORIGINALS)) return null;
  const form = new FormData();
  form.append('file', file);
  form.append('name', decodeURIComponent(clean.split(MARK)[1]));
  const res = await fetch('/api/admin/media/replace', { method: 'POST', credentials: 'include', body: form });
  if (res.ok) return `${clean}?v=${Date.now()}`;
  const body = await res.json().catch(() => ({}));
  if (res.status === 403 || body.error === 'Nome inválido.') return null;
  throw new Error(body.error || 'Não foi possível guardar a foto.');
}

/** Foto de fora da biblioteca: entra nela tal como está, para se editar sem perder a original */
export async function adoptarFoto(url: string): Promise<string> {
  const res = await fetch(fotoExterna(url.split('?')[0]) ? `/api/admin/media/replace?url=${encodeURIComponent(url)}` : url);
  if (!res.ok) throw new Error('Não foi possível obter a foto.');
  const blob = await res.blob();
  const ext = { 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[blob.type] ?? 'jpg';
  const form = new FormData();
  form.append('file', new File([blob], `foto.${ext}`, { type: blob.type }));
  form.append('name', `news/foto-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`);
  const sent = await fetch('/api/admin/media/replace', { method: 'POST', credentials: 'include', body: form });
  const body = await sent.json().catch(() => ({}));
  if (!sent.ok) throw new Error(body.error || 'Não foi possível guardar a foto.');
  return body.url;
}

export async function restorePhoto(current: string, original: string): Promise<string> {
  if (!original.includes(ORIGINALS)) return original;
  const res = await fetch(`${original}?v=${Date.now()}`);
  if (!res.ok) throw new Error('Não foi possível repor a foto original.');
  const blob = await res.blob();
  const restored = await replacePhoto(current, new File([blob], 'original', { type: blob.type }));
  if (!restored) throw new Error('Não tem permissão para repor esta foto.');
  const name = decodeURIComponent(current.split('?')[0].split(MARK)[1]);
  await gravarEdicao({ name, edicao: null });
  return restored;
}

/** Grava o histórico da foto (e troca a foto da notícia, quando vem `de`). Devolve a resposta do servidor */
export const gravarEdicao = (corpo: { name: string; edicao?: unknown; de?: string }) =>
  fetch('/api/admin/media/replace', { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
