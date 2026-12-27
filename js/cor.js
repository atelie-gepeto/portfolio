/* Cor em OKLCH, sem biblioteca. mix(a,b,t): entre duas cores com croma, pelo caminho curto do matiz;
   quando um lado é quase neutro (o papel), reta em OKLab, para não passar por cor estranha. */
(function () {
  const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const delin = c => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  function hex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); }
  function oklch(h) {
    const [r, g, b] = hex(h).map(lin);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b),
          m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b),
          s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const L = .2104542553 * l + .793617785 * m - .0040720468 * s,
          A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s,
          B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function rgb(L, C, H) {
    const a = C * Math.cos(H), b = C * Math.sin(H);
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3,
          m = (L - .1055613458 * a - .0638541728 * b) ** 3,
          s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    const o = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
              -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
              -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    return o.map(c => Math.round(Math.min(1, Math.max(0, delin(c))) * 255));
  }
  const cache = {};
  const K = h => cache[h] || (cache[h] = oklch(h));
  function mixArr(a, b, t) {
    t = Math.min(1, Math.max(0, t));
    const A = K(a), B = K(b);
    if (Math.min(A[1], B[1]) < .04) {
      /* um dos lados é quase neutro (o papel): reta em OKLab, para o matiz não passear por outras cores */
      const a1 = A[1] * Math.cos(A[2]), b1 = A[1] * Math.sin(A[2]), a2 = B[1] * Math.cos(B[2]), b2 = B[1] * Math.sin(B[2]);
      const aa = a1 + (a2 - a1) * t, bb = b1 + (b2 - b1) * t;
      return rgb(A[0] + (B[0] - A[0]) * t, Math.hypot(aa, bb), Math.atan2(bb, aa));
    }
    let h1 = A[2], h2 = B[2];
    let d = h2 - h1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    return rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, h1 + d * t);
  }
  window.Cor = {
    mixArr,
    mix: (a, b, t) => 'rgb(' + mixArr(a, b, t).join(',') + ')',
    /* tabela de 256 passos a → b, para a onda */
    tabela(a, b) { const out = new Uint8ClampedArray(256 * 3); for (let i = 0; i < 256; i++) { const c = mixArr(a, b, i / 255); out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; } return out; }
  };
})();
