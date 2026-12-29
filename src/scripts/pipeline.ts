/**
 * Tells the pipeline diagram as a story: about 8 seconds, once, when 40% of it
 * is on screen; then a gold dot travels the loop.
 *
 * The SVG in the markup is the finished drawing. Everything is hidden from
 * here, so without JavaScript, or with reduced motion, nothing changes.
 * Only opacity, transform and stroke-dashoffset are animated.
 */
const NODE_MS = 300;
const EDGE_MS = 350;
const PULSE_MS = 600;
const PHASE_GAP_MS = 250;
const LAP_SECONDS = 12;
const SVG_NS = 'http://www.w3.org/2000/svg';

// Phases, then steps in order; names inside one step run together.
// "node:x" is g[data-node="x"], anything else is path[data-edge="x"].
const STORY: string[][][] = [
  // While I work
  [['node:agent'], ['agent-log'], ['node:log']],
  // Every night
  [
    ['agent-sessions'], ['node:sessions'], ['sessions-prepare'], ['node:prepare'],
    ['prepare-usage'], ['node:usage'],
    ['prepare-mark'], ['node:mark'], ['mark-choose'], ['node:choose'], ['choose-note'], ['node:note'],
  ],
  // Once a month; the last edge closes the loop
  [
    ['log-rail', 'usage-rail', 'note-rail'], ['rail-review'], ['node:review'],
    ['review-habit'], ['node:habit'], ['habit-agent'], ['pulse'],
  ],
];

// The loop the dot travels, in each drawing's own coordinates.
const LOOPS = {
  wide: 'M115 76V254H405V318Q405 327 396 327H124Q115 327 115 336V400H818V562Q818 574 806 574H4Q-8 574 -8 562V88Q-8 76 4 76H115Z',
  narrow: 'M89 68V504H314V640Q314 648 306 648H89V745H11Q3 745 3 737V76Q3 68 11 68H89Z',
};

export function initPipeline(): void {
  const wrap = document.querySelector<HTMLElement>('.pipewrap');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!wrap || reduced.matches) return;
  if (!('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;

  const svgs = Array.from(wrap.querySelectorAll<SVGSVGElement>('svg.pipe'));
  const animations: Animation[] = [];
  const restores: (() => void)[] = []; // puts each hidden element back
  const dots: SVGElement[] = [];
  let dotObserver: IntersectionObserver | undefined;
  let dotTimer = 0;

  // Hide everything and remember how to undo it, per drawing.
  const tracks = svgs.map((svg, n) => {
    const parts = new Map<string, { run: (delay: number) => void }>();

    svg.querySelectorAll<SVGGElement>('g[data-node]').forEach((node) => {
      node.style.opacity = '0';
      const restore = () => node.style.removeProperty('opacity');
      restores.push(restore);
      parts.set(`node:${node.dataset.node}`, {
        run: (delay) =>
          play(
            node,
            [{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'scale(1)' }],
            { delay, duration: NODE_MS },
            restore,
          ),
      });
    });

    svg.querySelectorAll<SVGPathElement>('path[data-edge]').forEach((edge) => {
      const name = edge.dataset.edge!;
      const marker = edge.getAttribute('marker-end');
      edge.removeAttribute('marker-end'); // the arrowhead waits for its line

      // Dashed lines keep their dashes: a mask draws over them instead.
      let mask: SVGMaskElement | undefined;
      let line = edge;
      if (edge.classList.contains('plan')) {
        mask = document.createElementNS(SVG_NS, 'mask');
        mask.id = `pipe-mask-${n}-${name}`;
        // userSpaceOnUse: a straight line has an empty bounding box.
        set(mask, { maskUnits: 'userSpaceOnUse', x: '-40', y: '-40', width: '1000', height: '900' });
        line = document.createElementNS(SVG_NS, 'path');
        set(line, { d: edge.getAttribute('d')!, fill: 'none', stroke: '#fff', 'stroke-width': '14' });
        mask.append(line);
        svg.querySelector('defs')!.append(mask);
        edge.setAttribute('mask', `url(#${mask.id})`);
      }
      line.setAttribute('pathLength', '1');
      line.style.strokeDasharray = '1 1';
      line.style.strokeDashoffset = '1';

      const restore = () => {
        edge.style.removeProperty('stroke-dasharray');
        edge.style.removeProperty('stroke-dashoffset');
        edge.removeAttribute('pathLength');
        edge.removeAttribute('mask');
        mask?.remove();
        if (marker) edge.setAttribute('marker-end', marker);
      };
      restores.push(restore);
      parts.set(name, {
        run: (delay) =>
          play(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay, duration: EDGE_MS }, restore),
      });
    });

    const agent = svg.querySelector<SVGGElement>('g[data-node="agent"]')!;
    parts.set('pulse', {
      run: (delay) =>
        play(
          agent,
          [{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }],
          { delay, duration: PULSE_MS, fill: 'none' },
        ),
    });

    return parts;
  });

  function play(
    el: Element,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
    done?: () => void,
  ): void {
    const animation = el.animate(frames, { easing: 'ease-out', fill: 'both', ...options });
    animations.push(animation);
    animation.onfinish = () => {
      done?.();
      animation.cancel();
    };
  }

  const start = () => {
    let end = 0;
    for (const parts of tracks) {
      let at = 0;
      for (const phase of STORY) {
        for (const step of phase) {
          for (const name of step) parts.get(name)?.run(at);
          const first = step[0];
          at += first === 'pulse' ? PULSE_MS : first.startsWith('node:') ? NODE_MS : EDGE_MS;
        }
        at += PHASE_GAP_MS;
      }
      end = at;
    }
    dotTimer = window.setTimeout(startDots, end);
  };

  function startDots(): void {
    for (const svg of svgs) {
      const dot = document.createElementNS(SVG_NS, 'circle');
      set(dot, { r: '5', class: 'pipe-dot', 'aria-hidden': 'true' });
      const motion = document.createElementNS(SVG_NS, 'animateMotion');
      set(motion, {
        dur: `${LAP_SECONDS}s`,
        repeatCount: 'indefinite',
        begin: 'indefinite',
        path: svg.classList.contains('wide') ? LOOPS.wide : LOOPS.narrow,
      });
      dot.append(motion);
      // Under the boxes, so it passes into each one and out again.
      svg.insertBefore(dot, svg.querySelector('g[data-node]'));
      motion.beginElement();
      dots.push(dot);
    }
    dotObserver = new IntersectionObserver(([entry]) => {
      svgs.forEach((svg) => (entry.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()));
    });
    dotObserver.observe(wrap!);
  }

  // A very short window may never show 40% of a tall drawing.
  const wanted = Math.min(0.4, (0.8 * window.innerHeight) / wrap.offsetHeight);
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio < wanted - 0.01) return;
      observer.disconnect();
      start();
    },
    { threshold: wanted },
  );
  observer.observe(wrap);

  // Back to the plain drawing for printing, or if motion gets switched off.
  const finish = () => {
    observer.disconnect();
    dotObserver?.disconnect();
    window.clearTimeout(dotTimer);
    animations.forEach((a) => a.cancel());
    restores.forEach((restore) => restore());
    dots.forEach((dot) => dot.remove());
  };
  window.addEventListener('beforeprint', finish);
  reduced.addEventListener('change', () => reduced.matches && finish());
}

function set(el: Element, attributes: Record<string, string>): void {
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
}
