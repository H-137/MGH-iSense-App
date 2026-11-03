/* iSense Curator · Lottie animations.
 * Authored as Lottie (bodymovin v5) JSON so they play with lottie-web (vendor/lottie_light.min.js).
 * Colors in the JSON are placeholders: every layer carries a class (`cl`) and css/styles.css
 * repaints it from the theme tokens, so the animations follow light and dark mode.
 *
 *   check      – a tick that draws itself in (status pill, toast). 0.5 s
 *   buildSheet – the Get to know me sheet assembling: page, header bar, four lines, check badge. 1.4 s
 *
 * Kept as JS objects (not .json files) so the app also runs from file:// with no server.
 */
(function () {
  'use strict';

  // ---- tiny builders for Lottie shape-layer JSON ----
  const K = v => ({ a: 0, k: v });
  const ease = { i: { x: [0.2], y: [1] }, o: { x: [0.45], y: [0] } };
  const anim = (t0, t1, from, to) => ({ a: 1, k: [{ ...ease, t: t0, s: Array.isArray(from) ? from : [from] }, { t: t1, s: Array.isArray(to) ? to : [to] }] });
  const tr = (o = {}) => ({ ty: 'tr', p: K(o.p || [0, 0]), a: K(o.a || [0, 0]), s: o.s || K([100, 100]), r: K(0), o: o.o || K(100), sk: K(0), sa: K(0) });
  const path = (pts, closed = false) => ({ ty: 'sh', ks: K({ i: pts.map(() => [0, 0]), o: pts.map(() => [0, 0]), v: pts, c: closed }) });
  const stroke = (rgb, w) => ({ ty: 'st', c: K([...rgb, 1]), o: K(100), w: K(w), lc: 2, lj: 2, ml: 4 });
  const fill = rgb => ({ ty: 'fl', c: K([...rgb, 1]), o: K(100), r: 1 });
  const trim = (t0, t1) => ({ ty: 'tm', s: K(0), e: anim(t0, t1, 0, 100), o: K(0), m: 1 });
  const layer = (ind, nm, cl, shapes, op, ks) => ({
    ddd: 0, ind, ty: 4, nm, cl, sr: 1, ao: 0, ip: 0, op, st: 0, bm: 0,
    ks: ks || { o: K(100), r: K(0), p: K([0, 0, 0]), a: K([0, 0, 0]), s: K([100, 100, 100]) },
    shapes
  });
  const comp = (nm, w, h, fr, op, layers) => ({ v: '5.7.4', nm, fr, ip: 0, op, w, h, ddd: 0, assets: [], layers });

  const NAVY = [0, 0.227, 0.588], TEAL = [0.004, 0.612, 0.647], INK = [0, 0.4, 0.424], LINE = [0.78, 0.82, 0.86], WHITE = [1, 1, 1];

  // ---- check: 48×48, tick draws in over ~0.5 s ----
  const check = comp('check', 48, 48, 60, 36, [
    layer(1, 'tick', 'tick', [
      { ty: 'gr', nm: 'tick', it: [path([[12, 25], [20.5, 33], [36, 16]]), trim(2, 24), stroke(INK, 5), tr()] }
    ], 36)
  ]);

  // ---- buildSheet: 132×154 ----
  const F = 84; // 1.4 s at 60 fps
  const sheetRect = [[18, 8], [114, 8], [114, 146], [18, 146]];
  const lines = [[46, 70, 102], [62, 30, 96], [78, 30, 88], [94, 30, 100], [110, 30, 76]];
  const buildSheet = comp('buildSheet', 132, 154, 60, F, [
    // check badge (top layer): pops in at the end
    layer(1, 'badge', 'badge', [
      { ty: 'gr', nm: 'badge', it: [{ ty: 'el', p: K([0, 0]), s: K([34, 34]), d: 1 }, fill(TEAL), tr()] },
      { ty: 'gr', nm: 'tick', it: [path([[-7, 0.5], [-2, 5.5], [7.5, -5]]), trim(66, 80), stroke(WHITE, 3.4), tr()] }
    ], F, {
      o: K(100), r: K(0), p: K([108, 136, 0]), a: K([0, 0, 0]),
      s: { a: 1, k: [{ i: { x: [0.3, 0.3, 0.3], y: [1.4, 1.4, 1] }, o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] }, t: 58, s: [0, 0, 100] }, { t: 70, s: [100, 100, 100] }] }
    }),
    // four text lines drawing in turn (first one is the name line, shorter, on the header)
    layer(2, 'lines', 'lines', lines.slice(1).map(([y, x0, x1], i) => ({
      ty: 'gr', nm: 'line' + i, it: [path([[x0, y], [x1, y]]), trim(26 + i * 7, 40 + i * 7), stroke(LINE, 5), tr()]
    })), F),
    // header bar grows from the left
    layer(3, 'bar', 'bar', [
      { ty: 'gr', nm: 'bar', it: [{ ty: 'rc', p: K([48, 0]), s: K([96, 14]), r: K(3), d: 1 }, fill(NAVY), tr()] }
    ], F, {
      o: K(100), r: K(0), p: K([18, 34, 0]), a: K([0, 0, 0]),
      s: { a: 1, k: [{ ...{ i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] }, o: { x: [0.45, 0.45, 0.45], y: [0, 0, 0] } }, t: 12, s: [0, 100, 100] }, { t: 28, s: [100, 100, 100] }] }
    }),
    // the page: outline draws on, paper fills
    layer(4, 'sheet', 'sheet', [
      { ty: 'gr', nm: 'paper', it: [path(sheetRect, true), fill(WHITE), tr()] },
      { ty: 'gr', nm: 'edge', it: [path(sheetRect, true), trim(0, 18), stroke(NAVY, 3), tr()] }
    ], F)
  ]);

  // ---- player helper ----
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = new WeakMap();

  /**
   * Mount an animation into `el`.
   * opts.play  – true: play from the start; false: show the finished state (no motion).
   * opts.loop  – loop it.
   * opts.onDone – called when it finishes (or immediately when motion is reduced / lottie missing).
   */
  function mount(el, data, opts = {}) {
    if (!el) return null;
    const prev = live.get(el); if (prev) { prev.destroy(); live.delete(el); }
    el.innerHTML = '';
    if (!window.lottie) { if (opts.onDone) opts.onDone(); return null; }
    const a = window.lottie.loadAnimation({
      container: el, renderer: 'svg', loop: !!opts.loop, autoplay: false,
      animationData: JSON.parse(JSON.stringify(data)),
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: false }
    });
    live.set(el, a);
    const still = opts.play === false || reduce();
    a.addEventListener('DOMLoaded', () => {
      if (still) { a.goToAndStop(a.totalFrames - 1, true); if (opts.onDone) opts.onDone(); }
      else { a.goToAndPlay(0, true); }
    });
    if (!still && opts.onDone) a.addEventListener('complete', opts.onDone);
    return a;
  }

  window.ISenseAnim = { data: { check, buildSheet }, mount, reducedMotion: reduce };
})();
