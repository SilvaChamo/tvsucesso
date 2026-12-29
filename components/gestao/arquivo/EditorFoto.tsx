'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-cropper';
import 'cropperjs/dist/cropper.css';
import { Moon, Sun, X } from 'lucide-react';
import { aviso } from '@/lib/popup';
import { cropImage, drawWithLight, sharpen, soften, type CropRect } from '@/lib/client-image';

export type Formato = 'original' | 'webp' | 'jpeg';

/** As fotos do site antigo vêm pelo servidor, para o navegador as poder editar */
export const fonteEditavel = (url: string) =>
  url.startsWith('https://tvsucesso.co.mz/wp-content/uploads/') ? `/api/admin/media/replace?url=${encodeURIComponent(url)}` : url;

export const notaAoGuardar = (url: string) =>
  url.startsWith('https://tvsucesso.co.mz/') ? 'Ao guardar, é criada uma cópia na galeria' : 'Ao guardar, a foto é substituída';

export const tipoDaFoto = (url: string) =>
  ({ png: 'image/png', webp: 'image/webp', gif: 'image/gif' })[url.split(/[?#]/)[0].split('.').pop()?.toLowerCase() ?? ''] ?? 'image/jpeg';

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + ['B', 'KB', 'MB'][i];
};

type Props = {
  /** Endereço de onde se lê a foto (ver `fonteEditavel`) */
  src: string;
  tipo: string;
  /** Tamanho actual em bytes, quando se sabe */
  tamanho?: number;
  /** O que acontece ao guardar */
  nota: string;
  /** Abre já com o recorte à vista */
  recortarJa?: boolean;
  /** Recebe a foto pronta; quem chama decide onde a guarda */
  aoGuardar: (foto: Blob, formato: Formato, area: CropRect) => Promise<void>;
  aoCancelar: () => void;
  aoVoltar?: () => void;
  /** Só quando a foto tem uma original guardada */
  aoRepor?: () => void;
};

/** Editor de fotos único do painel: galeria, imagem de destaque e fotos do texto */
export default function EditorFoto({ src, tipo, tamanho, nota, recortarJa = false, aoGuardar, aoCancelar, aoVoltar, aoRepor }: Props) {
  const [editWidth, setEditWidth] = useState(0);
  const [editHeight, setEditHeight] = useState(0);
  const [editFormat, setEditFormat] = useState<Formato>('original');
  const [processingImage, setProcessingImage] = useState(false);
  const [cropOpen, setCropOpen] = useState(recortarJa);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [cropPreview, setCropPreview] = useState<string | null>(null);
  const [editLight, setEditLight] = useState(0);
  const [editSharp, setEditSharp] = useState(0);
  const [editSoft, setEditSoft] = useState(0);
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
  const cropperRef = useRef<HTMLImageElement & { cropper?: any }>(null);
  const [cropRatio, setCropRatio] = useState(NaN);
  const ajustes = `brightness(${1 + editLight / 100})${editSoft ? ' url(#suavizar)' : ''}${editSharp ? ' url(#nitidez)' : ''}`;

  useEffect(() => {
    const atual = new Image();
    atual.onload = () => { setEditWidth(atual.width); setEditHeight(atual.height); };
    atual.src = src;
    return () => { atual.onload = null; };
  }, [src]);
  useEffect(() => () => { if (cropPreview) URL.revokeObjectURL(cropPreview); }, [cropPreview]);

  const clearCrop = () => {
    setCropOpen(false);
    setCropRect(null);
    setCropPreview(null);
  };
  const applyCrop = async () => {
    const d = cropperRef.current?.cropper?.getData(true);
    if (!d || d.width < 1 || d.height < 1) return;
    const rect: CropRect = { x: d.x, y: d.y, width: d.width, height: d.height };
    try {
      const url = URL.createObjectURL(await cropImage(src, rect));
      const pronta = new Image();
      pronta.src = url;
      await pronta.decode();
      setCropOpen(false);
      setCropRect(rect);
      setEditWidth(Math.round(rect.width));
      setEditHeight(Math.round(rect.height));
      setCropPreview(url);
    } catch (err: any) {
      aviso(err.message || 'Não foi possível recortar a foto.');
    }
  };

  /** A foto com o recorte, o tamanho e os ajustes escolhidos */
  const desenhar = async () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    // Nunca fica à espera para sempre: falha de carregamento ou demora a mais dão erro claro
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('A imagem demorou demasiado a carregar.')), 20000);
      img.onload = () => { clearTimeout(timer); resolve(); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('Não foi possível carregar a imagem para edição.')); };
      // Sem o parâmetro o navegador reutiliza a cópia já carregada (sem CORS) e a edição falha
      img.src = /^(blob|data):/.test(src) ? src : `${src}${src.includes('?') ? '&' : '?'}edit=${Date.now()}`;
    });
    const canvas = document.createElement('canvas');
    canvas.width = editWidth || cropRect?.width || img.width;
    canvas.height = editHeight || cropRect?.height || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Não foi possível processar a imagem.');
    drawWithLight(ctx, () => {
      if (cropRect) ctx.drawImage(img, cropRect.x, cropRect.y, cropRect.width, cropRect.height, 0, 0, canvas.width, canvas.height);
      else ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }, editLight);
    soften(ctx, editSoft);
    sharpen(ctx, editSharp);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, editFormat === 'webp' ? 'image/webp' : editFormat === 'jpeg' ? 'image/jpeg' : tipo, 0.85)); // 0.85: qualidade optimizada
    if (!blob) throw new Error('Não foi possível processar a imagem.');
    return { blob, area: cropRect ?? { x: 0, y: 0, width: img.width, height: img.height } };
  };

  // Estimar o tamanho final
  useEffect(() => {
    const timer = setTimeout(() => { desenhar().then(({ blob }) => setEstimatedSize(blob.size)).catch(() => {}); }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editWidth, editHeight, editFormat, cropRect, editLight, editSharp, editSoft, src]);

  const guardar = async () => {
    setProcessingImage(true);
    try {
      const { blob, area } = await desenhar();
      await aoGuardar(blob, editFormat, area);
    } catch (err: any) {
      aviso('Erro ao editar imagem: ' + err.message);
    } finally {
      setProcessingImage(false);
    }
  };

  return (
      <div className="w-full max-w-[1280px] bg-white border border-[#ccd0d4] shadow-lg p-4 md:p-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h3 className="text-xl font-bold">Ferramentas de Edição</h3>
          {aoVoltar && <button type="button" onClick={aoVoltar} className="text-sm text-[color:var(--cor-principal)] hover:underline">Voltar aos detalhes</button>}
        </div>

        {/* A foto fica com o espaço; as ferramentas numa coluna estreita */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_clamp(244px,22vw,272px)]">
          <div className="flex flex-col bg-[#f0f0f1] border">
          <div className="barra-ferramentas flex w-full flex-wrap items-center gap-2 border-b border-[#ccd0d4]">
            {cropOpen ? (
              <>
                <div className="flex gap-2">
                {([['Livre', NaN], ['16:9', 16 / 9], ['4:3', 4 / 3], ['1:1', 1]] as const).map(([label, value]) => (
                  <button key={label} type="button" aria-pressed={Object.is(cropRatio, value)} onClick={() => { setCropRatio(value); cropperRef.current?.cropper?.setAspectRatio(value); }} className={`!h-8 !min-h-0 px-3 border text-xs rounded-[3px] ${Object.is(cropRatio, value) ? 'border-[color:var(--cor-principal)] bg-[var(--cor-principal)] text-white' : 'border-[#ccd0d4] bg-white text-[#50575e] hover:bg-[#f6f7f7]'}`}>{label}</button>
                ))}
                </div>
                <div className="flex gap-2">
                <button type="button" onClick={applyCrop} className="!h-8 !min-h-0 px-4 border border-transparent bg-[var(--cor-principal)] text-white text-sm rounded-[3px] hover:bg-[var(--cor-escura)]">Recortar</button>
                <button type="button" onClick={() => setCropOpen(false)} className="!h-8 !min-h-0 px-4 border border-[#ccd0d4] bg-white text-sm rounded-[3px] hover:bg-[#f6f7f7]">Cancelar</button>
                </div>
              </>
            ) : (
              <>
                <button type="button" onClick={() => { setCropRatio(NaN); setCropOpen(true); }} className="!h-8 !min-h-0 px-4 border border-[#ccd0d4] bg-white text-[#50575e] text-sm rounded-[3px] hover:bg-[#f6f7f7]">
                  {cropRect ? 'Alterar recorte' : 'Recortar foto'}
                </button>
                {cropRect && (
                  <>
                    <span className="text-[11px] text-gray-600">Recorte: <strong>{Math.round(cropRect.width)} × {Math.round(cropRect.height)}</strong> px</span>
                    <button type="button" onClick={() => { clearCrop(); const img = new Image(); img.src = src; img.onload = () => { setEditWidth(img.width); setEditHeight(img.height); }; }} className="text-[11px] text-[color:var(--cor-principal)] hover:underline">Remover recorte</button>
                  </>
                )}
              </>
            )}
            {aoRepor && <button type="button" onClick={aoRepor} className="!h-8 !min-h-0 px-4 border border-[#ccd0d4] bg-white text-[#50575e] text-sm rounded-[3px] hover:bg-[#f6f7f7]">Repor original</button>}
          </div>
            <div className="flex flex-1 flex-col items-center justify-center p-4">
            {cropOpen ? (
              /* O recorte faz-se aqui mesmo, sobre a foto, já com os ajustes à vista */
              <div className="w-full [&_.cropper-container_img]:[filter:var(--ajustes)]" style={{ '--ajustes': ajustes } as React.CSSProperties}>
                <Cropper
                  src={src}
                  ref={cropperRef}
                  style={{ height: '60vh', width: '100%' }}
                  viewMode={1}
                  dragMode="move"
                  autoCropArea={0.9}
                  guides
                  background={false}
                  responsive
                  checkOrientation={false}
                  checkCrossOrigin={false}
                  aspectRatio={cropRatio}
                  ready={() => { if (cropRect) cropperRef.current?.cropper?.setData(cropRect); }}
                />
              </div>
            ) : (
              <img
                src={cropPreview || src}
                style={{ filter: ajustes }}
                className="max-w-full max-h-[60vh] object-contain"
                alt="Preview"
              />
            )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <h4 className="font-bold text-sm border-b pb-1">Ajustes</h4>
              <label className="flex items-center gap-2 text-xs text-gray-600 flex-wrap">
                <span className="mr-auto">Nitidez</span>
                <input type="range" min={0} max={100} step={5} value={editSharp} onChange={(e) => setEditSharp(Number(e.target.value))} aria-label="Nitidez" className="barra-fina min-w-0 order-last basis-full" style={{ '--p': `${editSharp}%` } as React.CSSProperties} />
                <span className="w-9 tabular-nums">{editSharp}%</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-600 flex-wrap">
                <Moon className="h-4 w-4" aria-hidden />
                <span className="mr-auto">Escurecer</span>
                <input type="range" min={-60} max={60} step={5} value={editLight} onChange={(e) => setEditLight(Number(e.target.value))} aria-label="Escurecer ou clarear" className="barra-fina min-w-0 order-last basis-full" style={{ '--p': `${((editLight + 60) / 120) * 100}%` } as React.CSSProperties} />
                Clarear
                <Sun className="h-4 w-4" aria-hidden />
                <span className="w-9 tabular-nums">{editLight > 0 ? `+${editLight}` : editLight}%</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-600 flex-wrap">
                <span className="mr-auto">Suavizar</span>
                <input type="range" min={0} max={100} step={5} value={editSoft} onChange={(e) => setEditSoft(Number(e.target.value))} aria-label="Suavizar" className="barra-fina min-w-0 order-last basis-full" style={{ '--p': `${editSoft}%` } as React.CSSProperties} />
                <span className="w-9 tabular-nums">{editSoft}%</span>
              </label>
              {/* Só para a pré-visualização: a foto guardada é tratada em `soften` e `sharpen` */}
              <svg width="0" height="0" aria-hidden className="absolute">
                <filter id="suavizar" colorInterpolationFilters="sRGB">
                  {[1, 2].map((v) => (
                    <feConvolveMatrix key={v} order="3" preserveAlpha="true" kernelMatrix={`0 ${editSoft / 500} 0 ${editSoft / 500} ${1 - editSoft / 125} ${editSoft / 500} 0 ${editSoft / 500} 0`} />
                  ))}
                </filter>
                <filter id="nitidez" colorInterpolationFilters="sRGB">
                  <feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix={`0 ${-editSharp / 100} 0 ${-editSharp / 100} ${1 + editSharp / 25} ${-editSharp / 100} 0 ${-editSharp / 100} 0`} />
                </filter>
              </svg>
              <p className="text-[11px] text-gray-600">{nota}</p>
            </div>

            {/* Redimensionar */}
            <div className="space-y-3">
              <h4 className="font-bold text-sm border-b pb-1">Redimensionar</h4>
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Largura</label>
                  <input 
                    type="number" 
                    value={editWidth}
                    onChange={(e) => setEditWidth(parseInt(e.target.value))}
                    className="w-24 h-8 border border-[#ccd0d4] text-sm px-2 outline-none focus:border-[color:var(--cor-principal)]"
                  />
                </div>
                <span className="mt-4 text-gray-400">×</span>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Altura</label>
                  <input 
                    type="number" 
                    value={editHeight}
                    onChange={(e) => setEditHeight(parseInt(e.target.value))}
                    className="w-24 h-8 border border-[#ccd0d4] text-sm px-2 outline-none focus:border-[color:var(--cor-principal)]"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setEditWidth(Math.round(editWidth*0.5)); setEditHeight(Math.round(editHeight*0.5)); }} className="text-[11px] text-[color:var(--cor-principal)] hover:underline">50%</button>
                <button type="button" onClick={() => { setEditWidth(Math.round(editWidth*0.75)); setEditHeight(Math.round(editHeight*0.75)); }} className="text-[11px] text-[color:var(--cor-principal)] hover:underline">75%</button>
              </div>
              
              <div className="bg-[#f6f7f7] p-2 border border-[#ccd0d4] rounded-[2px] mt-2">
                {tamanho !== undefined && <p className="text-[11px] text-gray-600">Tamanho actual: <strong>{formatSize(tamanho)}</strong></p>}
                <p className="text-[11px] text-[color:var(--cor-principal)]">Tamanho final estimado: <strong>{estimatedSize ? formatSize(estimatedSize) : 'A calcular...'}</strong></p>
              </div>
            </div>

            {/* Conversão */}
            <div className="space-y-3">
              <h4 className="font-bold text-sm border-b pb-1">Formato e Optimização</h4>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="radio" checked={editFormat === 'original'} onChange={() => setEditFormat('original')} />
                  <span>Manter original ({tipo})</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="radio" checked={editFormat === 'webp'} onChange={() => setEditFormat('webp')} />
                  <span className="font-medium text-green-700">Converter para WebP</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="radio" checked={editFormat === 'jpeg'} onChange={() => setEditFormat('jpeg')} />
                  <span>Converter para JPEG</span>
                </label>
              </div>
            </div>

            <div className="pt-6 border-t flex flex-wrap gap-2">
              <button type="button" 
                onClick={guardar}
                disabled={processingImage || cropOpen}
                className="px-4 py-2 bg-[var(--cor-principal)] text-white text-sm whitespace-nowrap rounded-[3px] hover:bg-[var(--cor-escura)] disabled:opacity-50"
              >
                {processingImage ? 'A processar...' : 'Guardar Alterações'}
              </button>
              <button type="button" 
                onClick={aoCancelar}
                className="px-4 py-2 border border-[#ccd0d4] text-sm whitespace-nowrap rounded-[3px] hover:bg-[#f6f7f7]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
  );
}

/** O mesmo editor em janela de ecrã inteiro, para as fotos da notícia. Fica fora do formulário da notícia */
export function JanelaFoto(props: Props) {
  return createPortal(
    <div className="ec-admin ecra-inteiro fixed inset-0 z-[9999] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Editar foto">
      <div className="popup-escuro cheio flex items-center justify-between px-4 h-12 shrink-0 border-b bg-[#f6f7f7]">
        <h2 className="text-lg font-bold truncate">Editar foto</h2>
        <button type="button" onClick={props.aoCancelar} className="p-2" aria-label="Fechar"><X className="w-6 h-6" /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center [justify-content:safe_center] bg-checkerboard">
        <EditorFoto {...props} />
      </div>
    </div>,
    document.body,
  );
}
