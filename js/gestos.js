/* Os gestos. Cada um: telas (altura do caso), ritmo (<1 = mais rápido), entra (como a tela chega), monta, mede, anda(g 0→1), parado.
   Um caso escolhe o seu em casos.json (passeio.gesto); sem isso, usa o `padrao`. Outros seis estão em mundos.js. */
(function () {
  'use strict';
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, faixa = (v, a, b) => lim((v - a) / (b - a));
  const suave = t => t * t * (3 - 2 * t), solta = t => 1 - Math.pow(1 - t, 3), mistura = (a, b, t) => a + (b - a) * t;
  const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ver = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : ''; };
  const G = window.GESTOS = {};
  window.UTIL = { lim, faixa, suave, solta, mistura, novo, ver };

  /* Skate Cuida: a rampa vista de frente, com 12 tábuas faltando; cada lacuna mapeada encaixa uma tábua clara */
  const FALTA = [1, 3, 6, 7, 10, 12, 14, 17, 18, 21, 23, 25], TABUAS = 27;
  G.rampa = {
    telas: 3, abre: true, parada: 1.72, classe: 'rampa',
    monta(k) {
      const vao = novo('div', 'vao'); k.pista = novo('div', 'pista'); vao.append(k.pista); k.gesto.append(vao); k.vao = vao; k.dado.querySelector('.num').classList.add('tabua');
      k.tabuas = Array.from({ length: TABUAS }, (_, i) => { const t = novo('i'), n = FALTA.indexOf(i); t.falta = n; if (n >= 0) t.className = 'clara'; else t.style.backgroundColor = `color-mix(in oklab, #221f1f, #6a6360 ${Math.round(lim((i - 3) / 23) * 62)}%)`; k.pista.append(t); return t; });
    },
    mede(k, m) {
      const B = k.vao.clientHeight, R = k.R = Math.min(B * .54, k.vao.clientWidth * .62), passo = Math.PI / 2 / 18, alt = R * passo;
      k.tabuas.forEach((t, i) => {
        t.style.height = alt * .88 + 'px'; t.style.marginTop = -alt * .44 + 'px';
        /* 3 tábuas de parede, 18 na curva, 6 no chão */
        const a = lim((i - 3 + .5) * passo, 0, Math.PI / 2), y = i < 3 ? -(3 - i - .5) * alt : R * Math.sin(a), z = i < 3 ? -R : i < 21 ? -R * Math.cos(a) : (i - 21 + .5) * alt;
        t.y = y - R * .24; t.z = z; t.a = a * 180 / Math.PI;
      });
    },
    anda(k, g) {
      const n = faixa(g, .04, .9) * 12;
      /* a câmera desce a rampa junto */
      k.pista.style.transform = `rotateX(${mistura(-20, -12, suave(g)).toFixed(2)}deg) rotateY(${mistura(-20, 16, suave(g)).toFixed(2)}deg)`;
      k.tabuas.forEach(t => {
        const q = t.falta < 0 ? 1 : solta(lim((n - t.falta) * .9)); t.style.opacity = t.falta < 0 ? 1 : lim(q * 2.4).toFixed(3);
        t.style.transform = `translate3d(${((1 - q) * k.R * 1.3).toFixed(1)}px,${t.y.toFixed(1)}px,${(t.z + (1 - q) * k.R * .35).toFixed(1)}px) rotateZ(${((1 - q) * 14).toFixed(1)}deg) rotateX(${t.a.toFixed(1)}deg)`;
      });
    },
    parado(k, m) { this.mede(k, m); this.anda(k, 1); }
  };

  /* A.MAR: 17 linhas com o nome; uma a uma, a onda o troca pelo de outra empresa */
  G.mar = {
    telas: 3, ritmo: .82, inicio: .62, entra: 'lado', classe: 'mar',
    monta(k) {
      k.gesto.append(novo('p', 'esquema', 'Esquema: cada linha é uma das 17 respostas')); const mar = novo('div', 'ondas'); k.gesto.append(mar);
      k.ondas = Array.from({ length: 17 }, (_, i) => { const l = novo('div'); for (let j = 0; j < 7; j++) { const s = novo('span'); s.append(novo('b', '', 'A.MAR'), novo('em', '', 'outra empresa')); l.append(s); } mar.append(l); l.style.marginLeft = -((i * 53) % 90) + 'px'; return l; });
    },
    anda(k, g, p, m) {
      const amp = m.cel ? 2.5 : 8;
      k.ondas.forEach((l, i) => { l.style.transform = `translateX(${(Math.sin(g * 7 + i * .55) * 2.2).toFixed(2)}%)`;
        [...l.children].forEach((s, j) => { const t = faixa(g, .16 + i * .036 + j * .012, .24 + i * .036 + j * .012); s.style.transform = `translateY(${(Math.sin(j * 1.05 + i * .5 - p * 5) * amp).toFixed(1)}px)`;
          s.firstChild.style.opacity = (1 - faixa(t, 0, .5)).toFixed(3); s.lastChild.style.opacity = faixa(t, .5, 1).toFixed(3); }); });
    },
    parado(k, m) { this.anda(k, 1, 0, m); }
  };

  /* FitoPampa: o campo cresce do chão, no traço da identidade proposta. Ilustrações da página no ar (seção Identidade) */
  const CAMPO = [['carqueja', 'Carqueja', .92], ['alecrim', 'Alecrim-do-campo', .8], ['capim', 'Capim-limão nativo', 1], ['garupa', 'Garupá', .84]];
  G.campo = {
    telas: 3, ritmo: .82, classe: 'campo-vivo',
    monta(k) {
      const chao = novo('div', 'chao'); k.pes = CAMPO.map(([arq, nome, alto]) => { const f = novo('div', 'pe'), v = novo('div', 'vaso'), d = novo('i'); d.style.setProperty('--traco', `url("../img/gestos/fito-${arq}.webp")`); d.style.height = alto * 100 + '%'; v.append(d); f.append(v, novo('span', '', nome)); chao.append(f); return d; });
      k.gesto.append(chao, novo('p', 'esquema', 'Ilustração interpretativa, sem validação botânica'));
    },
    anda(k, g, p) {
      k.pes.forEach((d, i) => { const t = faixa(g, i * .14, .56 + i * .14), q = suave(t);
        d.style.clipPath = `inset(${((1 - q) * 100).toFixed(1)}% -20% 0 -20%)`; d.style.transform = `scaleY(${mistura(.72, 1, q).toFixed(3)}) rotate(${(Math.sin(p * 7 + i * 1.3) * 1.6 + (1 - q) * (i % 2 ? 6 : -6)).toFixed(2)}deg)`;
        d.parentNode.nextSibling.style.opacity = faixa(t, .6, .95).toFixed(3); });
    },
    parado(k) { this.anda(k, 1, 0); }
  };

  /* Brazil Birding Experts: procurar a ave pelo binóculo e achar o foco. Fotos do site da BBE, usadas na página no ar */
  const AVES = [['bbe-1', '52% 45%'], ['bbe-2', '33% 0%'], ['bbe-3', '32% 30%']];
  G.binoculo = {
    telas: 3, ritmo: .82, classe: 'binoculo',
    monta(k) {
      const v = novo('div', 'visor'); k.aves = AVES.map(([arq, pos]) => { const im = novo('img'); im.src = `img/gestos/${arq}.webp`; im.alt = ''; im.draggable = false; im.style.objectPosition = im.style.transformOrigin = pos; v.append(im); return im; });
      k.visor = v; k.gesto.append(v, novo('p', 'esquema', 'Fotos: Brazil Birding Experts'));
    },
    anda(k, g, p) {
      const n = k.aves.length, u = g * n;
      k.aves.forEach((im, i) => { const a = u - i, foco = suave(faixa(a, .05, .5)), entra = i ? faixa(a, -.14, .1) : 1;
        im.style.opacity = entra.toFixed(3); im.style.visibility = entra < .01 || (i < n - 1 && a > 1.15) ? 'hidden' : ''; im.style.filter = foco > .99 ? '' : `blur(${((1 - foco) * 16).toFixed(1)}px)`;
        im.style.transform = `translateX(${((1 - foco) * (i % 2 ? -9 : 9)).toFixed(2)}%) scale(${mistura(1.3, 1.08, foco).toFixed(3)})`; });
      k.visor.style.transform = `rotate(${(Math.sin(p * 6) * 1.6).toFixed(2)}deg)`;
    },
    parado(k) { k.aves.forEach((im, i) => { im.removeAttribute('style'); im.style.objectPosition = im.style.transformOrigin = AVES[i][1]; im.style.visibility = i ? 'hidden' : ''; }); }
  };

  /* Padrão: a tela fica e percorre a página do projeto, com o que foi feito ao lado */
  G.padrao = {
    telas: 3.6, ritmo: .85, classe: 'padrao', fica: true, longa: true,
    monta(k) { k.img = k.tela.querySelector('img'); k.vidro = k.tela.querySelector('.vidro'); },
    mede(k) { k.curso = Math.max(0, k.img.offsetHeight - k.vidro.clientHeight); },
    anda(k, g) { k.curso = Math.max(0, k.img.offsetHeight - k.vidro.clientHeight); k.img.style.transform = `translateY(${(-k.curso * suave(g)).toFixed(1)}px)`; },
    parado(k) { k.img.removeAttribute('style'); }
  };
})();
