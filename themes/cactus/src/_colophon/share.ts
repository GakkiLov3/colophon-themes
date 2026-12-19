/**
 * Colophon shared share/QR/copy-link floor (0.6.1).
 * Works completely client-side: canonical URL copy + locally generated QR code
 * (MIT qrcode-generator, vendored in qrcode.js) + optional native Web Share.
 */

export interface ShareLabels {
  share: string;
  copyLink: string;
  copied: string;
  copyFailed: string;
  qrLabel: string;
  linkLabel: string;
  nativeShare: string;
  qrFailed: string;
}

export function shareLabels(lang: string | null | undefined): ShareLabels {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) {
    return {
      share: "分享",
      copyLink: "複製連結",
      copied: "已複製連結",
      copyFailed: "複製失敗，請手動選取連結。",
      qrLabel: "目前頁面的 QR Code",
      linkLabel: "目前頁面網址",
      nativeShare: "系統分享",
      qrFailed: "QR Code 產生失敗，仍可複製連結。",
    };
  }
  if (key.startsWith("zh")) {
    return {
      share: "分享",
      copyLink: "复制链接",
      copied: "已复制链接",
      copyFailed: "复制失败，请手动选择链接。",
      qrLabel: "当前页面的二维码",
      linkLabel: "当前页面链接",
      nativeShare: "系统分享",
      qrFailed: "二维码生成失败，仍可复制链接。",
    };
  }
  if (key.startsWith("ko")) {
    return {
      share: "공유",
      copyLink: "링크 복사",
      copied: "링크를 복사했습니다",
      copyFailed: "복사하지 못했습니다. 링크를 직접 선택해 주세요.",
      qrLabel: "현재 페이지 QR 코드",
      linkLabel: "현재 페이지 주소",
      nativeShare: "시스템 공유",
      qrFailed: "QR 코드를 만들지 못했습니다. 링크는 복사할 수 있습니다.",
    };
  }
  if (key.startsWith("ja")) {
    return {
      share: "共有",
      copyLink: "リンクをコピー",
      copied: "リンクをコピーしました",
      copyFailed: "コピーできませんでした。リンクを選択してください。",
      qrLabel: "このページの QR コード",
      linkLabel: "このページの URL",
      nativeShare: "システム共有",
      qrFailed: "QR コードを生成できませんでした。リンクはコピーできます。",
    };
  }
  return {
    share: "Share",
    copyLink: "Copy link",
    copied: "Link copied",
    copyFailed: "Copy failed — select the link manually.",
    qrLabel: "QR code for this page",
    linkLabel: "Page URL",
    nativeShare: "System share",
    qrFailed: "Could not generate the QR code. You can still copy the link.",
  };
}

export function safeShareJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
