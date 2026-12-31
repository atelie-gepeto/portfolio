/* Os seis mundos: cada efeito é um objeto do universo do projeto que a rolagem move. Desenho em canvas, sem biblioteca.
   Mesmo contrato de gestos.js: monta, mede, anda(k, g 0→1, p, med), parado. */
(function () {
  'use strict';
  const G = window.GESTOS, { lim, faixa, suave, solta, mistura, novo, ver } = window.UTIL, TAU = Math.PI * 2;
  /* contornos tirados das fotos e do símbolo por programa (ver NOTA.md) */
  const CONTORNOS = {e03: { w: 490, h: 560, bb: [60, 108, 301, 362], p: '174,112 180,111 186,113 193,119 200,122 209,133 219,154 228,164 236,160 245,159 251,155 267,154 273,155 285,161 288,165 288,170 286,173 281,176 275,185 275,189 277,191 279,192 294,191 296,193 297,196 297,211 292,224 278,247 270,253 266,260 267,265 275,269 283,281 288,291 287,303 280,320 274,323 269,324 255,319 251,319 250,322 249,343 244,349 239,351 219,352 213,348 204,344 198,339 187,337 182,343 163,354 155,357 145,358 133,352 121,349 117,343 115,334 113,332 109,331 92,332 71,330 69,328 63,316 63,304 64,297 69,290 71,282 78,274 83,270 84,267 83,262 80,257 75,242 72,235 71,227 72,221 74,218 79,212 88,196 92,190 98,184 108,182 110,180 111,166 108,156 111,142 118,129 125,124 130,119 133,118 139,118 143,120 154,133 158,135 162,135 165,132 168,116 170,113' }, e05: { w: 560, h: 448, bb: [57, 61, 520, 400], p: '203,65 212,64 219,66 240,79 250,90 266,95 271,99 279,112 289,124 294,140 297,155 294,166 294,176 292,185 292,187 295,189 314,191 320,189 321,186 321,172 323,156 326,148 332,139 334,120 337,118 342,120 344,120 347,113 354,106 363,100 380,98 386,99 392,102 400,109 406,117 419,147 422,148 430,146 436,149 437,158 433,179 434,183 436,184 439,184 442,182 450,171 459,155 462,153 470,152 473,150 474,142 471,132 472,128 474,125 477,123 480,122 484,124 487,128 496,148 497,164 502,175 504,180 504,195 507,198 513,201 514,203 512,209 508,213 506,217 502,221 501,223 506,232 507,241 506,246 501,258 501,261 502,264 510,271 515,281 516,292 513,304 509,314 504,320 498,327 487,334 465,344 429,350 418,350 403,348 390,354 371,360 368,358 365,348 361,347 359,348 354,356 350,367 348,370 342,371 330,370 323,367 307,354 291,325 290,323 287,323 284,326 283,339 275,349 267,366 266,368 253,369 242,367 231,371 225,370 220,367 213,351 209,350 204,353 186,370 158,390 146,395 137,396 134,394 128,359 123,345 115,333 93,309 86,303 70,294 66,291 60,276 62,262 70,240 72,221 77,216 91,207 93,202 94,195 92,180 97,158 96,144 93,133 93,121 95,115 105,108 115,95 130,87 137,86 143,88 148,91 153,103 159,113 165,120 170,121 172,118 170,97 177,80 184,73' }, e10: { w: 560, h: 444, bb: [13, 13, 544, 427], p: '116,17 124,16 134,19 145,26 160,33 166,38 173,45 181,62 199,68 207,73 213,79 217,81 221,81 224,79 228,68 235,63 263,53 269,52 288,52 302,54 318,61 335,60 353,65 371,74 389,87 396,94 398,99 399,108 396,115 396,127 392,140 393,146 397,148 412,149 431,158 434,161 441,174 445,187 448,189 462,190 467,192 487,204 503,217 512,226 538,264 540,270 538,278 536,280 528,280 525,282 523,286 521,301 517,308 508,318 504,320 489,321 477,321 463,318 455,320 447,324 441,330 438,335 437,347 432,352 426,355 401,360 378,362 363,362 343,359 325,348 318,347 291,346 266,347 265,348 264,351 265,365 261,378 258,384 248,394 239,401 215,410 203,419 190,423 183,422 171,419 157,414 145,408 117,405 95,398 88,393 74,381 60,360 57,353 55,338 56,332 61,319 62,312 60,308 46,292 45,287 49,279 50,274 48,271 37,260 32,253 29,243 30,232 32,226 36,221 47,211 56,206 63,204 79,201 106,202 109,200 110,195 108,190 95,168 82,163 71,156 53,152 43,147 39,143 24,126 17,115 16,110 17,91 20,85 28,77 44,69 57,65 60,62 61,59 60,56 49,51 47,48 49,45 77,41 86,34 98,30 107,21' } };
  const BICHO = [['646,29 682,29 727,32 764,40 800,52 832,66 890,96 952,135 993,164 1036,200 1052,216 1060,227 1070,249 1111,367 1121,388 1129,401 1141,415 1154,425 1163,430 1198,444 1204,450 1205,456 1202,459 1195,461 1148,461 1138,460 1113,453 1091,442 1074,430 1045,406 1016,379 969,332 954,315 944,301 931,280 921,259 913,233 909,230 907,232 907,237 916,280 916,283 913,285 799,298 708,306 679,307 662,306 658,304 659,300 677,276 685,262 692,247 691,245 689,245 651,286 637,298 621,310 590,329 498,373 482,382 472,391 465,399 461,406 459,413 459,422 461,428 465,433 482,441 489,449 491,454 491,458 487,460 481,461 431,461 421,458 413,455 404,447 398,437 394,424 392,410 394,387 397,371 403,355 413,337 437,303 449,284 460,261 467,241 475,204 477,193 475,190 472,193 457,230 437,270 422,293 407,311 402,315 398,315 397,312 397,301 395,300 393,300 384,318 371,338 359,353 348,364 343,367 341,366 343,349 341,346 339,347 324,372 303,394 287,406 269,416 250,425 244,425 243,424 251,409 258,391 258,385 257,384 253,387 239,408 228,420 219,428 204,436 199,436 197,435 197,431 200,422 199,419 166,441 145,450 133,453 105,454 92,452 89,447 90,434 90,431 88,430 84,433 76,442 74,444 71,444 61,435 54,425 48,413 45,400 43,382 44,362 51,337 63,313 81,289 106,263 135,237 176,204 202,186 261,148 306,123 344,104 380,88 419,74 476,56 527,44 571,36 605,32'], ['791,36 830,36 883,40 936,49 969,56 1002,65 1050,82 1114,111 1156,135 1184,153 1192,159 1203,171 1206,171 1207,170 1206,160 1211,161 1230,174 1254,195 1294,236 1366,320 1398,361 1418,389 1422,398 1421,402 1419,403 1412,405 1403,403 1396,401 1385,393 1363,367 1343,346 1329,334 1313,324 1288,313 1166,267 1126,255 1091,249 1088,245 1083,231 1077,220 1060,198 1045,183 1029,169 982,134 937,105 904,86 851,60 822,48 793,39 790,37', '1166,165 1168,164 1170,166 1175,180 1182,193 1182,195 1181,198 1179,198 1176,196 1169,187 1166,179 1164,172 1165,167', '1244,243 1247,243 1250,245 1251,247 1250,250 1247,251 1245,249 1243,246'], ['643,318 719,319 723,321 722,325 707,343 700,358 695,384 696,396 701,414 711,428 723,435 745,442 754,449 757,455 757,459 754,461 746,461 673,461 664,460 656,456 648,449 624,420 610,398 601,380 593,359 591,346 594,342 611,332 634,320'], ['914,299 921,299 927,303 943,326 944,331 942,335 917,364 904,383 893,406 891,414 891,421 894,428 899,433 919,440 926,445 931,451 933,457 931,460 927,461 872,461 858,460 846,454 839,444 832,427 828,403 828,367 832,329 836,312 839,307 844,304 891,300']];
  const TRUQUES = {mascote: [15, 320, 295, 370], brinde: [5, 152, 622, 99], promessa: [436, 212, 185, 176], imagem: [485, 341, 139, 323], selo: [17, 223, 121, 121] };
  /* o canvas só desenha com letra já carregada; quando ela chega, o motor mede de novo */
  const letras = (...f) => f.forEach(q => document.fonts.load(q, 'Aç').catch(() => {}));
  /* sorteio com semente: o desenho é sempre o mesmo */
  const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* imagem que falha tenta de novo, até quatro vezes; quando chega atrasada, avisa o motor para redesenhar */
  const foto = n => { const i = new Image(), url = 'img/' + n + '.webp'; let t = 0; i.onerror = () => { if (t < 4) setTimeout(() => { i.src = url + '?t=' + t; }, 600 * 2 ** t++); }; i.onload = () => { if (t) dispatchEvent(new Event('imagem')); }; i.src = url; return i; }, pronta = i => i.complete && i.naturalWidth > 0;
  const pontos = s => s.split(' ').map(q => q.split(',').map(Number));
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), tom = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * lim(t))).join()})`; };
  function quadroDe(k) { const c = novo('canvas'); k.gesto.append(c); k.cv = c; k.cx = c.getContext('2d'); }
  function afina(k) { const w = k.cv.clientWidth, h = k.cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); k.w = w; k.h = h; k.d = d; k.cv.width = Math.round(w * d); k.cv.height = Math.round(h * d); }
  function limpa(k) { const x = k.cx; x.setTransform(k.d, 0, 0, k.d, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, k.w, k.h); return x; }
  const caixa = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

  /* ---------- folhas da mata, com comprimento 1, da base (0,0) para a direita ---------- */
  const FOLHA = {
    /* palmeira-juçara: haste arqueada e folíolos caídos */
    palma() { const p = new Path2D(), n = 24, arco = t => [t, -.34 * t * (1 - t) * 1.3 + .1 * t * t]; for (let i = 1; i <= n; i++) { const t = .1 + .9 * i / n, [x, y] = arco(t), c = .36 * Math.sin(Math.PI * Math.min(1, t * .86 + .1)) + .05; for (const l of [-1, 1]) { const a = l * (1.02 - .55 * t) + .16, ex = x + Math.cos(a) * c, ey = y + Math.sin(a) * c + c * .22; p.moveTo(x - .012, y); p.quadraticCurveTo(x + Math.cos(a) * c * .5 - .012, y + Math.sin(a) * c * .5 - .01, ex, ey); p.quadraticCurveTo(x + Math.cos(a) * c * .45 + .02, y + Math.sin(a) * c * .45 + .022, x + .014, y); } } const v = new Path2D(); v.moveTo(0, 0); for (let i = 1; i <= 16; i++) v.lineTo(...arco(i / 16)); return { p, v }; },
    /* samambaia: pinas curtas que afinam até a ponta enrolada */
    samambaia() { const p = new Path2D(), v = new Path2D(), n = 30, arco = t => [t * .96, -.3 * t * t + .02 * Math.sin(t * 6)]; v.moveTo(0, 0); for (let i = 1; i <= n; i++) { const t = i / n, [x, y] = arco(t); v.lineTo(x, y); const c = .2 * Math.pow(1 - t, .75) * Math.min(1, t * 5) + .012; for (const l of [-1, 1]) { const a = l * 1.25 - .5 * t, dx = Math.cos(a), dy = Math.sin(a), nx = -dy * .017, ny = dx * .017; p.moveTo(x - nx, y - ny); p.quadraticCurveTo(x + dx * c * .6 - nx * 1.5, y + dy * c * .6 - ny * 1.5, x + dx * c, y + dy * c); p.quadraticCurveTo(x + dx * c * .5 + nx, y + dy * c * .5 + ny, x + nx, y + ny); } } return { p, v }; },
    /* embaúba: lobos em volta do pecíolo */
    embauba() { const p = new Path2D(), v = new Path2D(), n = 9, cx = .56, cy = 0; v.moveTo(0, 0); v.lineTo(cx, cy); for (let i = 0; i < n; i++) { const a = -2.5 + 5 * i / (n - 1), c = .44 * (.72 + .28 * Math.cos(a)), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, q = (u, w) => [cx + dx * c * u + nx * w * c, cy + dy * c * u + ny * w * c]; p.moveTo(cx, cy); p.bezierCurveTo(...q(.3, .05), ...q(.62, .24), ...q(1, 0)); p.bezierCurveTo(...q(.62, -.24), ...q(.3, -.05), cx, cy); v.moveTo(cx, cy); v.lineTo(...q(.92, 0)); } return { p, v }; },
    /* guaimbê: coração recortado */
    guaimbe() { const p = new Path2D(), v = new Path2D(), n = 8; v.moveTo(0, 0); v.lineTo(.96, 0); for (const l of [-1, 1]) { p.moveTo(.3, 0); for (let i = 0; i < n; i++) { const t = i / (n - 1), a = l * (2.35 - 2.2 * t), c = .34 + .24 * t - .1 * Math.sin(t * 3.1), x0 = .36 + .26 * t, ex = x0 + Math.cos(a) * c, ey = Math.sin(a) * c, b = a - l * .13, r = c * .56; p.quadraticCurveTo(x0 + Math.cos(a + l * .1) * c * .8, Math.sin(a + l * .1) * c * .8, ex, ey); p.quadraticCurveTo(x0 + Math.cos(b) * c * .86, Math.sin(b) * c * .86, x0 + .035 + Math.cos(b - l * .04) * r, Math.sin(b - l * .04) * r); v.moveTo(x0, 0); v.lineTo(x0 + Math.cos(a) * c * .84, Math.sin(a) * c * .84); } p.lineTo(.98, 0); p.lineTo(.3, 0); } return { p, v }; },
    /* caeté: lâmina larga com nervuras */
    caete() { const p = new Path2D(), v = new Path2D(); p.moveTo(.12, 0); p.bezierCurveTo(.26, -.24, .66, -.25, 1, .03); p.bezierCurveTo(.7, .2, .3, .2, .12, 0); v.moveTo(0, 0); v.quadraticCurveTo(.5, -.03, .98, .03); for (let i = 0; i < 11; i++) { const t = .2 + i * .068; v.moveTo(t, -.012); v.quadraticCurveTo(t + .06, -.1, t + .13, -.165 * Math.sin(Math.PI * (t * .86 + .1))); v.moveTo(t, 0); v.quadraticCurveTo(t + .06, .08, t + .13, .14 * Math.sin(Math.PI * (t * .86 + .1))); } return { p, v }; }
  };
  const TIPOS = ['palma', 'guaimbe', 'samambaia', 'embauba', 'caete', 'palma'];

  /* SOS Mata Atlântica: a trilha na mata fechada. Nove camadas de folhagem, uma por campo do cadastro; no fim, a clareira e o "Doar" */
  G.mata = {
    telas: 3.6, ritmo: .86, classe: 'mata',
    monta(k) {
      k.gesto.append(novo('p', 'esquema', 'Esquema: cada camada de mata é um campo do cadastro')); quadroDe(k); letras('700 20px Poppins'); k.feito = k.dado.querySelector('.feito'); const r = sorte(11), n = k.n = +k.caso.numero.valor;
      this.f = this.f || Object.fromEntries(Object.entries(FOLHA).map(([a, f]) => [a, f()]));
      k.camadas = Array.from({ length: n + 2 }, (_, i) => Array.from({ length: 15 }, (_, j) => { const l = j % 2 ? 1 : -1, t = Math.floor(j / 2) / 7, cima = j > 12; return cima ? { l, x: l * (.12 + r() * .22), y: -.66, a: Math.PI / 2 + l * (.1 + r() * .5), c: .42 + r() * .2, f: r() < .5 ? 'palma' : 'samambaia', v: r() * 6 } : { l, x: l * (.6 + r() * .08), y: -.56 + t * 1.12 + (r() - .5) * .12, a: (l > 0 ? Math.PI : 0) + l * (.55 - t * 1.15) * -1 + (r() - .5) * .5, c: .36 + r() * .24 + (t > .6 ? .06 : 0), f: TIPOS[Math.floor(r() * TIPOS.length + i) % TIPOS.length], v: r() * 6 }; }).sort((a, b) => b.c - a.c));
    },
    mede(k) { afina(k); },
    anda(k, g, p) {
      const x = limpa(k), { w, h, n } = k, cam = suave(faixa(g, 0, .86)) * .25 * n + faixa(g, 0, .86) * .75 * n, cx = w * .5, u = h - 74, cy = u * .47, base = Math.max(w, h * .92);
      const luz = faixa(cam, n - 5, n), R = Math.max(w, h) * mistura(.3, .72, luz), cl = x.createRadialGradient(cx, cy, 0, cx, cy, R);
      cl.addColorStop(0, `rgba(255,246,205,${mistura(.55, .96, luz)})`); cl.addColorStop(.42, `rgba(214,240,205,${mistura(.3, .6, luz)})`); cl.addColorStop(1, 'rgba(120,205,190,0)'); x.fillStyle = '#8fd3c4'; x.fillRect(0, 0, w, h); x.fillStyle = cl; x.fillRect(0, 0, w, h);
      const esc = d => 1 / (1 + .34 * (d - 1)), lx = Math.min(w * .56, 430), pos = d => cy + u * .29 * (esc(d) - .16);
      for (let i = n + 1; i >= 0; i--) {
        const d = i + 1 - cam; if (d < -.35) continue; const abre = suave(faixa(d, 1.05, -.35)), s = d > .9 ? esc(d) : esc(.9) + (.9 - d) * .55, perto = lim(1.1 - (d - 1) / (n - 1)) * (i > n ? .72 : 1), al = faixa(d, -.35, -.05);
        x.globalAlpha = al; const cor = tom('#58b6a6', '#0b2d2c', Math.pow(lim(perto), .8)), veia = tom('#7fd0bf', '#1c4c48', Math.pow(lim(perto), .8));
        for (const f of k.camadas[i]) {
          x.save(); x.translate(cx + (f.x + f.l * abre * .42) * base * (.62 + .38 * s) , cy + f.y * h * (.72 + .3 * s) * (1 + abre * .12)); x.rotate(f.a - f.l * abre * 1.05 * (f.y < -.6 ? -1 : f.y > .1 ? -1 : 1) + Math.sin(p * 4 + f.v) * .035); const c = f.c * base * (.5 + .5 * s) * .96; x.scale(c, f.l > 0 ? -c : c);
          x.fillStyle = cor; x.fill(this.f[f.f].p); x.strokeStyle = veia; x.lineWidth = .0075; x.stroke(this.f[f.f].v); x.restore();
        }
      }
      x.globalAlpha = 1;
      /* o botão no fim da trilha: longe, é um ponto de luz */
      const s0 = mistura(esc(n + 1.6), 1, suave(faixa(cam, 0, n))) , bw = lx * s0, bh = Math.min(76, h * .13) * s0, by = mistura(pos(n + 1), u * .52, suave(faixa(cam, n - 2.5, n)));
      x.save(); x.shadowColor = 'rgba(10,40,40,.35)'; x.shadowBlur = 30 * s0 * k.d; x.shadowOffsetY = 14 * s0 * k.d; x.fillStyle = '#ffc20e'; caixa(x, cx - bw / 2, by - bh / 2, bw, bh, 8 * s0); x.fill(); x.restore(); x.fillStyle = '#163636'; x.font = `700 ${(bh * .42).toFixed(1)}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Doar', cx, by + bh * .03);
      /* os campos, como degraus da trilha até o botão; quando a mata abre, cada um sai por baixo */
      for (let i = n - 1; i >= 0; i--) {
        const d = i + 1 - cam; if (d < -.35) continue; const abre = suave(faixa(d, 1.05, -.35)), s = d > .9 ? esc(d) : esc(.9) + (.9 - d) * .55, al = faixa(d, -.35, -.05); x.globalAlpha = al;
        const cw = lx * s, ch = Math.min(58, h * .1) * s, y = pos(Math.max(.9, d)) + abre * h * .85; x.fillStyle = '#ffffff'; x.strokeStyle = '#163636'; x.lineWidth = 1.5 * s; caixa(x, cx - cw / 2, y - ch / 2, cw, ch, 6 * s); x.fill(); x.stroke();
        x.fillStyle = '#163636'; x.font = `700 ${(ch * .42).toFixed(1)}px Poppins, sans-serif`; x.textAlign = 'left'; x.fillText(i + 1, cx - cw / 2 + ch * .42, y + ch * .03); x.globalAlpha = al * .45; x.fillRect(cx - cw / 2 + ch * 1.05, y - ch * .24, 1.5 * s, ch * .48);
      }
      x.globalAlpha = 1; k.feito.style.opacity = faixa(g, .7, .9).toFixed(3);
    },
    parado(k) { afina(k); this.anda(k, .93, 0); k.feito.removeAttribute('style'); }
  };

  /* Tamanduá: as formigas trazem as letras e escrevem o site; o bicho da marca passa e recolhe a trilha.
     Títulos: página inicial no ar, lida em 30/12/2026. O desenho do tamanduá é o do logo do cliente */
  const LINHAS = ['Planilhas Orçamentárias', 'Habilitação e Certidões', 'Prestação de Contas Cultural', 'Aprovação em Leis de Incentivo', 'Contabilidade para o Terceiro Setor'];
  function formiga(x, px, py, t, lado, fase, cor) {
    x.save(); x.translate(px, py); x.scale(t * lado, t); x.strokeStyle = x.fillStyle = cor; x.lineWidth = .075; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
    for (let i = 0; i < 3; i++) for (const l of [0, 1]) { const bx = -.06 + i * .13, a = Math.sin(fase + (i % 2 ^ l ? Math.PI : 0)) * .11, fx = bx + (i - 1) * .3 + a, alto = Math.max(0, Math.cos(fase + (i % 2 ^ l ? Math.PI : 0))) * .07; x.moveTo(bx, -.26); x.lineTo(bx + (i - 1) * .17 + a * .4, -.42 + l * .05); x.lineTo(fx, -alto); }
    x.moveTo(.42, -.36); x.quadraticCurveTo(.56, -.6, .72, -.5 + Math.sin(fase) * .04); x.moveTo(.44, -.32); x.quadraticCurveTo(.62, -.48, .8, -.34 + Math.cos(fase) * .04); x.stroke();
    x.beginPath(); x.ellipse(-.46, -.33, .25, .165, -.12, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.07, -.3, .18, .095, .05, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.36, -.33, .135, .115, .2, 0, TAU); x.fill(); x.fillRect(-.24, -.32, .12, .05); x.restore();
  }
  G.formigas = {
    telas: 4.15, ritmo: .82, classe: 'formigueiro', solido: true,
    dado(c, px, P) { return `<div class="antes conta">${P.numero}</div><div class="depois">${P.fala}${P.feito}</div>`; },
    monta(k) { k.gesto.append(novo('p', 'esquema', 'Esquema: cada formiga traz uma letra do site')); quadroDe(k); letras('500 20px "Cormorant Garamond"'); k.antes = k.dado.querySelector('.antes'); k.depois = k.dado.querySelector('.depois'); k.bicho = BICHO.map(p => p.map(pontos)); },
    mede(k, m) {
      afina(k); const x = k.cx, { w, h } = k; k.mx = m.cel ? 20 : 46; k.corpo = Math.min(h * (m.cel ? .062 : .066), (w - k.mx * 2) / 15.2); x.setTransform(1, 0, 0, 1, 0, 0); x.font = `500 ${k.corpo}px "Cormorant Garamond", serif`; k.passo = Math.min(h * (m.cel ? .135 : .118), k.corpo * (m.cel ? 2.3 : 1.9)); k.y0 = k.mx * .55 + k.corpo * 1.25;
      /* em tela baixa, as linhas se juntam para o bicho caber embaixo delas */
      k.passo = Math.max(k.corpo * 1.2, Math.min(k.passo, (h - 98 - k.y0 - k.corpo * .7 - w * (m.cel ? .17 : .12)) / 4));
      k.letras = LINHAS.map((l, i) => { let a = k.mx; return [...l].map(ch => { const v = x.measureText(ch).width, o = { ch, x: a, w: v }; a += v; return o; }).filter(o => o.ch !== ' '); });
    },
    anda(k, g, p) {
      const x = limpa(k), { w, h, corpo, passo } = k, tinta = '#20382e', chao = h - 98;
      x.fillStyle = '#fffdf8'; x.save(); x.shadowColor = 'rgba(40,30,10,.28)'; x.shadowBlur = 40 * k.d; x.shadowOffsetY = 18 * k.d; caixa(x, 0, 0, w, h + 40, 10); x.fill(); x.restore(); x.save(); caixa(x, 0, 0, w, h + 40, 10); x.clip();
      x.font = `500 ${corpo}px "Cormorant Garamond", serif`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const T = corpo * .5;
      k.letras.forEach((L, i) => {
        const y = k.y0 + i * passo, a = i ? .4 + (i - 1) * .067 : -.12, b = i ? a + .14 : .4, n = L.length; x.strokeStyle = 'rgba(32,56,46,.16)'; x.lineWidth = 1; x.beginPath(); x.moveTo(k.mx, y + corpo * .3); x.lineTo(w - k.mx, y + corpo * .3); x.stroke();
        L.forEach((o, j) => {
          /* fila: cada uma entra pela direita, para no lugar da sua letra e volta por baixo */
          const ch = (a + (b - a) * (j + 1) / n) * .91, vel = w * (i ? 10 : 3.4), falta = (ch - g) * vel, cx = o.x + o.w / 2;
          if (falta <= 0) { x.fillStyle = tinta; x.fillText(o.ch, o.x, y); const v = cx - falta * (i ? 1.6 : 1.1); if (v < w + 20 && falta < 0) formiga(x, v, y + corpo * .3 + T * 1.02 * faixa(-falta, 0, corpo), T * .8, 1, v * .5, 'rgba(32,56,46,.6)'); }
          else { const v = cx + falta; if (v < w + 20) { x.fillStyle = tinta; x.fillText(o.ch, v - o.w / 2, y - T * .34 + Math.sin(v * .45) * 1.1); formiga(x, v, y + corpo * .3, T, -1, v * .5, tinta); } }
        });
      });
      /* o chão, a trilha e o tamanduá: tudo para antes de a cor mudar */
      g = lim(g / .66);
      const e = Math.min(w * (w < 500 ? .74 : .6), h * 1.02, (chao - k.y0 - passo * 4 - corpo * .7) * 3.2) / 1424, anda = mistura(-1000 * e, w * (w < 500 ? .02 : .06), faixa(g, -.05, .97)), fase = anda / (e * 95), focX = anda + 1412 * e, focY = chao - (463 - 398) * e; x.strokeStyle = 'rgba(32,56,46,.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, chao); x.lineTo(w, chao); x.stroke();
      const lingua = (.35 + .65 * Math.pow(Math.sin(g * 15) * .5 + .5, .7)) * w * .2 * faixa(g, .1, .25), px = focX + lingua, F = T * 1.05; 
      for (let i = 0; i < 26; i++) { const v = ((i * w * .062 - g * w * 2.2) % (w * 1.612) + w * 1.612) % (w * 1.612); if (v > px - 4 && v < w + 20) formiga(x, v, chao, F, -1, v * .5, tinta); }
      x.strokeStyle = '#a65a4a'; x.lineWidth = Math.max(1.6, 9 * e); x.lineCap = 'round'; x.beginPath(); x.moveTo(focX - 14 * e, focY - 4 * e); x.bezierCurveTo(focX + lingua * .4, focY - 6 * e, focX + lingua * .7, chao - 2, px, chao - F * .25); x.stroke();
      x.save(); x.translate(anda, chao - 463 * e + Math.abs(Math.sin(fase)) * 4 * e); x.scale(e, e); x.fillStyle = tinta;
      const perna = (q, y0, amp, f) => q[1] > y0 ? [q[0] + Math.sin(f) * amp * Math.pow((q[1] - y0) / (463 - y0), 1.2), q[1] - Math.max(0, Math.cos(f)) * 9 * faixa(q[1], y0 + 60, 463)] : q;
      k.bicho.forEach((peca, i) => { x.beginPath(); peca.forEach(P => { P.forEach((q, j) => { const s = i === 0 ? (q[0] > 385 && q[0] < 620 ? perna(q, 300, 46, fase) : q[0] > 925 && q[0] < 1230 ? perna(q, 290, 50, fase + Math.PI) : q) : i === 2 ? perna(q, 318, 46, fase + Math.PI) : i === 3 ? perna(q, 299, 46, fase) : q; j ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }); x.closePath(); }); x.fill('evenodd'); });
      x.restore(); x.restore(); ver(k.antes, 1 - faixa(g, .51, .555)); ver(k.depois, faixa(g, .555, .615));
    },
    parado(k, m) { this.mede(k, m); this.anda(k, 1, 0); [k.antes, k.depois].forEach(e => e.removeAttribute('style')); }
  };

  /* Pedagogia para Liberdade: a sala em fileiras vira roda. A lousa é a peça sobre educação bancária; ela deita no centro e vira a pergunta */
  const CORES = ['#f5c518', '#ec5597', '#f4eedd', '#17a04c'];
  G.roda = {
    telas: 3, ritmo: .82, entra: 'lado', classe: 'roda', segura: .45,
    monta(k) { quadroDe(k); k.lousa = foto('gestos/ppl-c2'); k.centro = foto('gestos/ppl-c5'); k.gesto.append(novo('p', 'esquema', 'Cartazes criados para a proposta, não publicados')); },
    mede(k, m) { afina(k); k.cel = m.cel; },
    anda(k, g, p) {
      const x = limpa(k), { w, h } = k, t = faixa(p, .22, .58), E = Math.min(w / (k.cel ? 9.1 : 9.6), h / 8.2), ox = w * .5, deita = suave(faixa(p, .57, .8)), oy = h * mistura(.67, .53, deita), yaw = mistura(-.42, .3, suave(faixa(p, 0, .95))), el = mistura(.62, .78, deita), cy = Math.cos(yaw), sy = Math.sin(yaw), se = Math.sin(el), ce = Math.cos(el);
      const P = (a, b, c) => [ox + (a * cy - b * sy) * E, oy + (a * sy + b * cy) * E * se - c * E * ce], fundura = (a, b) => a * sy + b * cy;
      const face = (pts, cor) => { x.beginPath(); pts.forEach((q, i) => { const r = P(...q); i ? x.lineTo(...r) : x.moveTo(...r); }); x.closePath(); x.fillStyle = cor; x.fill(); x.strokeStyle = cor; x.lineWidth = .6; x.stroke(); };
      const entra = i => solta(faixa(p, -.12 + i * .008, .06 + i * .008));
      /* cartaz: em pé, a primeira peça sobe como uma folha e mostra a segunda; com a roda aberta, ele deita no centro */
      const sobe = suave(faixa(p, .4, .55)), cai = deita, ang = cai * Math.PI / 2, LW = k.cel ? mistura(3.1, 3.5, cai) : mistura(2.55, 3.1, cai), LH = LW * 1.25, by = mistura(-3.1, LH / 2 - (k.cel ? .3 : .15), cai), bz = mistura(.85, .02, cai), quina = (u, v) => [(u - .5) * LW, by - v * LH * Math.sin(ang), bz + v * LH * Math.cos(ang)];
      const cartaz = () => { const o = P(...quina(0, 1)), u = P(...quina(1, 1)), v = P(...quina(0, 0)), al = entra(0); x.save(); x.globalAlpha = al; if (cai < 1) { x.save(); x.globalAlpha = al * .28 * (1 - cai); face([[-LW / 2, by, .0], [LW / 2, by, .0], [LW / 2 + .5, by + .9, .0], [-LW / 2 + .5, by + .9, .0]], '#101c5c'); x.restore(); if (cai < .3) for (const s of [-1, 1]) { x.strokeStyle = '#f4eedd'; x.lineWidth = E * .07; x.beginPath(); x.moveTo(...P(s * LW * .4, by - .02, 0)); x.lineTo(...P(s * LW * .4, by, bz + .1)); x.stroke(); } }
        x.transform((u[0] - o[0]) / 640, (u[1] - o[1]) / 640, (v[0] - o[0]) / 800, (v[1] - o[1]) / 800, o[0], o[1]); if (sobe > 0 && pronta(k.centro)) x.drawImage(k.centro, 0, 0, 640, 800);
        if (sobe < 1 && pronta(k.lousa)) { const b = 800 * (1 - sobe); if (sobe > 0) { const s = x.createLinearGradient(0, b, 0, b + 40); s.addColorStop(0, 'rgba(8,14,50,.45)'); s.addColorStop(1, 'rgba(8,14,50,0)'); x.fillStyle = s; x.fillRect(0, b, 640, Math.min(40, 800 - b)); } x.beginPath(); x.rect(0, 0, 640, b); x.clip(); x.drawImage(k.lousa, 0, b - 800, 640, 800); } x.restore(); };
      const mesas = Array.from({ length: 12 }, (_, i) => {
        const c = i % 4, l = Math.floor(i / 4), fx = (c - 1.5) * 1.85, fy = -.9 + l * 1.85, q = suave(faixa(t, .08 + (i % 5) * .05, .72 + (i % 5) * .05));
        /* cada carteira vai para o lugar mais perto dela na roda */
        const a1 = ORDEM[i] / 12 * TAU + .26, rx = Math.cos(a1) * 3.75, ry = Math.sin(a1) * 3.75, arco = Math.sin(q * Math.PI) * .5, X = mistura(fx, rx, q) + Math.cos(a1) * arco, Y = mistura(fy, ry, q) + Math.sin(a1) * arco; let da = (a1 + Math.PI) - (-Math.PI / 2); da = Math.atan2(Math.sin(da), Math.cos(da)); return { X, Y, a: -Math.PI / 2 + da * q, cor: CORES[(i * 3 + l) % 4], e: entra(i + 3) };
      });
      const mesa = ({ X, Y, a, cor, e }) => {
        if (e <= 0) return; const ca = Math.cos(a), sa = Math.sin(a), L = (f, s, z) => [X + f * ca - s * sa, Y + f * sa + s * ca, z + (1 - e) * 2.4]; x.save(); x.globalAlpha = e;
        face([[-.5, -.5], [.72, -.5], [.72, .5], [-.5, .5]].map(([f, s]) => { const q = L(f, s, 0); return [q[0] + .12, q[1] + .12, 0]; }), 'rgba(14,26,92,.34)');
        x.strokeStyle = '#111a4d'; x.lineWidth = Math.max(1.2, E * .055); x.lineCap = 'round'; x.beginPath(); for (const [f, s, z] of [[-.4, -.38, .5], [-.4, .38, .5], [.34, -.38, .5], [.34, .38, 1.02]]) { x.moveTo(...P(...L(f, s, 0))); x.lineTo(...P(...L(f, s, z))); } x.moveTo(...P(...L(-.44, -.3, .5))); x.lineTo(...P(...L(-.5, -.3, 1.2))); x.moveTo(...P(...L(-.44, .3, .5))); x.lineTo(...P(...L(-.5, .3, 1.2))); x.stroke();
        const esc = c => tom(c, '#111a4d', .26), bloco = (f0, f1, s0, s1, z0, z1, c) => { /* só as faces voltadas para quem olha */ const A = [[f0, s0], [f1, s0], [f1, s1], [f0, s1]]; A.forEach((q, i) => { const r = A[(i + 1) % 4], n = [r[1] - q[1], q[0] - r[0]], nx = n[0] * ca - n[1] * sa, ny = n[0] * sa + n[1] * ca; if (nx * sy + ny * cy > 0) face([L(...q, z0), L(...r, z0), L(...r, z1), L(...q, z1)], tom(c, '#111a4d', .2 + .22 * Math.abs(nx * cy - ny * sy) / Math.hypot(nx, ny))); }); face(A.map(q => L(...q, z1)), c); };
        const partes = [[-.02, () => bloco(-.45, .4, -.44, .44, .48, .56, cor)], [-.5, () => bloco(-.56, -.48, -.42, .42, .84, 1.36, cor)], [.5, () => bloco(.12, .74, -.5, .5, 1, 1.07, tom(cor, '#ffffff', .38))]];
        partes.sort((m, n) => fundura(m[0] * ca, m[0] * sa) - fundura(n[0] * ca, n[0] * sa)).forEach(q => q[1]()); x.restore();
      };
      /* quem está atrás do cartaz é desenhado antes dele: nenhuma carteira passa por cima do texto */
      const meio = fundura(0, by - LH * Math.sin(ang) * .5); let posto = false; mesas.sort((m, n) => fundura(m.X, m.Y) - fundura(n.X, n.Y)).forEach(q => { if (!posto && fundura(q.X, q.Y) > meio) { cartaz(); posto = true; } mesa(q); });
    },
    parado(k, m) { this.mede(k, m); this.anda(k, 1, .95); }
  };
  /* vaga de cada carteira na roda (12 vagas, no sentido do relógio a partir da direita): a mais próxima, sem cruzar */
  const ORDEM = (() => { const f = Array.from({ length: 12 }, (_, i) => { const c = i % 4, l = Math.floor(i / 4); return Math.atan2(-.9 + l * 1.85 - .95, (c - 1.5) * 1.85); }), o = [...f.keys()].sort((a, b) => (f[a] + TAU) % TAU - (f[b] + TAU) % TAU), r = []; o.forEach((i, v) => { r[i] = v; }); return r; })();

  /* Bôa da Floresta: a identificação por foto. O contorno corre a planta, ela sai da foto e vira ficha. Fotos, nomes e créditos: demonstração no ar */
  const ESPECIES = [['e03', 'Beldroega', 'Portulaca oleracea', 'Ton Rulkens, CC BY-SA 2.0'], ['e05', 'Capuchinha', 'Tropaeolum majus', 'autor não informado no Commons (J-Luc presumido), CC BY-SA 3.0'], ['e10', 'Cogumelo-ostra-rosa', 'Pleurotus djamor', 'Gerly123 e Ak ccm, CC BY-SA 3.0']];
  G.ficha = {
    telas: 3.8, ritmo: .85, classe: 'fichas', creditos: 'Bôa da Floresta: ' + ESPECIES.map(p => `${p[1]}, ${p[3]}`).join('; ') + ', via Wikimedia Commons e Wikipédia, como creditado na demonstração. As plantas foram recortadas das fotos',
    monta(k) { quadroDe(k); letras('600 20px Fraunces', 'italic 400 16px "Instrument Sans"'); k.esp = ESPECIES.map(([id, nome, sci]) => { const c = CONTORNOS[id], pts = pontos(c.p); let t = 0; const acum = pts.map((q, i) => { const r = pts[(i + 1) % pts.length]; const d = Math.hypot(r[0] - q[0], r[1] - q[1]); t += d; return t; }); return { nome, sci, c, pts, acum, total: t, foto: foto(id), corte: foto('gestos/' + id + '-recorte') }; }); },
    mede(k) { afina(k); },
    anda(k, g, p, m) {
      const x = limpa(k), { w, h } = k, u = faixa(p, 1.8, k.fim / this.ritmo - .34) * 3.12, cel = w < 500, CW = Math.min(w * (cel ? .62 : .54), h * (cel ? .5 : .6)), CH = CW * 1.32;
      const lugar = cel ? [[.25, .23, -5], [.74, .3, 4], [.44, .76, -2]] : [[.19, .47, -5], [.51, .4, 2], [.82, .53, 5]], mini = cel ? .64 : Math.min(.6, w * .33 / CW);
      k.esp.forEach((s, i) => {
        const a = u - i; if (a <= 0 || !pronta(s.foto) || !pronta(s.corte)) return; const chega = solta(faixa(a, 0, .16)), risco = suave(faixa(a, .12, .46)), solta_ = suave(faixa(a, .46, .68)), guarda = suave(faixa(a, .82, 1.12)), [lx, ly, lr] = lugar[i];
        const [b0, b1, b2, b3] = s.c.bb, bw = b2 - b0, bh = b3 - b1, X = mistura(w * .5, w * lx, guarda), Y = mistura(h * .5, h * ly, guarda), Z = mistura(1, mini, guarda), rot = mistura(0, lr, guarda) * Math.PI / 180;
        const fw = Math.min(w * (cel ? .96 : .86), h * .84 * s.c.w / s.c.h), fe = fw / s.c.w, fh = s.c.h * fe, ce = Math.min(CW * .98 / bw, CH * .66 / bh);
        x.save(); x.globalAlpha = lim(chega * 1.6); x.translate(X, Y + (1 - chega) * h * .6); x.rotate(rot + (1 - chega) * .16);
        /* a ficha sobe por trás enquanto a foto cai */
        if (solta_ > 0) { x.save(); x.scale(Z, Z); x.globalAlpha = solta_; x.translate(0, (1 - solta_) * h * .16); x.shadowColor = 'rgba(31,40,60,.32)'; x.shadowBlur = (cel ? 16 : 34) * k.d; x.shadowOffsetY = (cel ? 8 : 18) * k.d; x.fillStyle = '#faf6ec'; caixa(x, -CW / 2, -CH / 2, CW, CH, 14); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(31,74,54,.28)'; x.lineWidth = 1; caixa(x, -CW / 2 + 9, -CH / 2 + 9, CW - 18, CH - 18, 8); x.stroke();
          x.fillStyle = '#1f4a36'; x.textAlign = 'center'; let t = Math.max(Math.min(CW * .098, 34), 15.5 / mini); x.font = `600 ${t}px Fraunces, serif`; t *= Math.min(1, (CW - 40) / x.measureText(s.nome).width); x.globalAlpha = faixa(a, .58, .72); x.font = `600 ${t}px Fraunces, serif`; x.fillText(s.nome, 0, CH * .335); let ts = Math.max(13 / mini * (cel ? .95 : 1), t * .6); x.font = `italic 400 ${ts}px "Instrument Sans", sans-serif`; ts *= Math.min(1, (CW - 30) / x.measureText(s.sci).width); x.font = `italic 400 ${ts}px "Instrument Sans", sans-serif`; x.fillText(s.sci, 0, CH * .335 + Math.max(t * 1.05, ts * 1.25)); x.restore(); }
        const cai = solta_; if (cai < 1) { x.save(); x.globalAlpha = lim(chega * 1.6) * (1 - faixa(a, .56, .68)); x.translate(0, cai * h * .5); x.rotate(cai * -.22); x.shadowColor = 'rgba(31,40,60,.34)'; x.shadowBlur = 36 * k.d; x.shadowOffsetY = 18 * k.d; x.fillStyle = '#fff'; caixa(x, -fw / 2, -fh / 2, fw, fh, 12); x.fill(); x.shadowColor = 'transparent'; x.clip(); x.drawImage(s.foto, -fw / 2, -fh / 2, fw, fh); /* fora do contorno, a foto recua */ x.fillStyle = `rgba(22,44,34,${(.5 * risco).toFixed(3)})`; x.fillRect(-fw / 2, -fh / 2, fw, fh); x.restore(); }
        /* a planta recortada */
        const px = mistura((b0 + bw / 2 - s.c.w / 2) * fe, 0, solta_), py = mistura((b1 + bh / 2 - s.c.h / 2) * fe, -CH * .125, solta_) , pe = mistura(fe, ce, solta_) * (1 + Math.sin(solta_ * Math.PI) * .1); x.save(); x.scale(Z, Z); x.translate(px, py); x.scale(pe, pe);
        if (risco > 0) { x.save(); if (solta_ > 0) { x.shadowColor = `rgba(20,40,30,${(.42 * solta_).toFixed(2)})`; x.shadowBlur = 16 * k.d; x.shadowOffsetY = 9 * k.d; } x.drawImage(s.corte, -bw / 2, -bh / 2, bw, bh); x.restore();
          if (a < .8) { x.globalAlpha = 1 - faixa(a, .62, .8); const ate = risco * s.total; x.beginPath(); x.moveTo(s.pts[0][0] - b0 - bw / 2, s.pts[0][1] - b1 - bh / 2); let fim = s.pts[0]; for (let j = 0; j < s.pts.length; j++) { const q = s.pts[j], r = s.pts[(j + 1) % s.pts.length], c0 = j ? s.acum[j - 1] : 0; if (c0 >= ate) break; const t = lim((ate - c0) / (s.acum[j] - c0)); fim = [mistura(q[0], r[0], t), mistura(q[1], r[1], t)]; x.lineTo(fim[0] - b0 - bw / 2, fim[1] - b1 - bh / 2); } x.strokeStyle = '#fffdf4'; x.lineWidth = 3.2 / pe; x.lineJoin = 'round'; x.stroke(); if (risco < 1) { x.fillStyle = '#fffdf4'; x.beginPath(); x.arc(fim[0] - b0 - bw / 2, fim[1] - b1 - bh / 2, 7 / pe, 0, TAU); x.fill(); } } }
        x.restore(); x.restore();
      });
    },
    parado(k, m) { afina(k); k.fim = 9; this.anda(k, 1, 99, m); }
  };

  /* Aliança: o anúncio desmontado, peça da própria proposta. Cada truque descola como figurinha; por baixo, o nome dele */
  const DESMONTE = [['mascote', 1, ['O mascote'], .5, .55, [-.5, 1]], ['brinde', 2, ['O brinde'], .5, .5, [1, .25]], ['promessa', 3, ['A promessa', 'de saúde'], .52, .5, [.9, -.7]], ['imagem', 4, ['A imagem', 'que não', 'está dentro'], .49, .56, [.8, 1]], ['selo', 5, ['O selo verde'], .75, .5, [-1, -.5]]];
  G.desmonte = {
    telas: 3, ritmo: .82, entra: 'queda', classe: 'desmonte', segura: .35,
    monta(k) { quadroDe(k); letras('400 20px Anton', '900 20px Montserrat'); k.folha = foto('gestos/anuncio'); k.truques = DESMONTE.map(([id, n, nome, ax, ay, dir]) => ({ id, n, nome, ax, ay, dir, r: TRUQUES[id], im: foto('gestos/anuncio-' + id) })); k.gesto.append(novo('p', 'esquema', 'Produto e mascote fictícios')); },
    mede(k) { afina(k); },
    /* silhueta do adesivo numa cor só: o verso, e a marca que ele deixa */
    chapa(t, cor) { const c = document.createElement('canvas'); c.width = t.im.naturalWidth; c.height = t.im.naturalHeight; const x = c.getContext('2d'); x.drawImage(t.im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return c; },
    anda(k, g, p) {
      if (!pronta(k.folha) || !k.truques.every(t => pronta(t.im))) return; k.truques.forEach(t => { t.marca = t.marca || this.chapa(t, '#fffaf0'); t.verso = t.verso || this.chapa(t, '#ece6da'); });
      const x = limpa(k), { w, h } = k, FW = 631, FH = 785, e = Math.min(w * .9 / FW, h * .92 / FH), sobe = solta(faixa(p, -.02, .2)); x.save(); x.translate(w / 2, h / 2 + (1 - sobe) * h * .7); x.rotate((-1.6 + (1 - sobe) * -9) * Math.PI / 180); x.scale(e, e); x.translate(-FW / 2, -FH / 2);
      x.save(); x.shadowColor = 'rgba(60,40,0,.42)'; x.shadowBlur = 34 * k.d * e; x.shadowOffsetY = 14 * k.d * e; x.fillStyle = '#fff'; x.fillRect(0, 0, FW, FH); x.restore(); x.drawImage(k.folha, 0, 0, FW, FH); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(5, 5, FW - 10, FH - 10);
      const fase = i => faixa(p, .2 + i * .085, .4 + i * .085);
      k.truques.forEach((t, i) => { if (fase(i) > 0) { const [a, b, c, d] = t.r; x.drawImage(t.marca, a, b, c, d); } });
      k.truques.forEach((t, i) => { const v = faixa(fase(i), .5, .85); if (v > 0) this.nome(x, t, solta(v)); });
      k.truques.forEach((t, i) => { const f = fase(i); if (f < 1) this.adesivo(x, t, f, k.d * e); }); x.restore();
    },
    nome(x, t, v) {
      const [a, b, c, d] = t.r, T = t.id === 'imagem' ? 27 : 31, cx = a + c * t.ax, cy = b + d * t.ay; x.save(); x.globalAlpha = v; x.translate(cx, cy); x.scale(mistura(.8, 1, v), mistura(.8, 1, v)); x.font = `400 ${T}px Anton, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const alto = t.nome.length * (T * 1.42), y0 = -alto / 2 + T * .7 + (t.id === 'brinde' ? 0 : 14);
      t.nome.forEach((l, i) => { const L = x.measureText(l.toUpperCase()).width + 20; x.save(); x.translate(0, y0 + i * T * 1.42); x.rotate((i % 2 ? .012 : -.02)); x.fillStyle = '#fadc26'; x.fillRect(-L / 2, -T * .72, L, T * 1.44); x.fillStyle = '#1d1d1d'; x.fillText(l.toUpperCase(), 0, T * .06); x.restore(); });
      const nl = t.id === 'brinde', nx = nl ? -x.measureText(t.nome[0].toUpperCase()).width / 2 - 34 : 0, ny = nl ? y0 : y0 - T * 1.42; x.fillStyle = '#fadc26'; x.strokeStyle = '#1d1d1d'; x.lineWidth = 4; x.beginPath(); x.arc(nx, ny, 19, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#1d1d1d'; x.font = '900 22px Montserrat, sans-serif'; x.fillText(t.n, nx, ny + 1.5); x.restore();
    },
    /* descolar: a dobra corre o adesivo; o lado solto aparece pelo verso, espelhado na linha da dobra */
    adesivo(x, t, f, d) {
      const [a, b, c, h] = t.r; if (f <= 0) { x.drawImage(t.im, a, b, c, h); return; }
      const m = Math.hypot(...t.dir), nx = t.dir[0] / m, ny = t.dir[1] / m, cx = a + c / 2, cy = b + h / 2, R = Math.abs(nx) * c / 2 + Math.abs(ny) * h / 2, dob = suave(faixa(f, 0, .72)), D = -R + dob * R * 2, voa = faixa(f, .55, 1), G2 = 1800;
      x.save(); x.translate(nx * voa * 60, voa * voa * 620); x.translate(cx, cy); x.rotate(voa * voa * .5 * Math.sign(nx || 1)); x.globalAlpha = 1 - faixa(voa, .7, 1);
      const meia = s => { x.beginPath(); const q = (u, v) => [nx * u - ny * v, ny * u + nx * v]; x.moveTo(...q(D, -G2)); x.lineTo(...q(D, G2)); x.lineTo(...q(D + s * G2, G2)); x.lineTo(...q(D + s * G2, -G2)); x.closePath(); x.clip(); };
      if (dob < 1) { x.save(); meia(1); x.drawImage(t.im, -c / 2, -h / 2, c, h); x.restore(); }
      x.save(); meia(1); x.shadowColor = 'rgba(40,25,0,.4)'; x.shadowBlur = 16 * d; x.shadowOffsetX = nx * 5 * d; x.shadowOffsetY = (ny * 5 + 5) * d; x.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * D * nx, 2 * D * ny); x.drawImage(t.verso, -c / 2, -h / 2, c, h); x.restore();
      /* a curva do papel, junto da dobra */
      const lar = Math.min(R * .5, 46), gr = x.createLinearGradient(nx * D, ny * D, nx * (D + lar), ny * (D + lar)); gr.addColorStop(0, 'rgba(90,70,40,.3)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      t.aux = t.aux || document.createElement('canvas'); const A = t.aux, L = Math.ceil(Math.hypot(c, h) * 2); if (A.width !== L) A.width = A.height = L; const y = A.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, L, L); y.translate(L / 2, L / 2); y.save(); y.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * D * nx, 2 * D * ny); y.drawImage(t.verso, -c / 2, -h / 2, c, h); y.restore(); y.globalCompositeOperation = 'source-in'; y.fillStyle = gr; y.fillRect(-L, -L, L * 2, L * 2); x.save(); meia(1); x.drawImage(A, -L / 2, -L / 2); x.restore(); x.restore();
    },
    parado(k) { afina(k); this.anda(k, 1, 1); }
  };

  /* SOS Pantanal: a cheia. A água sobe pela régua até cada total e baixa ao mais recente. Valor e página de cada um: dossiê do estudo no ar */
  const TOTAIS = [[24, 'no microsite Brigadas'], [27, 'na página de prevenção'], [32, 'na página de doação “Brigadas o ano todo”'], [29, 'no Relatório Anual 2025, o mais recente, e na página de doação']];
  G.cheia = {
    telas: 3.4, ritmo: .8, classe: 'cheia', solido: true,
    monta(k) { quadroDe(k); k.gesto.append(novo('p', 'esquema pergunta', 'Total de brigadas, por página, em 22/12/2026')); k.marcos = TOTAIS.map(([n, onde]) => { const d = novo('div', 'marco' + (n === 29 ? ' atual' : '')); d.append(novo('strong', '', n), novo('span', '', onde)); d.n = n; k.gesto.append(d); return d; }); k.gesto.append(novo('p', 'recorte', 'O estudo lista um quinto número, 66, que conta outra coisa: brigadas com monitoramento.'), novo('p', 'eixo', 'número de brigadas')); },
    yDe(k, n) { return k.h * mistura(k.cel ? .72 : .8, k.cel ? .13 : .16, (n - 23) / 10); },
    mede(k, m) {
      afina(k); k.cel = m.cel; const { w, h } = k; k.rx = m.cel ? 22 : 54; k.marcos.forEach(d => { d.style.top = this.yDe(k, d.n) + 'px'; d.style.left = k.rx + (m.cel ? 26 : 40) + 'px'; });
      /* a paisagem fica à direita das legendas (xl), sem palmeira nem sol atrás do texto; é desenhada uma vez; a água a espelha a cada quadro */
      const xl = k.xl = Math.max(...k.marcos.map(d => d.offsetLeft + d.offsetWidth)) + 10;
      const c = k.terra = document.createElement('canvas'); c.width = k.cv.width; c.height = k.cv.height; const x = c.getContext('2d'); x.scale(k.d, k.d); const r = sorte(7), chao = h * .86;
      const sy = h * (m.cel ? .5 : .47), sr = Math.min(w, h) * (m.cel ? .13 : .15), sx = Math.max(w * .74, xl + sr); const au = x.createRadialGradient(sx, sy, sr * .8, sx, sy, sr * 3.4); au.addColorStop(0, 'rgba(252,188,0,.34)'); au.addColorStop(1, 'rgba(252,188,0,0)'); x.fillStyle = au; x.fillRect(0, 0, w, h); x.fillStyle = '#fcbc00'; x.beginPath(); x.arc(sx, sy, sr, 0, TAU); x.fill();
      const mato = (y, alto, cor, s) => { const q = sorte(s); x.fillStyle = cor; x.beginPath(); x.moveTo(0, h); x.lineTo(0, y); for (let a = 0; a <= w + 20;) { const l = alto * (.5 + q() * .9), z = alto * (.35 + q() * .75) * (.7 + .5 * Math.sin(a / w * 7 + s)); x.bezierCurveTo(a + l * .1, y - z, a + l * .9, y - z, a + l, y - z * .22); a += l; } x.lineTo(w, h); x.closePath(); x.fill(); };
      const caranda = (px, py, alto, cor, tomb, B) => { const topo = [px + tomb * alto, py - alto], R = alto * .2 * B; x.strokeStyle = x.fillStyle = cor; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const t = i / 26, u = (i + 1) / 26, f = v => [px + tomb * alto * v * v, py - alto * v]; x.lineWidth = alto * (.03 - .009 * t); x.beginPath(); x.moveTo(...f(t)); x.lineTo(...f(u)); x.stroke(); }
        for (let i = 0; i < 38; i++) { const a = -Math.PI / 2 + ((i % 19) / 18 - .5) * 5.1 + (r() - .5) * .3, c1 = R * (i < 19 ? .5 + r() * .22 : .12 + r() * .24), bx = topo[0] + Math.cos(a) * c1, by = topo[1] + Math.sin(a) * c1, L = R * (.6 + r() * .22); x.strokeStyle = x.fillStyle = i < 19 ? cor : tom(cor, '#3b8c76', .3); x.lineWidth = alto * .006; x.beginPath(); x.moveTo(...topo); x.lineTo(bx, by); x.stroke(); for (let j = 0; j < 11; j++) { const b = a + (j / 10 - .5) * 2.5, q = L * (1 - Math.abs(j / 10 - .5) * .5), nx = -Math.sin(b) * R * .035, ny = Math.cos(b) * R * .035; x.beginPath(); x.moveTo(bx - nx, by - ny); x.quadraticCurveTo(bx + Math.cos(b) * q * .5 - nx * 1.4, by + Math.sin(b) * q * .5 - ny * 1.4, bx + Math.cos(b) * q, by + Math.sin(b) * q + q * .12); x.quadraticCurveTo(bx + Math.cos(b) * q * .5 + nx, by + Math.sin(b) * q * .5 + ny, bx + nx, by + ny); x.fill(); } } };
      mato(h * .6, h * .055, '#1f6656', 3); mato(h * .68, h * .075, '#114a3f', 5); const B = Math.min(1, (w - xl) * .95 / (h * .7 * .32)), lugar = (a, z, t) => Math.max(w * a, xl + h * z * (.32 * B - t)); [[.63, .7, .36, .03], [.93, .71, .42, -.05]].forEach(([a, b, z, t]) => caranda(lugar(a, z, t), h * b, h * z, '#114a3f', t, B)); mato(h * .8, h * .06, '#0a362e', 9); [[.72, .86, .58, -.045], [.87, .88, .7, .035]].forEach(([a, b, z, t]) => caranda(lugar(a, z, t), h * b, h * z, '#062820', t, B)); x.fillStyle = '#062820'; x.fillRect(0, chao, w, h);
    },
    nivel(g) { const T = [[0, 23.2], [.16, 24], [.26, 24], [.42, 27], [.52, 27], [.7, 32], [.78, 32], [.95, 29], [1, 29]]; for (let i = 1; i < T.length; i++) if (g <= T[i][0]) return mistura(T[i - 1][1], T[i][1], suave(faixa(g, T[i - 1][0], T[i][0]))); return 29; },
    anda(k, g, p) {
      if (!k.terra) return; /* parada, a cena se funde ao fundo; na passagem de cor, a borda fica nítida */
      k.gesto.style.setProperty('--mk', ((k.cel ? 40 : 90) * (1 - faixa(p * this.ritmo, k.fim - .58, k.fim - .42))).toFixed(1) + 'px'); const x = limpa(k), { w, h, d } = k, n = this.nivel(g), y = this.yDe(k, n), ce = x.createLinearGradient(0, 0, 0, h); ce.addColorStop(0, '#18574b'); ce.addColorStop(.62, '#2a7362'); x.fillStyle = ce; x.fillRect(0, 0, w, h); x.drawImage(k.terra, 0, 0, w, h);
      /* o céu também escurece um pouco atrás das legendas */
      const ce2 = x.createLinearGradient(0, 0, k.xl * 1.3, 0); ce2.addColorStop(0, 'rgba(5,38,31,0)'); ce2.addColorStop(.12, 'rgba(5,38,31,.46)'); ce2.addColorStop(.75, 'rgba(5,38,31,.46)'); ce2.addColorStop(1, 'rgba(5,38,31,0)'); x.fillStyle = ce2; x.fillRect(0, 0, w, h);
      /* a régua, cravada no fundo do rio */
      const rx = k.rx, rl = k.cel ? 13 : 20, cima = this.yDe(k, 33.4), regua = c => { c.fillStyle = '#f7f4ea'; c.fillRect(rx, cima, rl, h - cima); c.fillStyle = '#0a2f28'; for (let i = 23; i <= 33; i++) { const a = this.yDe(k, i), u = this.yDe(k, 23) - this.yDe(k, 24); c.fillRect(rx, a - 1, rl, 2); c.fillRect(rx + (i % 2 ? 0 : rl / 2), a - u, rl / 2, u); } }; regua(x);
      const pico = Math.max(n, g > .7 ? 32 : n); if (pico - n > .05) { const yp = this.yDe(k, pico); x.fillStyle = 'rgba(4,28,23,.34)'; x.fillRect(rx, yp, rl, y - yp); }
      /* a água: espelho em torno do nível, em fatias que mal se deslocam */
      x.save(); x.beginPath(); x.rect(0, y, w, h - y); x.clip(); const ag = x.createLinearGradient(0, y, 0, h); ag.addColorStop(0, '#2d7a69'); ag.addColorStop(1, '#0a3a32'); x.fillStyle = ag; x.fillRect(0, y, w, h - y); x.globalAlpha = .62;
      const F = 5; for (let a = 0; a < h - y; a += F) { const src = y - a - F; if (src < 0) break; const des = Math.sin(a * .11 + p * 5) * Math.min(5, .4 + a * .016); x.save(); x.translate(des, y + a); x.scale(1, -1); x.drawImage(k.terra, 0, src * d, w * d, F * d, 0, -F - .5, w, F + 1); x.restore(); }
      x.globalAlpha = .4; x.save(); x.translate(0, 2 * y); x.scale(1, -1); regua(x); x.restore(); x.globalAlpha = .5; const s = sorte(21); x.fillStyle = '#d8efe4'; for (let i = 0; i < 26; i++) { const a = s(), b = s(), l = (20 + s() * 90) * (.4 + a); x.globalAlpha = .1 + .22 * (1 - a) * s(); x.fillRect(b * w + Math.sin(p * 2 + i) * 8, y + 6 + a * a * (h - y), l, 1); }
      /* a água escurece atrás das legendas */
      x.globalAlpha = 1; const so = x.createLinearGradient(0, 0, k.xl * 1.25, 0); so.addColorStop(0, 'rgba(5,38,31,.74)'); so.addColorStop(.78, 'rgba(5,38,31,.7)'); so.addColorStop(1, 'rgba(5,38,31,0)'); x.fillStyle = so; x.fillRect(0, y, w, h - y); x.restore();
      const pe = x.createLinearGradient(0, h * (k.cel ? .69 : .74), 0, h * (k.cel ? .8 : .88)); pe.addColorStop(0, 'rgba(6,40,33,0)'); pe.addColorStop(1, 'rgba(6,40,33,.9)'); x.fillStyle = pe; x.fillRect(0, h * .69, w, h * .31);
      const li = x.createLinearGradient(k.xl - 30, 0, k.xl + 60, 0); li.addColorStop(0, 'rgba(232,248,240,.3)'); li.addColorStop(1, 'rgba(232,248,240,.85)'); x.fillStyle = li; x.fillRect(0, y - .75, w, 1.5);
      const quando = [.13, .4, .68, .9]; k.marcos.forEach((e, i) => { const v = faixa(g, quando[i], quando[i] + .07), vez = i === 3 ? 1 : 1 - faixa(g, [.28, .54, .8][i], [.36, .62, .88][i]); e.style.opacity = v.toFixed(3); e.style.setProperty('--vez', i === 3 ? 1 : vez); });
    },
    parado(k, m) { this.mede(k, m); k.fim = 9; this.anda(k, 1, 0); }
  };
})();
