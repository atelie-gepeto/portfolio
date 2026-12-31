/* O passeio. A rolagem do navegador não é tocada: o palco é position:sticky e tudo aqui só lê a posição.
   Os casos, a ordem, os textos, as cores e as letras vêm de casos.json. */
(async function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { lim, faixa, suave, mistura, novo, ver } = window.UTIL, raiz = document.documentElement;
  const PAPEL = '#efede6', ESCURA = '#1f2622', RESPIRO = .5, VIRA = -.05;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  let dados; try { dados = await (await fetch('casos.json', { cache: 'no-cache' })).json(); } catch (e) { $('#casos').innerHTML = '<p class="sem-js">Os casos não carregaram. Recarregue a página ou escreva para atelie@gepeto.life.</p>'; return; }
  const todos = dados.casos.filter(c => c.ativo !== false && c.url);

  /* ---------- cor ---------- */
  const hexArr = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), arrHex = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join('');
  const lum = c => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const PRETO = [0, 0, 0], BRANCO = [255, 255, 255];
  /* cor de cada caso: a ajustada para o passeio ou a da marca; se a da marca é quase o papel, a mudança não se veria, e entra o acento dela */
  function cores(c) {
    if (c.passeio && c.passeio.cores) return c.passeio.cores;
    const k = c.cores || { fundo: '#1f2622', tinta: '#efede6', acento: '#1f2622' }; let { fundo, tinta } = k;
    if (contraste(hexArr(fundo), hexArr(PAPEL)) < 1.25 && Math.max(...hexArr(fundo)) - Math.min(...hexArr(fundo)) < 60) { tinta = [k.tinta, k.fundo, '#ffffff', '#000000'].sort((a, b) => (contraste(hexArr(b), hexArr(k.acento)) >= 4.6) - (contraste(hexArr(a), hexArr(k.acento)) >= 4.6))[0]; fundo = k.acento; }
    if (contraste(hexArr(fundo), hexArr(tinta)) < 4.5) tinta = contraste(hexArr(fundo), BRANCO) > contraste(hexArr(fundo), PRETO) ? '#ffffff' : '#000000';
    return { fundo, tinta };
  }
  const letra = c => { const f = c.fonte || {}; return `font-family:'${esc(f.familia || 'Instrument Sans')}',sans-serif;font-weight:${f.peso || 600};text-transform:${f.caixa || 'none'}`; };
  new Set(todos.map(c => c.fonte && c.fonte.google).filter(Boolean)).forEach(f => { const l = novo('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f}&display=swap`; document.head.append(l); });

  /* ---------- montagem ---------- */
  /* imagem da página que falha tenta de novo antes de o caso usar a reserva */
  const denovo = new WeakMap();
  document.addEventListener('error', e => { const im = e.target, n = denovo.get(im) || 0; if (im.tagName !== 'IMG' || n > 2) return; e.stopImmediatePropagation(); denovo.set(im, n + 1); setTimeout(() => { im.src = im.getAttribute('src'); }, 600 * 2 ** n); }, true);
  function quebra(nome) { const w = nome.split(' '); if (w.length < 2) return [nome]; let m = null, r; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), t = Math.max(a.length, b.length); if (m === null || t < m) { m = t; r = [a, b]; } } return r; }
  const selo = c => `<p class="selo"><b>${esc(c.selo)}</b><span>${esc(c.area)}</span></p>`;
  const picture = (id, sufixo = '') => `<picture><source media="(max-width:800px)" srcset="img/telas/${id}-${sufixo ? sufixo + '-' : ''}celular.webp"><img src="img/telas/${id}-${sufixo || 'larga'}.webp" alt="" draggable="false"></picture>`;
  const casos = todos.map((c, i) => {
    const px = c.passeio || {}, G = GESTOS[px.gesto] || GESTOS.padrao, cor = cores(c), num = px.numero || c.numero, el = novo('section', 'caso'); el.id = c.id; el.setAttribute('aria-labelledby', 'n-' + c.id);
    const P = { numero: num ? `<p class="num">${esc(num.valor)}</p><p class="rot">${esc(num.rotulo)}${num.nota ? `<small>${esc(num.nota)}</small>` : ''}</p>` : '', fala: px.fala ? `<p class="fala">${esc(px.fala)}</p>` : '', feito: `<p class="feito"><b>O que foi feito</b>${esc(px.resumo || (c.feito || []).join(' '))}</p>` };
    const nota = px.nota || c.nota, ap = px.aparelhos;
    el.innerHTML = `<div class="palco"><div class="titulo">${selo(c)}<h2 id="n-${c.id}" class="nome" style="${letra(c)}">${(px.linhas || quebra(c.nome)).map(l => `<span>${esc(l)}</span>`).join(' ')}</h2></div>
      <button class="abrir" type="button">Ver ao vivo<span class="so-leitor">: ${esc(c.nome)}</span></button>
      <div class="texto frase"><p>${esc(px.frase || c.frase)}</p>${nota ? `<p class="nota">${esc(nota)}</p>` : ''}</div>
      <div class="texto dado">${G.dado ? G.dado(c, px, P) : (P.numero ? `<div class="conta">${P.numero}</div>` : '') + P.fala + P.feito}</div>
      <div class="tela${ap ? ' aparelhos' : ''}" aria-hidden="true"><div class="folha">${ap ? ap.map((a, j) => `<img class="${['lado a', 'lado b', 'meio'][j]}" src="img/telas/${a.arquivo}.webp" alt="" draggable="false">`).join('') : `<div class="vidro">${picture(c.id, G.longa ? 'longa' : '')}</div>`}</div></div>
      <div class="gesto ${G.classe}" aria-hidden="true"></div></div>`;
    /* captura que falta: sem a comprida, usa a da primeira tela; sem nenhuma, a moldura diz o nome do caso */
    $$('.vidro img', el).forEach(im => im.addEventListener('error', () => { const s = im.previousElementSibling; if (s && im.src.includes('-longa')) { s.srcset = `img/telas/${c.id}-celular.webp`; im.src = `img/telas/${c.id}-larga.webp`; } else { const v = im.closest('.vidro'); v.classList.add('sem-captura'); v.dataset.nome = c.nome; } }));
    const telas = px.telas || (px.curto ? 2.35 + (G.segura || 0) : G.telas); el.style.setProperty('--telas', telas); el.style.setProperty('--fam', `'${(c.fonte || {}).familia || 'Instrument Sans'}'`); el.style.setProperty('--peso', (c.fonte || {}).peso || 600);
    el.style.setProperty('--cf', cor.fundo); el.style.setProperty('--ct', cor.tinta); $('#casos').append(el);
    const k = { el, id: c.id, i, caso: c, px: { ...px }, G, cor, telas, palco: $('.palco', el), nome: $('.nome', el), titulo: $('.titulo', el), frase: $('.frase', el), dado: $('.dado', el), tela: $('.tela', el), gesto: $('.gesto', el), abrir: $('.abrir', el), escuro: contraste(hexArr(cor.tinta), BRANCO) < contraste(hexArr(cor.tinta), PRETO) };
    k.caso = { ...c, numero: num }; G.monta(k); return k;
  });
  /* passagem quando um dos dois casos tem letra clara. Do claro para o escuro, a cor passa pelo papel; do escuro para o claro, vai direto;
     entre dois escuros, também pelo papel, e a letra vira duas vezes, com um piscar suave em cada virada. A imagem do anterior sobe inteira; só o texto dele se apaga. */
  casos.forEach((c, i) => {
    const dep = casos[i + 1], ant = casos[i - 1];
    c.troca = (dep ? c.escuro || dep.escuro : c.escuro) ? (dep ? dep.cor : { fundo: PAPEL, tinta: ESCURA }) : null; c.direta = !!(ant && (ant.escuro || c.escuro)); c.dupla = !!(c.troca && dep && c.escuro && dep.escuro); c.via = c.troca && !c.escuro ? PAPEL : null; c.entra = c.direta && !ant.dupla;
    /* a passagem dupla é mais longa: o caso ganha essa rolagem, para o gesto terminar no mesmo ponto de antes */
    if (c.dupla) c.el.style.setProperty('--telas', c.telas += .3); c.ant = ant;
    c.jan = [...(!i && c.escuro ? [-1.23, -.82] : [-.52, .08]), -.06, .44]; if (!i && c.escuro) c.el.style.setProperty('--antes', RESPIRO);
  });
  /* ilustração usada como máscara não avisa quando falha: uma cópia testa e, se preciso, troca o endereço */
  $$('.vaso i').forEach(d => {
    const u = new URL(d.style.getPropertyValue('--traco').split('"')[1], new URL('css/', document.baseURI)).href, t = new Image(); let n = 0;
    t.onerror = () => { if (n < 4) setTimeout(() => { t.src = u + '?t=' + n; }, 600 * 2 ** n++); };
    t.onload = () => { if (n) d.style.setProperty('--traco', 'url("' + t.src + '")'); };
    t.src = u;
  });
  const indice = $('#indice');
  $('.indice-nomes').innerHTML = todos.map(c => `<li><a href="#/${c.id}" style="${letra(c)}">${esc(c.nome)}</a></li>`).join('');
  /* créditos: os do gesto e os da entrada, na ordem da página */
  const cred = casos.map(c => c.G.creditos || c.px.creditos).filter(Boolean);
  if (cred.length) { $('#creditos').hidden = false; $('#creditos p').textContent = cred.join('. ') + '.'; }

  /* ---------- medidas ---------- */
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const med = { H: 1, W: 1, cel: false }; let calmo = false;
  const largura = el => { const f = el.style.fontSize; el.style.fontSize = '100px'; const r = document.createRange(); let m = 0; (el.children.length ? [...el.children] : [el]).forEach(s => { r.selectNodeContents(s); m = Math.max(m, r.getBoundingClientRect().width); }); el.style.fontSize = f; return m / 100; };
  function medir() {
    calmo = RM.matches; raiz.classList.toggle('calmo', calmo); med.W = raiz.clientWidth; med.cel = med.W <= 800; const { W, cel } = med;
    casos.forEach(c => {
      c.nome.style.transform = ''; const n = c.nome.children.length, t = c.px.tamanho;
      if (t) { c.nome.style.lineHeight = t.linha; c.nome.style.fontSize = cel ? t.cel + 'vw' : `min(${t.vw}vw,${t.svh}svh)`; }
      else { const em = largura(c.nome); c.nome.style.lineHeight = 1; c.nome.style.fontSize = cel ? Math.min(23, 88 / em) + 'vw' : `min(${Math.min(15, 80 / em).toFixed(2)}vw,${Math.min(27, 48 / n).toFixed(1)}svh)`; }
      if (calmo) { [c.titulo, c.frase, c.dado, c.tela, c.gesto, c.abrir].forEach(e => e.removeAttribute('style')); c.G.parado(c, med); return; }
      c.y = c.el.offsetTop; med.H = c.palco.offsetHeight; if (!c.i) c.jan[0] = Math.max(c.jan[0], .04 - c.y / med.H); c.fim = c.el.offsetHeight / med.H - 1;
      c.esc = Math.min((cel ? W * .5 : W * .235) / c.nome.offsetWidth, cel ? .46 : 1);
      c.el.style.setProperty('--selo-h', $('.selo', c.el).offsetHeight + 'px'); c.el.style.setProperty('--nome-p', c.nome.offsetHeight * c.esc + 'px');
      /* no celular, imagem e gesto começam abaixo do texto mais alto do caso */
      if (cel) c.el.style.setProperty('--sob', Math.max(c.frase.offsetTop + c.frase.offsetHeight, c.dado.offsetTop + c.dado.offsetHeight) + 14 + 'px');
      if (c.G.mede) c.G.mede(c, med);
      /* até onde desce a imagem com que o caso termina */
      const e = c.px.curto || c.G.abre || c.G.fica ? c.tela : c.gesto; c.pe = e.offsetTop + e.offsetHeight * (e === c.tela && !cel ? .5 : 1);
      if (c.direta) c.sobe = lim(med.H + c.titulo.offsetTop - c.ant.pe - 16, 0, med.H * .25);
    });
  }

  /* ---------- cor: do papel ao cliente e de volta, presa à rolagem ---------- */
  /* fundo em que tinta preta e branca têm o mesmo contraste (4,58:1): é ali que a tinta vira */
  const meio = (a, b) => { let x = 0, y = 1; for (let i = 0; i < 20; i++) { const m = (x + y) / 2, f = Cor.mixArr(a, b, m); contraste(f, PRETO) > contraste(f, BRANCO) ? x = m : y = m; } return x; };
  casos.forEach(c => {
    c.meio = c.escuro ? meio(PAPEL, c.cor.fundo) : 1;
    if (!c.troca) return;
    if (c.dupla) { c.m1 = 1 - meio(PAPEL, c.cor.fundo); c.m2 = meio(PAPEL, c.troca.fundo); return; }
    /* t em que a tinta vira: o ponto do último trecho em que preto e branco contrastam igual */
    const de = c.via || c.cor.fundo, m = c.escuro ? 1 - meio(c.troca.fundo, de) : meio(de, c.troca.fundo);
    c.vira = c.via ? .45 + .55 * m : m; c.puras = c.escuro ? ['#ffffff', '#000000'] : ['#000000', '#ffffff'];
  });
  /* escuro → papel → escuro; d = telas depois do fim do caso */
  const X1 = -.3, NOPAPEL = -.13, X2 = .06, FORA = .42;
  const piscar = d => faixa(Math.min(Math.abs(d - X1), Math.abs(d - X2)), .002, .045);
  function corDupla(c, d) {
    if (d < NOPAPEL) {
      const u = d < X1 ? c.m1 * faixa(d, -.56, X1) ** 1.3 : c.m1 + (1 - c.m1) * faixa(d, X1, NOPAPEL);
      return { fundo: Cor.mixArr(c.cor.fundo, PAPEL, u), tinta: d < X1 ? Cor.mix(c.cor.tinta, '#ffffff', Math.min(1, u / c.m1 * 1.6)) : Cor.mix('#000000', ESCURA, faixa(u, .75, 1)) };
    }
    const v = d < X2 ? c.m2 * faixa(d, NOPAPEL, X2) : 1 - (1 - c.m2) * (1 - faixa(d, X2, FORA)) ** 2;
    return { fundo: Cor.mixArr(PAPEL, c.troca.fundo, v), tinta: d < X2 ? Cor.mix(ESCURA, '#000000', Math.min(1, v / c.m2 * 2)) : Cor.mix('#ffffff', c.troca.tinta, faixa((v - c.m2) / (1 - c.m2), .3, 1)) };
  }
  const fundoEm = (c, t) => !c.via ? Cor.mixArr(c.cor.fundo, c.troca.fundo, t) : t < .45 ? Cor.mixArr(c.cor.fundo, c.via, t / .45) : Cor.mixArr(c.via, c.troca.fundo, (t - .45) / .55);
  function corEm(y) {
    for (const c of casos) {
      const p = (y - c.y) / med.H, [a, b, d, e] = c.jan; if (p < a && !c.direta) break;
      if (c.dupla && p > c.fim - .56) { if (p >= c.fim + FORA) continue; return corDupla(c, p - c.fim); }
      if (c.troca && p > c.fim - (c.via ? .5 : .42)) {
        if (p >= c.fim + .32) continue;
        const x = c.fim + VIRA, m = c.vira, t = p < x ? m * (c.via ? faixa(p, c.fim - .5, x) ** 1.1 : faixa(p, c.fim - .42, x) ** 1.4) : 1 - (1 - m) * (1 - faixa(p, x, c.fim + .32)) ** 2, tinta = t < m ? Cor.mix(c.cor.tinta, c.puras[0], Math.min(1, t / m * 1.6)) : Cor.mix(c.puras[1], c.troca.tinta, faixa((t - m) / (1 - m), .3, 1));
        return { fundo: fundoEm(c, t), tinta };
      }
      if (c.troca || p < c.fim + e) {
        const t = suave(Math.min(c.direta ? 1 : faixa(p, a, b), c.troca ? 1 : 1 - faixa(p, c.fim + d, c.fim + e))), f = Cor.mixArr(PAPEL, c.cor.fundo, t);
        return { fundo: f, tinta: !c.escuro ? Cor.mix(ESCURA, c.cor.tinta, t) : t < c.meio ? Cor.mix(ESCURA, '#000000', t / c.meio) : Cor.mix('#ffffff', c.cor.tinta, (t - c.meio) / (1 - c.meio)) };
      }
    }
    return { fundo: hexArr(PAPEL), tinta: ESCURA };
  }
  const meta = $('meta[name=theme-color]');
  function pintar(y) {
    const r = calmo ? { fundo: hexArr(PAPEL), tinta: ESCURA } : corEm(y);
    const rgb = `rgb(${r.fundo})`; raiz.style.setProperty('--fundo', rgb); raiz.style.setProperty('--tinta', r.tinta); meta.content = rgb;
  }

  /* ---------- cena de um caso; p = telas roladas desde que o palco parou, no ritmo do caso ---------- */
  /* antes de uma troca de tinta, o caso se apaga antes de a cor passar pelo meio */
  function apagar(c, real) {
    const s = c.dupla ? piscar(real - c.fim) : c.troca ? 1 - faixa(real, c.fim - .18, c.fim + VIRA - .02) : 1; c.titulo.style.opacity = c.entra ? Math.min(s, faixa(real, -1 + VIRA + .01, -.98)) : c.ant && c.ant.dupla && real < -.5 ? piscar(real + 1) : s;
    /* depois de uma troca, o nome entra antes e assenta com a rolagem, sem encostar na imagem que sobe */
    if (c.direta) { const l = `0 ${(-c.sobe * (1 - suave(faixa(real, -.95, -.12)))).toFixed(1)}px`; c.titulo.style.translate = l; if (c.G.abre) c.abrir.style.translate = c.dado.style.translate = c.gesto.style.translate = l; }
    return s;
  }
  /* caso que já entra pelo gesto: nome pequeno e gesto primeiro; depois a tela, com a frase */
  function cenaGesto(c, p) {
    const { W, H, cel } = med, some = apagar(c, p), sai = suave(faixa(p, .98, 1.5)), chega = suave(faixa(p, 1.0, 1.6)), q = 1 - chega;
    c.nome.style.transform = `scale(${c.esc.toFixed(4)})`; c.abrir.style.opacity = some; c.abrir.style.pointerEvents = some > .5 ? '' : 'none';
    ver(c.dado, 1 - faixa(p, .9, 1.06)); c.dado.style.transform = `translateY(${(-faixa(p, .9, 1.1) * 18).toFixed(1)}px)`;
    /* no celular ela se apaga no lugar, para não cruzar o nome */
    ver(c.gesto, cel ? 1 - faixa(p, .98, 1.18) : 1 - faixa(p, 1.3, 1.5)); c.gesto.style.transform = `translateY(${(cel ? -sai * 60 : -sai * H * 1.05).toFixed(1)}px)`; if (p < 1.5) c.G.anda(c, faixa(p, -.4, .8), p, med);
    ver(c.frase, faixa(p, 1.1, 1.3) * some); c.frase.style.transform = `translateY(${((1 - faixa(p, 1.1, 1.32)) * 24).toFixed(1)}px)`;
    c.tela.style.transform = `translate3d(${(cel ? 0 : -W * .06 * q).toFixed(1)}px,${(q * H * 1.05).toFixed(1)}px,${(-160 * q).toFixed(1)}px) rotateX(${(-52 * q).toFixed(2)}deg)`; c.tela.style.visibility = p < .95 ? 'hidden' : '';
  }
  /* versão curta: as mesmas partes em metade da rolagem. O nome já encolhe ao chegar, o gesto acompanha a frase
     e dá lugar à tela, que fica até o fim com o que foi feito. Sem gesto próprio, a tela entra antes e percorre a página. */
  function cenaCurta(c, p) {
    const { W, H, cel } = med, fica = c.G.fica, s = c.G.segura || 0, some = apagar(c, p), enc = suave(faixa(p, -.12, .2)), q = 1 - suave(fica ? faixa(p, .02, .42) : faixa(p, .56 + s, .84 + s)), sai = suave(faixa(p, .56 + s, .82 + s));
    c.nome.style.transform = `scale(${mistura(1, c.esc, enc).toFixed(4)})`;
    ver(c.frase, faixa(p, .12, .24) * (1 - faixa(p, .6 + s, .67 + s))); c.frase.style.transform = `translateY(${((1 - faixa(p, .12, .26)) * 24 - faixa(p, .6 + s, .68 + s) * 18).toFixed(1)}px)`;
    const op = faixa(p, .12, .24) * some; c.abrir.style.opacity = op.toFixed(3); c.abrir.style.pointerEvents = op > .5 ? '' : 'none';
    const d = faixa(p, .66 + s, .72 + s); ver(c.dado, d * some); c.dado.style.transform = `translateY(${((1 - d) * 24).toFixed(1)}px)`;
    if (fica) c.G.anda(c, faixa(p, .45, c.fim - .15), p, med);
    else { ver(c.gesto, faixa(p, .06, .14) * (1 - (cel ? faixa(p, .56 + s, .68 + s) : faixa(p, .7 + s, .82 + s)))); c.gesto.style.transform = `translateY(${(cel ? -sai * 60 : -sai * H * 1.05).toFixed(1)}px)`; if (p < .85 + s) c.G.anda(c, faixa(p, .06, .5), p, med); }
    const lado = c.G.entra === 'lado' && !cel, rx = (c.G.entra === 'queda' ? -56 : lado ? 12 : 50) * q;
    c.tela.style.transform = `translate3d(${(cel ? 0 : (lado ? W * .5 : -W * .06) * q).toFixed(1)}px,${(q * H * (lado ? .5 : 1.05)).toFixed(1)}px,${(-160 * q).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${((lado ? -48 : 0) * q).toFixed(2)}deg)`; c.tela.style.visibility = q > .995 ? 'hidden' : '';
  }
  function cena(c, real) {
    if (c.px.curto) return cenaCurta(c, real);
    if (c.G.abre) return cenaGesto(c, real);
    const { W, H, cel } = med, k = c.G.ritmo, ini = c.G.inicio || 0, p = ini + (real < 0 ? real : real / k), f = ini + c.fim / k, fica = c.G.fica;
    const chega = suave(faixa(p, .16, .9)), enc = suave(faixa(p, .03, .62)), sai = fica ? 0 : suave(faixa(p, 1.45, 2.1)), g = faixa(p, 1.95, f - .3 - (c.dupla ? .3 / k : 0));
    const some = apagar(c, real);
    c.nome.style.transform = `scale(${mistura(1, c.esc, enc).toFixed(4)})`;
    ver(c.frase, faixa(p, .62, .92) * (1 - faixa(p, 1.5, 1.75))); c.frase.style.transform = `translateY(${((1 - faixa(p, .62, .95)) * 24 - faixa(p, 1.5, 1.8) * 18).toFixed(1)}px)`;
    const op = faixa(p, .62, .92) * some; c.abrir.style.opacity = op.toFixed(3); c.abrir.style.pointerEvents = op > .5 ? '' : 'none';
    /* a tela: chega deitada, levanta, para; depois vai embora para cima */
    const antes = faixa(p, -1, .08), q = 1 - chega, queda = c.G.entra === 'queda', lado = c.G.entra === 'lado' && !cel;
    const y = mistura(mistura(cel ? .2 : .42, cel ? .22 : .55, antes), 0, chega) * H - sai * H * 1.15;
    const rx = (queda ? mistura(-64, -50, antes) : lado ? 12 : mistura(58, 44, antes)) * q - sai * 34, z = -160 * q - sai * 260;
    const x = cel ? 0 : (lado ? W * .16 : -W * .09) * q + sai * W * .05, ry = lado ? -48 * q : 0;
    c.tela.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(sai * 5).toFixed(2)}deg)`;
    c.tela.style.zIndex = cel && sai > 0 ? 5 : ''; c.tela.style.visibility = sai > .995 ? 'hidden' : ''; 
    const d = faixa(p, 1.72, 2); ver(c.dado, d * some); c.dado.style.transform = `translateY(${((1 - d) * 24).toFixed(1)}px)`;
    ver(c.gesto, faixa(p, 1.65, 1.95) * (c.G.solido ? 1 : some)); if (c.G.solido) c.gesto.querySelector('.esquema').style.opacity = some;
    if (p > 1.4 || p < 0) c.G.anda(c, g, p, med);
  }

  /* ---------- relógio: segue a rolagem com um leve atraso, para nada dar tranco ---------- */
  let ys = scrollY, ult = 0, pedido = 0;
  function quadro(agora) {
    pedido = 0; const dt = Math.min(50, agora - ult || 16), alvo = Math.max(0, scrollY); ult = agora;
    if (calmo) { pintar(alvo); return; }
    ys += (alvo - ys) * (1 - Math.exp(-dt / 75)); if (Math.abs(alvo - ys) < .4) ys = alvo;
    pintar(ys); casos.forEach(c => { const p = (ys - c.y) / med.H; if (p > -1.3 && p < c.fim + 1.3) cena(c, p); }); marcar(ys);
    if (ys !== alvo) pedir(); else ult = 0;
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(quadro); }
  const agora = $('.agora'); let marcado;
  function marcar(y) {
    let quem = null, pr = 0; casos.forEach(c => { const p = (y - c.el.offsetTop) / innerHeight, fim = c.el.offsetHeight / innerHeight - (calmo ? 0 : 1); if (p > -.5 && p < fim + .5) { quem = c; pr = faixa(p, 0, fim); } });
    const t = quem ? quem.caso.nome : ''; if (t !== marcado) { marcado = t; agora.textContent = t; $$('a', indice).forEach(a => a.getAttribute('href') === '#/' + (quem && quem.id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    agora.style.setProperty('--p', pr.toFixed(3));
  }
  addEventListener('scroll', () => { if (calmo) marcar(scrollY); else pedir(); }, { passive: true });
  function refazer() { medir(); if (calmo) { pintar(scrollY); marcar(scrollY); } else { ys = scrollY; pedir(); } }
  let larg = innerWidth, alt = innerHeight;
  addEventListener('resize', () => { if (innerWidth === larg && Math.abs(innerHeight - alt) < 120 && innerWidth <= 800) return; larg = innerWidth; alt = innerHeight; refazer(); });
  RM.addEventListener('change', refazer); addEventListener('imagem', refazer);

  /* ---------- atalho e links diretos: #/id, como no endereço já publicado (e #id) ---------- */
  function achar(h) { const id = decodeURIComponent(h || '').replace(/^#\/?/, ''); return id && document.getElementById(id); }
  /* onde o link direto para: a frase e o "Ver ao vivo" já estão na tela */
  const parada = c => c.px.curto ? .42 : c.G.parada || (1.12 - (c.G.inicio || 0)) * c.G.ritmo;
  function ir(alvo, hash, liso) {
    const caso = casos.find(c => c.el === alvo), y = alvo.getBoundingClientRect().top + scrollY;
    const topo = caso && !calmo ? caso.y + parada(caso) * med.H : y;
    const longe = Math.abs(topo - scrollY) > innerHeight * 3; scrollTo({ top: topo, behavior: liso && !longe && !calmo ? 'smooth' : 'instant' }); if (longe || !liso) { ys = scrollY; pedir(); }
    if (hash) history.replaceState(history.state, '', hash);
    const t = $('h1, h2', alvo) || alvo; t.tabIndex = -1; t.style.outline = 'none'; t.focus({ preventScroll: true });
  }
  addEventListener('hashchange', () => { const a = achar(location.hash); if (a && !jan.open) ir(a, null, false); });
  $('.casa').addEventListener('click', e => { e.preventDefault(); ir($('#inicio'), location.pathname + location.search, true); });
  $('.pula').addEventListener('click', e => { e.preventDefault(); if (casos[0]) ir(casos[0].el, '#/' + casos[0].id, true); });
  $('#abre-indice').addEventListener('click', () => { raiz.classList.add('preso'); indice.showModal(); const a = $('[aria-current]', indice) || $('a', indice); if (a) a.focus({ preventScroll: true }); });
  indice.addEventListener('close', () => raiz.classList.remove('preso')); $('.fecha', indice).addEventListener('click', () => indice.close());
  $$('a', indice).forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const h = a.getAttribute('href'); indice.close(); ir(achar(h), h, false); }));
  /* teclado: se o foco cai num botão ainda escondido, o passeio vai até a parte em que ele aparece */
  casos.forEach(c => c.abrir.addEventListener('focus', () => { if (calmo || !c.abrir.matches(':focus-visible')) return; const p = (scrollY - c.y) / med.H; if (p < (c.G.abre ? 0 : parada(c) - .1) || p > c.fim - .14) scrollTo({ top: c.y + med.H * parada(c), behavior: 'smooth' }); }));

  /* ---------- projeto ao vivo: só existe depois do clique ---------- */
  const jan = $('#janela'), caixa = $('.quadro'); let volta = 0, quem = null;
  function abrirVivo(c, botao) {
    volta = scrollY; quem = botao; $('#janela-nome').textContent = c.nome; $('#janela-aba').href = c.url; caixa.classList.toggle('celular', c.tela === 'celular');
    const fr = novo('iframe'); fr.title = c.nome + ', ao vivo'; fr.referrerPolicy = 'no-referrer'; fr.addEventListener('load', () => fr.classList.add('pronto')); fr.src = c.url; caixa.append(fr);
    raiz.classList.add('preso'); jan.showModal(); $('#janela-fecha').focus(); history.pushState({ vivo: 1 }, '');
  }
  const fecharVivo = () => { if (jan.open) jan.close(); };
  jan.addEventListener('close', () => { $$('iframe', caixa).forEach(f => f.remove()); raiz.classList.remove('preso'); if (history.state && history.state.vivo) history.replaceState(null, ''); scrollTo({ top: volta, behavior: 'instant' }); if (quem) quem.focus({ preventScroll: true }); });
  $('#janela-fecha').addEventListener('click', fecharVivo); addEventListener('popstate', fecharVivo);
  casos.forEach(c => { c.abrir.addEventListener('click', () => abrirVivo(c.caso, c.abrir)); c.tela.addEventListener('click', () => abrirVivo(c.caso, c.abrir)); });

  refazer(); let mexeu = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { mexeu = true; }, { once: true, passive: true }));
  const inicial = achar(location.hash), chegar = () => { refazer(); if (inicial && !mexeu) ir(inicial, null, false); };
  chegar(); document.fonts.ready.then(chegar); addEventListener('load', chegar); if (document.readyState === 'complete') setTimeout(chegar, 300);
  document.fonts.addEventListener('loadingdone', chegar);
})();
