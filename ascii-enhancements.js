const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const figure = document.querySelector('.orbit-art');
const canvas = document.querySelector('#orbit-canvas');
if (figure && canvas) {
  const targetInterval = 1000 / 30;
  const context = canvas.getContext('2d', { alpha: false });
  let renderer;
  let loading = false;
  let visible = false;
  let frameId;
  let elapsed = 8;
  let lastFrame;
  let nextFrame;
  let renderTime = 0;
  const active = () => renderer && visible && !document.hidden && !reducedMotion.matches;

  function tick(now) {
    frameId = undefined;
    if (active() && (nextFrame === undefined || now + 1 >= nextFrame)) {
      if (lastFrame !== undefined) elapsed += Math.min((now - lastFrame) / 1000, 0.25);
      lastFrame = now;
      const start = performance.now();
      renderer(elapsed);
      renderTime = renderTime * 0.9 + (performance.now() - start) * 0.1;
      // Leave time for input and layout on devices where drawing is slower.
      const interval = Math.max(targetInterval, renderTime * 4);
      nextFrame = Math.max((nextFrame ?? now) + interval, now + interval / 2);
    }
    sync();
  }

  function sync() {
    if (active()) {
      if (frameId === undefined) frameId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frameId);
      frameId = lastFrame = nextFrame = undefined;
    }
  }

  async function load() {
    if (renderer || loading || !context) return;
    loading = true;
    try {
      const { default: createFrame, meta } = await import('./assets/ascii/edge-orbit.js?v=orbit-30');
      const frame = createFrame();
      const { cols, rows } = meta;
      const cells = cols * rows;
      const color = new Uint8Array(cells);
      const glyphs = new Uint8Array(cells);
      const previous = new Uint8Array(cells);
      const output = { color, glyphs };
      const size = canvas.width / cols;
      const symbols = [' ', '·', '•', '●'];
      const lightPalette = [
        '#eeefee', '#e0e4e3', '#ced6d8', '#b5c3ca', '#93a9b5', '#748e9d', '#5b7689', '#3d5b72',
        '#e9e8e5', '#d5d2ce', '#b2ada8', '#8b8989',
        '#eee4db', '#e2c9b6', '#cca185', '#bb7c57', '#be632c', '#c4471c', '#d5702f',
        '#e7ddd1', '#ceb493', '#b98b59', '#ad6b2b', '#a95525', '#9d451d', '#873917', '#783015'
      ];
      const darkPaper = '#05080e';
      const lightPaper = '#faf9f6';
      function makeAtlas(palette, paper) {
        const atlas = document.createElement('canvas');
        atlas.width = size * symbols.length;
        atlas.height = size * palette.length;
        const ink = atlas.getContext('2d', { alpha: false });
        ink.fillStyle = paper;
        ink.fillRect(0, 0, atlas.width, atlas.height);
        ink.font = `${size}px monospace`;
        ink.textAlign = 'center';
        ink.textBaseline = 'middle';
        palette.forEach((color, row) => {
          ink.fillStyle = color;
          symbols.forEach((glyph, col) => ink.fillText(glyph, (col + 0.5) * size, (row + 0.5) * size));
        });
        return atlas;
      }
      const darkAtlas = makeAtlas(meta.palette, darkPaper);
      const lightAtlas = makeAtlas(lightPalette, lightPaper);
      let lastAtlas;
      renderer = time => {
        const light = document.documentElement.dataset.theme === 'light';
        const atlas = light ? lightAtlas : darkAtlas;
        frame(time, output);
        if (atlas !== lastAtlas) {
          context.fillStyle = light ? lightPaper : darkPaper;
          context.fillRect(0, 0, canvas.width, canvas.height);
          previous.fill(0);
          lastAtlas = atlas;
        }
        // Opaque atlas tiles also erase glyphs that disappear between frames.
        for (let cell = 0; cell < cells; cell++) {
          const glyph = glyphs[cell];
          const paletteIndex = glyph ? color[cell] : 0;
          const tile = paletteIndex * symbols.length + glyph;
          if (tile === previous[cell]) continue;
          previous[cell] = tile;
          context.drawImage(atlas, glyph * size, paletteIndex * size, size, size,
            (cell % cols) * size, Math.floor(cell / cols) * size, size, size);
        }
      };
      renderer(elapsed);
      canvas.classList.add('is-ready');
      sync();
    } catch {
      loading = false;
    }
  }
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0.01;
    if (visible) load();
    sync();
  }, { threshold: 0.01 }).observe(figure);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  new MutationObserver(() => { if (renderer) renderer(elapsed); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
