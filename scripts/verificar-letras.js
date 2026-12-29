// Verificação das letras do site público (regra 11 do CLAUDE.md). Colar na consola em cada página pública; [] = tudo certo
(() => {
  const seccao = Math.min(22, Math.max(16, innerWidth * 0.026));
  const falhas = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('#mq-producao, .mq-person, script, style, nextjs-portal') || !e.getBoundingClientRect().width) continue;
    const texto = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    // O número grande do tempo (rodapé) é do layout principal
    if (!texto || /^\d+°C?$/.test(texto)) continue;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize);
    const falha = (porque) => falhas.push(`${porque}: ${e.tagName} ${px}px «${texto.slice(0, 40)}»`);
    const noticia = e.closest('.titulo-noticia, .tvsg-fb-grid h3.tvsg-fb-title');
    if (noticia) {
      if (px !== 14) falha('Título de notícia ou vídeo fora dos 14px');
      if (c.textTransform !== 'uppercase') falha('Título sem maiúsculas');
    } else if (e.closest('.mq-sec h2, .titulo-seccao')) {
      if (Math.abs(px - seccao) > 0.5) falha(`Título de secção fora dos ${seccao.toFixed(1)}px`);
    } else if (e.closest('h1, h2, h3, h4') && !e.closest('[data-elementor-type]')) falha('Título sem classe do layout');
    else if (px < 10 || px > 16) falha('Texto fora de 10 a 16px');
  }
  return falhas;
})()
