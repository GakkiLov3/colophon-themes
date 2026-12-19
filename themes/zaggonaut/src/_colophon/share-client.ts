/**
 * Shared share client: toggle panel, copy canonical URL, local QR generation
 * and optional native share. No external QR or short-link service is used.
 */

interface SharePayload {
  url: string;
  labels: {
    share: string;
    copyLink: string;
    copied: string;
    copyFailed: string;
    qrLabel: string;
    linkLabel: string;
    nativeShare: string;
    qrFailed: string;
  };
}

function safeHttpUrl(url: string): string {
  try {
    const parsed = new URL(url, window.location.href);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to execCommand
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function initShare(root: HTMLElement): void {
  const script = root.querySelector<HTMLScriptElement>("script[data-share-config]");
  const toggle = root.querySelector<HTMLButtonElement>("[data-share-toggle]");
  const panel = root.querySelector<HTMLElement>("[data-share-panel]");
  const input = root.querySelector<HTMLInputElement>("[data-share-url-input]");
  const copyButton = root.querySelector<HTMLButtonElement>("[data-share-copy]");
  const nativeButton = root.querySelector<HTMLButtonElement>("[data-share-native]");
  const qrBox = root.querySelector<HTMLElement>("[data-share-qr]");
  const status = root.querySelector<HTMLElement>("[data-share-status]");
  if (!script || !toggle || !panel || !input || !copyButton || !qrBox || !status) return;

  let payload: SharePayload;
  try {
    payload = JSON.parse(script.textContent || "{}") as SharePayload;
  } catch {
    return;
  }
  const url = safeHttpUrl(payload.url || input.value);
  if (url) input.value = url;
  const labels = payload.labels;
  let qrGenerated = false;

  if (nativeButton && typeof navigator.share === "function") {
    nativeButton.hidden = false;
    nativeButton.addEventListener("click", () => {
      if (!url) return;
      navigator.share({ title: document.title, url }).catch(() => {});
    });
  }

  const setStatus = (message: string): void => {
    status.textContent = message;
  };

  const ensureQr = async (): Promise<void> => {
    if (qrGenerated || !url) return;
    qrGenerated = true;
    try {
      // Vendored MIT qrcode-generator (client chunk loaded only when panel opens).
      const mod = await import("./qrcode.js");
      const qrcode = mod.default;
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
      const svg = qrBox.querySelector("svg");
      if (svg) {
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", labels.qrLabel);
        svg.removeAttribute("width");
        svg.removeAttribute("height");
      }
    } catch {
      qrGenerated = false;
      qrBox.textContent = labels.qrFailed;
    }
  };

  const openPanel = (): void => {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    void ensureQr();
    requestAnimationFrame(() => copyButton.focus());
  };
  const closePanel = (restoreFocus = false): void => {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  copyButton.addEventListener("click", async () => {
    const target = url || input.value;
    if (!target) {
      setStatus(labels.copyFailed);
      return;
    }
    const ok = await copyText(target);
    setStatus(ok ? labels.copied : labels.copyFailed);
    if (ok) input.select();
  });

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePanel(true);
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!panel.hidden && event.target instanceof Node && !root.contains(event.target)) closePanel();
  });
}

export function initAllShare(): void {
  document.querySelectorAll<HTMLElement>("[data-colophon-share]").forEach((root) => initShare(root));
}
