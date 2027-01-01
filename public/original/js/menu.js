// Trocar de menu sem recarregar: cada página do menu vive na sua moldura, guardada; a que está à vista
// só sai quando a nova está pronta. Os scripts de cada página correm nela, como sempre
(function () {
  var MENU = { "/": 1, "/programacao": 1, "/noticia": 1, "/entretenimento": 1 };
  function doMenu(u) { return u.origin === location.origin && MENU[u.pathname] && !u.search && /^(|#entretenimento|#reportagens)$/.test(u.hash); }

  // o clique numa ligação de mesmo separador, sem teclas
  function ligacao(e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download") || !/^https?:$/.test(a.protocol)) return;
    return new URL(a.href);
  }

  // «Voltar» leva exactamente ao sítio de onde se saiu: a posição de cada página fica guardada ao clicar
  (function () {
    var chave = "mqVolta:" + location.pathname + location.search, capa = 0;
    var veio = window === window.top && history.length > 1 && document.referrer.indexOf(location.origin + "/") === 0 && document.referrer !== location.href;
    addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("a[href], [data-np-back-home], [data-np-cat], [data-np-jump-cat]");
      if (!t) return;
      var voltar = t.matches("[data-np-back-home], a.tvsg-np-tab[href='/noticia'], .tvsg-ns-breadcrumb a[href='/noticia']");
      // chegou de outra página: volta para ela
      if (voltar && veio) { e.preventDefault(); e.stopImmediatePropagation(); history.back(); return; }
      // categoria aberta na própria página: volta ao ponto da capa
      var frente = document.querySelector("[data-np-frontpage]"), naCapa = frente && frente.style.display !== "none";
      if (voltar && t.matches("[data-np-back-home]")) setTimeout(function () { scrollTo({ top: capa, behavior: "instant" }); }, 50);
      else if (naCapa) capa = scrollY;
      sessionStorage.setItem(chave, scrollY);
    }, true);
    var nav = performance.getEntriesByType("navigation")[0], y = +sessionStorage.getItem(chave);
    if (!nav || nav.type !== "back_forward" || !y) return;
    // a página ainda está a crescer: espera ter altura que chegue (até 6s); se o leitor mexer, larga
    var fim = Date.now() + 6000, mexeu = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (n) { addEventListener(n, function () { mexeu = true; }, { once: true, passive: true }); });
    history.scrollRestoration = "manual";
    (function repor() {
      if (mexeu) return;
      if (document.documentElement.scrollHeight >= y + innerHeight || Date.now() > fim) scrollTo({ top: y, behavior: "instant" });
      if (Date.now() < fim && Math.abs(scrollY - y) > 2) setTimeout(repor, 100);
    })();
  })();

  // dentro de uma moldura: quem muda de página é a janela de cima
  if (window !== window.top) {
    var cima;
    try { cima = window.parent.mqIr; } catch (e) {}
    if (!cima) return;
    // a própria página trata a troca de separador; só se avisa a de cima para o endereço acompanhar
    addEventListener("click", function (e) {
      var u = ligacao(e);
      if (!u || u.pathname !== location.pathname || !u.hash) return;
      // o painel abre na janela toda, nunca numa moldura
      if (u.hash.indexOf("#producao") === 0) { e.preventDefault(); e.stopPropagation(); window.parent.location.href = u.href; window.parent.location.reload(); }
      else window.parent.mqEndereco(u.href, window);
    }, true);
    // o resto, depois de a página de dentro acertar a ligação (ex.: notícias do site antigo, em locais.js)
    addEventListener("click", function (e) {
      var u = ligacao(e);
      if (!u || u.pathname === location.pathname && (u.hash || !u.search)) return;
      e.preventDefault();
      window.parent.mqIr(u.href, window);
    });
    return;
  }

  var propria = location.pathname + location.search, // o que esta janela já tem desenhado
    vistas = {}, actual = propria, vez = 0, raiz = document.documentElement;

  function calar(doc) {
    doc.querySelectorAll("video,audio").forEach(function (m) { m.pause(); });
    doc.querySelectorAll('iframe[src*="youtube"]').forEach(function (f) { f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":[]}', "*"); });
  }

  function moldura(chave, url) {
    if (vistas[chave]) return vistas[chave];
    var f = document.createElement("iframe");
    f.className = "mq-vista";
    f.title = "Página";
    f.allow = "autoplay; fullscreen; clipboard-write; encrypted-media; picture-in-picture";
    f.setAttribute("allowfullscreen", "");
    f.inert = true;
    f.src = url;
    // se a página de dentro se mudar para outro endereço (ex.: escolher um programa), segue a janela toda
    f.addEventListener("load", function () {
      var l = f.contentWindow.location;
      if (l.pathname !== chave) location.href = l.href;
    });
    document.body.appendChild(f);
    return (vistas[chave] = f);
  }

  function pronta(f) {
    try { return f.contentWindow.location.pathname !== "blank" && !!f.contentWindow.mqPronta && f.contentWindow.mqPronta(); } catch (e) { return false; }
  }

  // a ligação «Reportagens»/«Entretenimento» dentro da mesma página
  function separador(w, hash) {
    var a = hash && w.document.querySelector('header a[data-go="' + hash.slice(1) + '"]');
    if (a && w.location.hash !== hash) a.click();
  }

  // as molduras não contam visitas (HitTracker): conta-se aqui, quando o leitor muda de página
  function mostrar(chave, u) {
    var f = vistas[chave];
    if (chave !== actual) navigator.sendBeacon("/api/stats/hit", new Blob([JSON.stringify({ path: chave.split("?")[0], referrer: "" })], { type: "application/json" }));
    actual = chave;
    Object.keys(vistas).forEach(function (k) {
      var v = vistas[k], activa = k === chave;
      if (!activa && v.classList.contains("mq-activa")) calar(v.contentDocument);
      v.classList.toggle("mq-activa", activa);
      v.inert = !activa;
    });
    if (f) {
      calar(document);
      raiz.classList.add("mq-noutra");
      document.title = f.contentDocument.title;
      f.contentWindow.scrollTo(0, 0);
      f.focus();
    } else {
      raiz.classList.remove("mq-noutra");
      scrollTo(0, 0);
    }
    raiz.removeAttribute("data-mq-sai");
    Object.keys(vistas).forEach(function (k) { try { vistas[k].contentDocument.documentElement.removeAttribute("data-mq-sai"); } catch (e) {} });
  }

  // o efeito do banner: a imagem sobe, o texto salta e o botão aparece, como na primeira vez
  function entrada(doc) {
    var mola = "cubic-bezier(.34,1.56,.64,1)";
    [[".mq-banner-pessoas", ["translateY(240px)", "none"], 950], [".mq-banner-texto h1", ["scale(.8)", "none"], 1000], [".mq-banner-botao", ["none", "none"], 600]].forEach(function (c) {
      doc.querySelectorAll(".mq-banner " + c[0]).forEach(function (e) {
        e.animate({ transform: c[1] }, { duration: c[2], easing: mola, composite: "add" });
        if (c[0] === ".mq-banner-botao") e.animate({ opacity: [0, 1] }, { duration: 600 });
      });
    });
  }

  // de volta pelo histórico do navegador, a página vem guardada: a entrada repete-se na mesma
  addEventListener("pageshow", function (e) { if (e.persisted) entrada(document); });

  var titulo = document.title;
  function ir(url, origem, voltar) {
    var u = new URL(url, location.href);
    if (!doMenu(u)) { location.href = u.href; return; }
    var chave = u.pathname, minha = ++vez;
    var destino = chave === propria ? null : moldura(chave, u.pathname + u.hash);
    // sempre que se entra na página inicial, o texto e a imagem do banner repetem a entrada
    var repetir = chave === "/" && actual !== "/";
    var doc = (origem || window).document.documentElement;
    if (!voltar) history.pushState({ mqVista: u.href }, "", u.pathname + u.hash);
    var inicio = Date.now();
    // passado 1s sem a nova, a que está à vista escurece um pouco
    doc.setAttribute("data-mq-sai", "");
    (function ver() {
      if (minha !== vez) { doc.removeAttribute("data-mq-sai"); return; }
      if (destino && !pronta(destino)) {
        if (Date.now() - inicio > 10000) { location.href = u.href; return; }
        return setTimeout(ver, 50);
      }
      separador(destino ? destino.contentWindow : window, u.hash || (chave === "/entretenimento" ? "#entretenimento" : ""));
      mostrar(destino ? chave : propria, u);
      if (repetir) entrada(destino ? destino.contentDocument : document);
      if (!destino) document.title = titulo;
    })();
  }
  window.mqIr = ir;
  window.mqEndereco = function (url, w) {
    var u = new URL(url);
    if (doMenu(u) && vistas[u.pathname] && vistas[u.pathname].contentWindow === w && actual === u.pathname && location.hash !== u.hash) history.pushState({ mqVista: u.href }, "", u.pathname + u.hash);
  };

  addEventListener("click", function (e) {
    var u = ligacao(e);
    // na própria página (Reportagens ↔ Entretenimento) continua como estava
    if (!u || !doMenu(u) || (u.pathname === actual && actual === propria)) return;
    e.preventDefault(); e.stopPropagation();
    ir(u.href, window);
  }, true);

  addEventListener("popstate", function () {
    var u = new URL(location.href);
    if (u.pathname + u.search === propria) { vez++; var volta = propria === "/" && actual !== "/"; mostrar(propria); if (volta) entrada(document); document.title = titulo; separador(window, u.hash); }
    else if (doMenu(u)) ir(u.href, window, true);
    else location.reload();
  });

  // as outras páginas do menu preparam-se uma a uma depois desta, para o primeiro clique já as ter (não em ligações lentas)
  var net = navigator.connection;
  if (net && (net.saveData || /2g/.test(net.effectiveType))) return;
  var comecou;
  function preparar() {
    if (comecou) return;
    comecou = 1;
    var faltam = Object.keys(MENU).filter(function (p) { return p !== location.pathname; });
    (function seguinte() {
      var p = faltam.shift();
      if (!p) return;
      if (vistas[p]) return seguinte();
      var f = moldura(p, p);
      f.addEventListener("load", function () { calar(f.contentDocument); setTimeout(seguinte, 300); }, { once: true });
    })();
  }
  addEventListener("load", preparar);
  setTimeout(preparar, 4000); // o «load» da primeira página pode tardar muito
})();
