/* Site de cases. Lê casos.json; cada caso é uma peça na parede e abre em #/id.
   O camaleão: fundo pintado num canvas de baixa resolução (esticado e suavizado),
   em onda que parte da peça clicada; cada ponto muda de cor no seu tempo, em OKLCH. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const PAPEL = { fundo: '#efede6', tinta: '#1f2622', acento: '#1f2622' };
  const CEL = 14;            // tamanho do ponto da onda, em px de tela
  const ESPALHA = 520;       // ms entre o ponto de origem e o canto mais distante
  const LOCAL = 640;         // ms que cada ponto leva para mudar (total ~1160 ms)
  const inicio = $('#inicio'), vistaCaso = $('#caso'), parede = $('#parede');
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const quadro2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  let CASOS = [], atual = null, corAtual = PAPEL.fundo, rolagemParede = 0, veioDaParede = false, origemClique = null;

  /* ---------- a onda ---------- */
  const cv = $('#onda'), ctx = cv.getContext('2d');
  function medirOnda() { cv.width = Math.ceil(innerWidth / CEL) + 1; cv.height = Math.ceil(innerHeight / CEL) + 1; pintarLiso(corAtual); }
  function pintarLiso(hex) { ctx.fillStyle = hex; ctx.fillRect(0, 0, cv.width, cv.height); document.documentElement.style.background = hex; }
  const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10);
  function onda(de, para, ox, oy) {
    if (RM.matches || de === para) { corAtual = para; pintarLiso(para); return Promise.resolve(); }
    const tab = Cor.tabela(de, para), W = cv.width, H = cv.height;
    const px = ox / CEL, py = oy / CEL;
    const maxD = Math.max(Math.hypot(px, py), Math.hypot(W - px, py), Math.hypot(px, H - py), Math.hypot(W - px, H - py)) || 1;
    const atraso = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) atraso[y * W + x] = Math.hypot(x + .5 - px, y + .5 - py) / maxD * ESPALHA;
    const img = ctx.createImageData(W, H), d = img.data;
    for (let i = 3; i < d.length; i += 4) d[i] = 255;
    return new Promise(res => {
      const t0 = performance.now();
      function passo(agora) {
        const el = agora - t0;
        for (let i = 0, n = W * H; i < n; i++) {
          const k = Math.round(suave((el - atraso[i]) / LOCAL) * 255) * 3, o = i * 4;
          d[o] = tab[k]; d[o + 1] = tab[k + 1]; d[o + 2] = tab[k + 2];
        }
        ctx.putImageData(img, 0, 0);
        if (el < ESPALHA + LOCAL + 20) requestAnimationFrame(passo);
        else { corAtual = para; pintarLiso(para); res(); }
      }
      requestAnimationFrame(passo);
    });
  }

  /* ---------- dados ---------- */
  function fonteCss(f) { return f ? `font-family:'${f.familia}',var(--serif);font-weight:${f.peso};text-transform:${f.caixa};--esc:${f.escala || 1}` : ''; }
  function carregarFontes() {
    const fam = [...new Set(CASOS.map(c => c.fonte && c.fonte.google).filter(Boolean))];
    if (!fam.length) return;
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + fam.map(f => 'family=' + f).join('&') + '&display=swap';
    document.head.appendChild(l);
  }
  async function lerCasoJson(c) {
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(new URL('caso.json', c.url), { signal: ctl.signal, cache: 'no-cache' });
      if (!r.ok) return;
      const j = await r.json();
      ['frase', 'numero', 'feito', 'nota'].forEach(k => { if (j[k] !== undefined) c[k] = j[k]; });
    } catch (e) { /* sem caso.json: fica o casos.json */ }
  }

  /* ---------- a parede ---------- */
  const vigia = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; vigia.unobserve(e.target); acender(e.target);
  }), { rootMargin: '300px 0px' }) : null;
  const regua = new ResizeObserver(es => es.forEach(e => escalar(e.target)));
  function escalar(alvo) {
    const fr = alvo.querySelector('iframe'); if (!fr) return;
    const base = +fr.dataset.base || 1280; alvo.style.setProperty('--s', alvo.clientWidth / base);
  }
  function acender(tela) {
    const fr = tela.querySelector('iframe'); if (!fr || fr.src) return;
    fr.addEventListener('load', () => setTimeout(() => { fr.classList.add('pronto'); tela.closest('.tela').classList.add('ao-vivo'); }, 1200), { once: true });
    fr.src = fr.dataset.src;
  }
  function montarParede() {
    parede.innerHTML = '';
    CASOS.forEach((c, i) => {
      const vivo = !!c.url;
      const a = document.createElement(vivo ? 'a' : 'div');
      a.className = 'peca aparece' + (vivo ? '' : ' embreve');
      a.dataset.id = c.id;
      a.style.setProperty('--dur', (8 + (i * 1.7) % 4).toFixed(2) + 's');
      a.style.setProperty('--atraso', (-(i * 2.3) % 7).toFixed(2) + 's');
      a.style.setProperty('--rx', ((i % 3) - 1) * 1.6 + 1 + 'deg');
      a.style.setProperty('--ry', (i % 2 ? 3 : -3) + 'deg');
      let tela;
      if (!vivo) tela = `<div class="tela"><span>em breve</span></div>`;
      else if (c.tela === 'celular') tela = `<div class="tela celular"><span class="vivo">ao vivo</span><div class="moldura"><img src="${esc(c.capa)}" alt="" loading="lazy"><iframe data-src="${esc(c.url)}" data-base="390" title="${esc(c.nome)}, ao vivo" tabindex="-1" aria-hidden="true" referrerpolicy="no-referrer"></iframe></div></div>`;
      else tela = `<div class="tela"><span class="vivo">ao vivo</span><img src="${esc(c.capa)}" alt="" loading="lazy"><iframe data-src="${esc(c.url)}" data-base="1280" title="${esc(c.nome)}, ao vivo" tabindex="-1" aria-hidden="true" referrerpolicy="no-referrer"></iframe></div>`;
      const rot = vivo ? `${esc(c.selo)} · ${esc(c.area)}` : `${esc(c.area)} · em breve`;
      a.innerHTML = `<div class="flutua"><div class="ergue">${tela}<div class="legenda"><span class="nome" style="${fonteCss(c.fonte)}">${esc(c.nome)}</span><span class="rot">${rot}</span></div></div></div>`;
      if (vivo) {
        a.href = '#/' + c.id;
        a.setAttribute('aria-label', `${c.nome}: ${c.selo}, ${c.area}. Abrir o caso.`);
        const alvo = c.tela === 'celular' ? a.querySelector('.moldura') : a.querySelector('.tela');
        regua.observe(alvo);
        if (vigia) vigia.observe(alvo); else acender(alvo);
        a.addEventListener('click', ev => {
          if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
          const r = a.querySelector('.tela').getBoundingClientRect();
          origemClique = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        if (matchMedia('(hover: hover)').matches) {
          const er = a.querySelector('.ergue');
          a.addEventListener('mouseenter', () => { parede.classList.add('sobre'); a.classList.add('sobre-esta'); });
          a.addEventListener('mouseleave', () => { parede.classList.remove('sobre'); a.classList.remove('sobre-esta'); er.style.transform = ''; });
          a.addEventListener('mousemove', ev => {
            if (RM.matches) return;
            const r = a.getBoundingClientRect(), dx = (ev.clientX - r.left) / r.width - .5, dy = (ev.clientY - r.top) / r.height - .5;
            er.style.transform = `translateZ(40px) translateY(-6px) rotateX(${(-dy * 6).toFixed(2)}deg) rotateY(${(dx * 8).toFixed(2)}deg)`;
          });
        }
      }
      parede.appendChild(a);
    });
  }

  /* ---------- o caso ---------- */
  function renderCaso(c) {
    const i = CASOS.indexOf(c);
    const vivos = CASOS.filter(x => x.url);
    const prox = vivos[(vivos.indexOf(c) + 1) % vivos.length];
    const f = fonteCss(c.fonte);
    const cel = c.tela === 'celular';
    vistaCaso.style.cssText = `--c-fundo:${c.cores.fundo};--c-tinta:${c.cores.tinta};--c-acento:${c.cores.acento}`;
    const num = c.numero ? `<section class="bloco"><div class="aparece"><div class="c-num" style="${f}">${esc(c.numero.valor)}</div><p class="c-num-rot">${esc(c.numero.rotulo)}</p></div></section>` : '';
    const feito = c.feito && c.feito.length ? `<section class="bloco"><div class="aparece"><h2 class="c-tit">O que foi feito</h2><ul class="c-feito">${c.feito.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${c.porque ? `<p class="c-porque"><b>Por quê.</b> ${esc(c.porque)}</p>` : ''}</div></section>` : '';
    const caps = c.capturas && c.capturas.length ? `<section class="bloco"><div class="aparece"><h2 class="c-tit">Telas do trabalho</h2><div class="capturas">${c.capturas.map(p => `<figure class="${p.forma === 'alta' ? 'alta' : 'larga'}"><img src="${esc(p.img)}" alt="${esc(p.alt)}" loading="lazy"><figcaption>${esc(p.legenda)}</figcaption></figure>`).join('')}</div></div></section>` : '';
    vistaCaso.innerHTML = `
      <header class="c-topo aparece"><a class="volta" href="#/">← todos os casos</a><span class="fixo" style="${f}" aria-hidden="true">${esc(c.nome)}</span><a class="contato" href="mailto:atelie@gepeto.life">atelie@gepeto.life</a></header>
      <div class="corpo${RM.matches ? '' : ' focado'}">
        <section class="c-hero"><div class="aparece"><div class="selo"><b>${esc(c.selo)}</b><span>${esc(c.area)}${c.periodo ? ' · ' + esc(c.periodo) : ''}</span></div></div><h1 class="c-nome" style="${f}">${esc(c.nome)}</h1></section>
        <section class="vivo-bloco"><div class="aparece vivo-col">
          <h2 class="c-tit">O projeto, como está no ar hoje</h2>
          <div class="quadro${cel ? ' celular' : ''}"><img class="reserva" src="${esc(c.capa)}" alt="Captura de ${esc(c.nome)}"><iframe data-src="${esc(c.url)}" title="${esc(c.nome)}, ao vivo" referrerpolicy="no-referrer"></iframe></div>
          <div class="acoes"><a class="botao" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.linkRotulo || 'Ver no ar')} ↗</a><button class="sub" type="button" data-janela>ver em tela grande</button><span class="dica">dá para rolar dentro da tela</span></div>
        </div></section>
        <section class="bloco"><div class="aparece"><p class="c-frase" style="${f}">${esc(c.frase)}</p></div></section>
        ${num}${feito}
        ${caps}
        <section class="bloco c-fim"><div class="aparece">
          ${c.nota ? `<p class="c-nota">${esc(c.nota)}</p>` : ''}
          <div class="c-prox"><a href="#/${esc(prox.id)}" data-prox data-capa="${esc(prox.capa)}"><span class="prox-rot">Próximo caso</span><span class="prox-nome" style="${fonteCss(prox.fonte)}">${esc(prox.nome)}</span></a><a class="todos" href="#/">todos os casos</a></div>
        </div></section>
      </div>`;
    document.title = c.nome + ' · André Dib de Seixas';
    $('.volta', vistaCaso).addEventListener('click', voltarClique);
    $('.todos', vistaCaso).addEventListener('click', voltarClique);
    $('[data-prox]', vistaCaso).addEventListener('click', ev => { const r = ev.currentTarget.getBoundingClientRect(); origemClique = { x: r.left + 40, y: r.top + r.height / 2 }; });
    $('[data-janela]', vistaCaso).addEventListener('click', () => abrirJanela(c));
    return i;
  }
  function voltarClique(ev) {
    if (veioDaParede && history.length > 1) { ev.preventDefault(); history.back(); }
  }
  function ligarQuadro() {
    const q = $('.quadro', vistaCaso); if (!q) return;
    const fr = $('iframe', q);
    const ajusta = () => {
      const w = q.clientWidth, h = q.clientHeight;
      const base = q.classList.contains('celular') ? 390 : (w >= 560 ? 1280 : w);
      const s = w / base;
      fr.style.width = base + 'px'; fr.style.height = (h / s) + 'px'; fr.style.transform = `scale(${s})`;
    };
    ajusta(); new ResizeObserver(ajusta).observe(q);
    /* a captura fica à vista até a tela ao vivo terminar de carregar */
    fr.addEventListener('load', () => setTimeout(() => fr.classList.add('pronto'), 1200), { once: true }); // folga para a página terminar de se desenhar
    fr.src = fr.dataset.src;
  }

  /* destaque que guia a leitura e nome fixo no topo */
  let blocos = [];
  function foco() {
    if (atual === null) return;
    const topo = $('.c-topo', vistaCaso), hero = $('.c-nome', vistaCaso);
    if (topo && hero) topo.classList.toggle('mostra-nome', hero.getBoundingClientRect().bottom < 70);
    if (RM.matches || !blocos.length) return;
    const linha = innerHeight * .45, fim = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let melhor = blocos[0], md = Infinity;
    blocos.forEach(b => { const r = b.getBoundingClientRect(); const d = Math.abs(r.top + Math.min(r.height, innerHeight) / 2 - linha); if (d < md) { md = d; melhor = b; } });
    if (fim) melhor = blocos[blocos.length - 1];
    blocos.forEach(b => b.classList.toggle('aceso', b === melhor));
  }
  let pedido = false;
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { foco(); pedido = false; }); } }, { passive: true });

  /* ---------- o título que voa ---------- */
  function voar(de, para, corDe, corPara, dur) {
    if (RM.matches || !de || !para) return Promise.resolve();
    const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
    const fa = parseFloat(getComputedStyle(de).fontSize), fb = parseFloat(getComputedStyle(para).fontSize);
    const lh = parseFloat(getComputedStyle(para).lineHeight) || fb;
    if (b.height > lh * 1.6 || a.width < 2 || b.bottom < 0 || b.top > innerHeight) return Promise.resolve();
    const v = document.createElement('div');
    v.className = 'voo'; v.textContent = de.textContent;
    const cs = getComputedStyle(de);
    v.style.cssText = `font-family:${cs.fontFamily};font-weight:${cs.fontWeight};text-transform:${cs.textTransform};letter-spacing:${cs.letterSpacing};font-size:${fa}px;line-height:${cs.lineHeight};color:${corDe}`;
    document.body.appendChild(v);
    de.style.visibility = 'hidden'; para.style.visibility = 'hidden';
    const s = fb / fa;
    const cores = [0, .25, .5, .75, 1].map(t => Cor.mix(corDe, corPara, t));
    const k = [0, .25, .5, .75, 1].map((t, i) => ({ offset: t, color: cores[i] }));
    k[0].transform = `translate(${a.left}px,${a.top}px) scale(1)`;
    k[4].transform = `translate(${b.left}px,${b.top}px) scale(${s})`;
    const an = v.animate(k, { duration: dur, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
    return an.finished.catch(() => {}).then(() => { para.style.visibility = ''; de.style.visibility = ''; v.remove(); });
  }

  /* ---------- aparecer e sumir ---------- */
  function revelar(raiz, ox, oy, base, teto = Infinity) {
    const els = $$('.aparece', raiz);
    els.forEach(e => { e.classList.remove('ja', 'some'); });
    if (RM.matches) { els.forEach(e => e.classList.add('ja')); return; }
    els.forEach(e => {
      const r = e.getBoundingClientRect();
      const d = (r.bottom < 0 || r.top > innerHeight) ? 0 : Math.hypot(r.left + r.width / 2 - ox, r.top + Math.min(r.height, innerHeight) / 2 - oy);
      e.style.setProperty('--d', Math.round(base + Math.min(d * .32, teto)) + 'ms');
    });
    void document.body.offsetHeight;
    setTimeout(() => els.forEach(e => e.classList.add('ja')), 20);
  }
  function esconder(raiz, primeiroEl) {
    if (RM.matches) return;
    $$('.aparece', raiz).forEach(e => { e.style.setProperty('--d', e === primeiroEl ? '120ms' : '0ms'); e.classList.add('some'); });
  }

  function aparecerSo(el) {
    el.style.visibility = '';
    if (RM.matches) return;
    el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 60, easing: 'cubic-bezier(.2,.6,.2,1)', fill: 'backwards' });
  }

  /* ---------- rotas ---------- */
  async function abrir(c, primeira) {
    const de = atual === null ? PAPEL : CASOS.find(x => x.id === atual).cores;
    const origem = origemClique || { x: innerWidth / 2, y: primeira ? 0 : innerHeight / 2 };
    origemClique = null;
    let nomeCard = null, corDe = de.tinta;
    if (atual === null) {
      rolagemParede = scrollY;
      veioDaParede = !primeira;
      const card = $(`.peca[data-id="${c.id}"]`, parede);
      if (!primeira && card) nomeCard = $('.nome', card);
      esconder(inicio, card);
    } else {
      veioDaParede = false;
      vistaCaso.classList.remove('assentado');
      esconder(vistaCaso, null);
    }
    const ondaPronta = onda(de.fundo, c.cores.fundo, origem.x, origem.y);
    // um clone do nome fica no lugar enquanto a parede some
    let clone = null;
    if (nomeCard && !RM.matches) {
      const r = nomeCard.getBoundingClientRect(), cs = getComputedStyle(nomeCard);
      clone = nomeCard.cloneNode(true);
      clone.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;margin:0;z-index:30;white-space:nowrap;font-size:${cs.fontSize};line-height:${cs.lineHeight};color:${corDe}`;
      document.body.appendChild(clone);
    }
    if (!RM.matches && !primeira) await espera(340);
    inicio.hidden = true;
    vistaCaso.hidden = false;
    renderCaso(c);
    atual = c.id;
    window.scrollTo(0, 0);
    const heroNome = $('.c-nome', vistaCaso);
    if (clone) {
      heroNome.style.visibility = 'hidden';
      revelar(vistaCaso, origem.x, origem.y, 40, 160);
      const voo = voar(clone, heroNome, corDe, c.cores.tinta, 820);
      clone.remove();
      if (heroNome.style.visibility === 'hidden' && !document.querySelector('.voo')) aparecerSo(heroNome);
      await voo;
      heroNome.style.visibility = '';
    } else {
      revelar(vistaCaso, origem.x, origem.y, 40, 160);
      aparecerSo(heroNome);
    }
    blocos = $$('.corpo .bloco', vistaCaso); foco();
    await ondaPronta;
    vistaCaso.classList.add('assentado');
    ligarQuadro();
    new Image().src = $('[data-prox]', vistaCaso).dataset.capa; // a captura do próximo caso já fica em cache
    const foca = $('.volta', vistaCaso); if (foca && !primeira) foca.focus({ preventScroll: true });
  }

  async function voltar() {
    const c = CASOS.find(x => x.id === atual);
    const hero = $('.c-nome', vistaCaso), fixo = $('.c-topo .fixo', vistaCaso);
    const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).opacity > .5; };
    const deEl = vis(hero) ? hero : (vis(fixo) ? fixo : null);
    let clone = null;
    if (deEl && !RM.matches) {
      const r = deEl.getBoundingClientRect(), cs = getComputedStyle(deEl);
      clone = deEl.cloneNode(true);
      clone.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;margin:0;z-index:30;white-space:nowrap;transform:none;opacity:1;font-size:${cs.fontSize};line-height:${cs.lineHeight};color:${c.cores.tinta}`;
      document.body.appendChild(clone);
    }
    vistaCaso.classList.remove('assentado');
    esconder(vistaCaso, null);
    if (!RM.matches) await espera(320);
    vistaCaso.hidden = true; vistaCaso.innerHTML = ''; blocos = [];
    inicio.hidden = false; atual = null; document.title = 'André Dib de Seixas · casos';
    $$('.aparece', inicio).forEach(e => e.classList.remove('ja', 'some'));
    window.scrollTo(0, rolagemParede);
    const card = $(`.peca[data-id="${c.id}"]`, parede);
    let ox = innerWidth / 2, oy = innerHeight / 2, nomeCard = null;
    if (card) {
      const r = $('.tela', card).getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { window.scrollTo(0, scrollY + r.top - innerHeight * .25); }
      const r2 = $('.tela', card).getBoundingClientRect();
      ox = r2.left + r2.width / 2; oy = Math.min(Math.max(r2.top + r2.height / 2, 0), innerHeight);
      nomeCard = $('.nome', card);
    }
    const ondaPronta = onda(c.cores.fundo, PAPEL.fundo, ox, oy);
    revelar(inicio, ox, oy, 160);
    if (clone && nomeCard) {
      nomeCard.closest('.peca').classList.add('ja');
      nomeCard.closest('.peca').style.setProperty('--d', '0ms');
      const v = voar(clone, nomeCard, c.cores.tinta, PAPEL.tinta, 820);
      clone.remove();
      await v;
    } else if (clone) clone.remove();
    await ondaPronta;
    const f = card && card.matches('a') ? card : null; if (f) f.focus({ preventScroll: true });
  }

  let fila = Promise.resolve();
  function rotear(primeira) {
    fila = fila.then(async () => {
      const m = location.hash.match(/^#\/(.+)$/);
      const c = m ? CASOS.find(x => x.id === decodeURIComponent(m[1]) && x.url) : null;
      if (c) { if (atual !== c.id) await abrir(c, primeira); }
      else if (atual !== null) await voltar();
      else if (primeira) { revelar(inicio, innerWidth / 2, 0, 80); }
    }).catch(e => { console.warn(e); });
  }

  /* ---------- janela grande ---------- */
  const janela = $('#janela'), jq = $('#janela-quadro');
  let antesDaJanela = null;
  function abrirJanela(c) {
    antesDaJanela = document.activeElement;
    $('#janela-nome').textContent = c.nome; $('#janela-aba').href = c.url;
    jq.src = c.url; janela.hidden = false; $('#janela-fecha').focus();
  }
  function fecharJanela() { janela.hidden = true; jq.removeAttribute('src'); if (antesDaJanela) antesDaJanela.focus(); }
  $('#janela-fecha').addEventListener('click', fecharJanela);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !janela.hidden) fecharJanela(); });

  /* ---------- início ---------- */
  addEventListener('resize', () => { medirOnda(); foco(); });
  medirOnda();
  fetch('casos.json', { cache: 'no-cache' }).then(r => r.json()).then(async j => {
    CASOS = j.casos.filter(c => c.ativo !== false);
    carregarFontes();
    montarParede();
    rotear(true);
    addEventListener('hashchange', () => rotear(false));
    const extra = CASOS.filter(c => c.casoJson && c.url);
    if (extra.length) { await Promise.all(extra.map(lerCasoJson)); }
  }).catch(() => { parede.innerHTML = '<p>Não foi possível carregar a lista de casos. Escreva para atelie@gepeto.life.</p>'; });
})();
