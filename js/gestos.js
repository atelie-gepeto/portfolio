/* Os gestos. Cada um: telas (altura do caso), ritmo (<1 = mais rápido), entra (como a tela chega), monta, mede, anda(g 0→1), parado.
   Um caso escolhe o seu em casos.json (passeio.gesto); sem isso, usa o `padrao`. */
(function () {
  'use strict';
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, faixa = (v, a, b) => lim((v - a) / (b - a));
  const suave = t => t * t * (3 - 2 * t), solta = t => 1 - Math.pow(1 - t, 3), mistura = (a, b, t) => a + (b - a) * t;
  const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ver = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : ''; };
  const G = window.GESTOS = {};
  window.UTIL = { lim, faixa, suave, solta, mistura, novo, ver };

  /* SOS Mata Atlântica: cada campo empurra o botão de doar para mais longe */
  G.campos = {
    telas: 3.6, ritmo: .86, classe: 'campos',
    monta(k) {
      k.gesto.append(novo('p', 'esquema', 'Esquema do cadastro')); const pilha = novo('div', 'pilha'); k.gesto.append(pilha);
      k.campos = Array.from({ length: +k.caso.numero.valor }, (_, i) => { const c = novo('div', 'campo', i + 1); pilha.append(c); return c; });
      k.doar = novo('div', 'doar', 'Doar'); pilha.append(k.doar); k.feito = k.dado.querySelector('.feito');
    },
    anda(k, g) {
      const n = k.campos.length, t9 = g * n, passo = 1111 / n;
      k.campos.forEach((el, i) => { const t = solta(lim(t9 - i)); el.style.opacity = lim(t * 2); el.style.transform = `translateY(${(i * passo).toFixed(2)}%) rotateX(${((1 - t) * -88).toFixed(1)}deg)`; });
      const cheios = Math.floor(t9); k.doar.style.transform = `translateY(${(Math.min(n, cheios + solta(t9 - cheios)) * passo).toFixed(2)}%)`;
      k.feito.style.opacity = faixa(g, .7, .9).toFixed(3);
    },
    parado(k) { this.anda(k, 1); k.feito.removeAttribute('style'); }
  };

  /* Tamanduá: a folha quase vazia que o Google lia, e a mesma folha com a página nova.
     Títulos e número de caracteres por seção: página inicial no ar, lida em 30/12/2026 (ver NOTA.md) */
  const SECOES = [['Assessoria Contábil para Aprovação e Prestação de Contas em Editais', 512], ['Planilhas Orçamentárias', 166], ['Habilitação e Certidões', 121], ['Diligências e Glosas', 176], ['Uma estrutura completa de gestão', 123], ['Contabilidade para o Terceiro Setor', 163], ['Aprovação em Leis de Incentivo', 141], ['Prestação de Contas Cultural', 190], ['Consultoria em Editais Abertos', 229], ['Projetos de pessoas físicas e jurídicas', 315], ['Dúvidas Frequentes', 2050]];
  G.pagina = {
    telas: 3.8, ritmo: .82, classe: 'pagina', solido: true,
    dado(c, px, P) { return `<div class="antes conta">${P.numero}</div><div class="depois">${P.fala}${P.feito}</div>`; },
    monta(k) {
      k.gesto.append(novo('p', 'esquema', 'Esquema: cada traço é uma linha de texto')); const jan = novo('div', 'folha-jan'); k.folhaP = novo('div', 'papel');
      k.velha = novo('div', 'velha'); k.nova = novo('div', 'nova'); k.folhaP.append(k.velha, k.nova); jan.append(k.folhaP); k.gesto.append(jan); k.jan = jan;
      k.antes = k.dado.querySelector('.antes'); k.depois = k.dado.querySelector('.depois');
    },
    mede(k) {
      const cs = getComputedStyle(k.folhaP), util = k.folhaP.clientWidth - parseFloat(cs.paddingLeft) * 2, porLinha = util / 6.7;
      const linhas = n => { const q = n / porLinha; return Array.from({ length: Math.ceil(q) }, (_, i) => `<i style="width:${i < Math.floor(q) ? 94 + (i * 37 % 6) : ((q % 1) * 96).toFixed(1)}%"></i>`).join(''); };
      k.velha.innerHTML = linhas(+k.caso.numero.valor); k.nova.innerHTML = SECOES.map(([t, n]) => `<b>${t}</b>${linhas(n)}`).join('');
      k.altoN = k.nova.offsetHeight; k.altoJ = k.jan.clientHeight;
    },
    anda(k, g) {
      const t = faixa(g, .58, 1), corte = t * k.altoN, sobe = Math.max(0, corte - k.altoJ * .8);
      ver(k.velha, 1 - faixa(g, .53, .59)); k.nova.style.visibility = t ? '' : 'hidden'; k.nova.style.clipPath = `inset(0 0 ${(k.altoN - corte).toFixed(1)}px 0)`;
      k.folhaP.style.transform = `translateY(${(-sobe).toFixed(1)}px)`;
      ver(k.antes, 1 - faixa(g, .53, .59)); ver(k.depois, faixa(g, .6, .68));
    },
    parado(k) { this.mede(k); [k.velha, k.nova, k.folhaP, k.antes, k.depois].forEach(e => e.removeAttribute('style')); }
  };

  /* Bôa da Floresta: andar pela trilha. Fotos, nomes e créditos: js/dados.js da demonstração no ar */
  const PLANTAS = [
    ['e03', 'Beldroega', 'Portulaca oleracea', 'Ton Rulkens, CC BY-SA 2.0'],
    ['e05', 'Capuchinha', 'Tropaeolum majus', 'autor não informado no Commons (J-Luc presumido), CC BY-SA 3.0'],
    ['e10', 'Cogumelo-ostra-rosa', 'Pleurotus djamor', 'Gerly123 e Ak ccm, CC BY-SA 3.0'],
    ['e02', 'Pinhão', 'Araucaria angustifolia', 'Germano Roberto Schüür, CC BY-SA 3.0']];
  G.trilha = {
    telas: 3.5, ritmo: .85, classe: 'trilha', creditos: 'Bôa da Floresta: ' + PLANTAS.map(p => `${p[1]}, ${p[3]}`).join('; ') + ', via Wikimedia Commons e Wikipédia, como creditado na demonstração',
    monta(k) {
      k.plantas = PLANTAS.map(([id, nome, sci]) => { const f = novo('figure', 'planta'); f.innerHTML = `<img src="img/${id}.webp" alt="" draggable="false"><figcaption><span>${nome}<i>${sci}</i></span></figcaption>`; k.gesto.append(f); return f; });
    },
    mede(k, m) {
      const A = k.gesto.clientWidth, B = k.gesto.clientHeight, lado = m.cel ? Math.min(215, B * .42) : Math.min(340, B * .4, A * .5);
      k.plantas.forEach(el => { const im = el.firstChild, ar = (im.naturalWidth || 4) / (im.naturalHeight || 3), leg = el.lastChild; el.style.width = lado * Math.sqrt(ar / 1.2) + 'px'; leg.style.height = ''; el.leg = leg.firstChild.offsetHeight; });
    },
    anda(k, g, p, m) {
      /* câmera que anda para a frente e se demora em cada planta; dist 1 = a planta da vez */
      const passos = k.plantas.length - 1, u = mistura(-1.1, passos, faixa(p, 1.72, k.fim / this.ritmo - .1)), n = Math.floor(u), anda = n + mistura(u - n, suave(u - n), .75);
      const A = k.gesto.clientWidth, B = k.gesto.clientHeight, cel = m.cel;
      k.plantas.forEach((el, i) => {
        const dist = 1 + i - anda;
        if (dist < .34 || dist > 2.4) { el.style.visibility = 'hidden'; return; }
        const par = i % 2 === 0, longe = Math.max(0, dist - 1), sai = Math.max(0, 1 - dist), e = dist > 1 ? 1 / dist : 1 + sai * .7;
        const [x0, y0, x1, y1] = cel ? (par ? [.03, -.13, .2, -.36] : [-.03, .13, -.2, .36]) : (par ? [.2, -.08, .3, -.27] : [-.17, .05, -.27, .27]);
        /* longe → lugar → fora pela borda: no celular pelos lados; no computador à direita ou por baixo, nunca sobre o texto */
        const sf = Math.max(0, sai - .12), foge = sf * sf * 4.5 + sf * .5, x = mistura(x0, x1, longe) * A + (cel ? (par ? 1 : -1) * foge * A : par ? foge * A : 0), y = mistura(y0, y1, longe) * B + (!cel && !par ? foge * B : 0);
        el.style.visibility = 'visible'; el.style.opacity = faixa(dist, 2.4, 2.15).toFixed(3); el.style.zIndex = 100 - Math.round(dist * 10);
        el.lastChild.style.height = (el.leg * suave(faixa(dist, 1.75, 1.25)) * (1 - suave(faixa(sai, .01, .13)))).toFixed(1) + 'px';
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${e.toFixed(4)}) translate(-50%,-50%)`;
      });
    },
    parado(k) { k.plantas.forEach(p => { p.removeAttribute('style'); p.lastChild.removeAttribute('style'); }); }
  };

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

  /* SOS Pantanal: quatro páginas, quatro respostas. Valor e página de cada um: dossiê do estudo no ar */
  const TOTAIS = [['24', 'brigadas participantes, no microsite'], ['27', 'brigadas formadas, na página de prevenção'], ['32', 'brigadas, na doação “Brigadas o ano todo”'], ['29', 'brigadas, no Relatório Anual 2025, o mais recente, e na página de doação']];
  G.placar = {
    telas: 3.4, ritmo: .8, classe: 'placar',
    monta(k) { k.gesto.append(novo('p', 'pergunta', 'Total de brigadas, por página, em 22/12/2026')); k.linhas = TOTAIS.map(([n, onde]) => { const d = novo('div', 'total'); d.append(novo('strong', '', n), novo('span', '', onde)); k.gesto.append(d); return d; }); k.gesto.append(novo('p', 'recorte', 'O estudo lista um quinto número, 66, que conta outra coisa: brigadas com monitoramento.')); },
    anda(k, g, p, m) {
      const H = m.H;
      k.linhas.forEach((el, i) => { const t = faixa(g, .02 + i * .22, .24 + i * .22), q = solta(t); el.style.opacity = lim(t * 3).toFixed(3); el.style.transform = `translateY(${((1 - q) * H * .3).toFixed(1)}px)`;
        el.firstChild.style.transform = `scale(${mistura(1.35, 1, q).toFixed(4)})`; el.lastChild.style.opacity = faixa(t, .45, .8).toFixed(3);
        /* o da vez fica amarelo; o último, o mais recente, continua em destaque */
        el.style.setProperty('--a', (i === k.linhas.length - 1 ? Math.round(100 * (k.dupla ? 1 - faixa(p * .8, k.fim - .5, k.fim - .32) : 1)) : Math.round(100 * (1 - faixa(g, .24 + i * .22, .32 + i * .22)))) + '%'); });
    },
    parado(k) { k.linhas.forEach(e => { e.removeAttribute('style'); e.firstChild.removeAttribute('style'); e.lastChild.removeAttribute('style'); }); k.linhas[k.linhas.length - 1].style.setProperty('--a', '100%'); }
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

  /* Pedagogia para Liberdade: os cartazes chegam um a um, como quem cola na parede. Peças da página no ar (img/pecas) */
  const CARTAZES = [['ppl-c2', -29, -21, -6], ['ppl-b', 24, -22, 5], ['ppl-c6', -22, 21, 4], ['ppl-c5', 27, 20, -4]];
  G.cartazes = {
    telas: 3, ritmo: .82, entra: 'lado', classe: 'cartazes',
    monta(k) { const mural = k.mural = novo('div', 'mural'); k.pecas = CARTAZES.map(([arq]) => { const im = novo('img'); im.src = `img/gestos/${arq}.webp`; im.alt = ''; im.draggable = false; mural.append(im); return im; }); k.gesto.append(mural, novo('p', 'esquema', 'Foto do cartaz verde: Pedagogia para Liberdade')); },
    /* no computador, os cartazes se sobrepõem um pouco; no celular, lado a lado, com os títulos inteiros */
    mede(k, m) { const A = k.mural.clientWidth, B = k.mural.clientHeight; k.alto = Math.min(B * (m.cel ? .485 : .56), A * (m.cel ? .475 : .48) * 1.25); k.pecas.forEach(e => { e.style.height = k.alto.toFixed(1) + 'px'; }); },
    anda(k, g, p, m) {
      const A = k.mural.clientWidth, B = k.mural.clientHeight;
      k.pecas.forEach((el, i) => { const [, x, y, r] = CARTAZES[i], t = faixa(g, i * .2, .4 + i * .2), q = 1 - solta(t), d = i % 2 ? 1 : -1;
        const X = m.cel ? d * k.alto * .414 : x / 100 * A, Y = m.cel ? (i < 2 ? -1 : 1) * k.alto * .515 : y / 100 * B;
        el.style.opacity = lim(t * 5).toFixed(3);
        el.style.transform = `translate(-50%,-50%) translate(${(X + q * d * .4 * A).toFixed(1)}px,${(Y + q * .7 * B).toFixed(1)}px) rotate(${(r * (m.cel ? .25 : 1) + q * d * 38).toFixed(2)}deg) scale(${(1 + q * .5).toFixed(3)})`; });
    },
    parado(k, m) { this.mede(k, m); this.anda(k, 1, 0, m); }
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

  /* Aliança: o jogo Promessa × Fato. A carta mostra a promessa e vira. Cartas 2 e 3 da página no ar, com a fonte impressa no verso */
  G.cartas = {
    telas: 3, ritmo: .82, entra: 'queda', classe: 'cartas', segura: .27,
    monta(k) { const mesa = novo('div', 'mesa'); k.cartas = [2, 3].map(n => { const c = novo('div', 'carta'); c.innerHTML = ['frente', 'verso'].map(l => `<img class="${l}" src="img/gestos/alianca-${n}-${l}.webp" alt="" draggable="false">`).join(''); mesa.append(c); return c; }); k.gesto.append(mesa); const f = novo('p', 'esquema'); f.innerHTML = 'Fonte<span class="segunda">s</span>: <span>Idec e UNICEF, pesquisa sobre rótulos e embalagens, 2019</span><span class="segunda"> · STJ, 2ª Turma, 10/03/2016</span>'; k.gesto.append(f); k.fontes = f; },
    anda(k, g, p, m) {
      const B = k.gesto.clientHeight;
      k.fontes.style.opacity = faixa(g, .5, .66).toFixed(3);
      k.cartas.forEach((c, i) => { const e = 1 - solta(faixa(g, i * .1, .34 + i * .1)), v = suave(faixa(g, .3 + i * .07, .64 + i * .07)), alto = Math.sin(v * Math.PI) * (m.cel ? 0 : 1);
        c.style.opacity = faixa(g, i * .1, .1 + i * .1).toFixed(3); c.style.transform = `translateY(${(e * B * .8 - alto * B * .05).toFixed(1)}px) translateZ(${(alto * 130).toFixed(1)}px) rotateZ(${((i ? 3 : -3) * (1 - v * .7) + e * (i ? 14 : -14)).toFixed(2)}deg) rotateY(${(v * 180).toFixed(1)}deg)`; });
    },
    parado(k, m) { this.anda(k, 1, 0, m); }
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
