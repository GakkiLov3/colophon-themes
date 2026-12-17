/**
 * 小笺热力图在窄屏上默认停在最近日期，而不是最早月份。
 * 仅在加载 / 字体布局稳定时对齐一次；用户可正常横向滚动回看更早的小笺。
 */
export function alignNotesHeatmap(): void {
  if (typeof document === "undefined") return;
  const scrollers = Array.from(document.querySelectorAll<HTMLElement>(".notes-heatmap-scroll"));
  if (scrollers.length === 0) return;
  const align = (): void => {
    for (const el of scrollers) {
      const max = el.scrollWidth - el.clientWidth;
      if (max > 1) el.scrollLeft = max;
    }
  };
  align();
  if (typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(align);
  } else {
    window.setTimeout(align, 0);
  }
  if (document.readyState === "complete") return;
  window.addEventListener("load", align, { once: true });
}
