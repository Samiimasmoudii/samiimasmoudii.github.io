/** Small tooltip for the chart marks that carry `data-tip`. */
export function initTips(): void {
  const tip = document.getElementById('tip');
  if (!tip) return;

  const hide = () => tip.classList.remove('is-on');
  const show = (e: Event) => {
    const mark = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tip]');
    if (!mark) return hide();
    tip.textContent = mark.dataset.tip ?? '';
    tip.classList.add('is-on');
    const r = mark.getBoundingClientRect();
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
    tip.style.top = `${r.top - tip.offsetHeight - 8}px`;
  };

  document.addEventListener('pointerover', show);
  document.addEventListener('focusin', show);
  window.addEventListener('scroll', hide, { passive: true });
}
