type QrCode = {
  addData(data: string, mode?: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
  createSvgTag(options?: { cellSize?: number; margin?: number; scalable?: boolean }): string;
};
declare const qrcode: (typeNumber: number, errorCorrectionLevel: "L" | "M" | "Q" | "H") => QrCode;
export default qrcode;
