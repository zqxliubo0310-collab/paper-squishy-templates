import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { ProcessedArtwork } from "./image";

export const MM_TO_PT = 72 / 25.4;
export const CALIBRATION_BAR_MM = 50;
export const CALIBRATION_BAR_PT = CALIBRATION_BAR_MM * MM_TO_PT;

export type PaperSize = "a4" | "letter";

const PAPERS: Record<PaperSize, { width: number; height: number; label: string }> = {
  a4: { width: 210 * MM_TO_PT, height: 297 * MM_TO_PT, label: "A4" },
  letter: { width: 8.5 * 72, height: 11 * 72, label: "US Letter" },
};

function mm(value: number): number {
  return value * MM_TO_PT;
}

async function drawSheet(
  pdf: PDFDocument,
  paper: PaperSize,
  title: string,
  leftPng: Buffer,
  rightPng: Buffer,
  footerNote: string,
): Promise<void> {
  const size = PAPERS[paper];
  const page = pdf.addPage([size.width, size.height]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(42 / 255, 36 / 255, 28 / 255);
  const left = mm(14);
  const right = size.width - mm(14);
  const top = size.height - mm(12);

  page.drawText(title, { x: left, y: top - 14, size: 16, font: fontBold, color: ink });
  const note = "Print at 100% / Actual size. Turn off Fit to page. Cut along the solid outer line.";
  const noteWidth = font.widthOfTextAtSize(note, 8);
  page.drawText(note, {
    x: Math.max(left + 180, right - noteWidth),
    y: top - 12,
    size: 8,
    font,
    color: ink,
  });
  page.drawLine({
    start: { x: left, y: top - 22 },
    end: { x: right, y: top - 22 },
    thickness: 0.4 * MM_TO_PT,
    color: ink,
  });

  const leftImage = await pdf.embedPng(leftPng);
  const rightImage = await pdf.embedPng(rightPng);
  const gap = mm(8);
  const availableWidth = (right - left - gap) / 2;
  const availableHeight = mm(195);
  const scale = Math.min(
    availableWidth / leftImage.width,
    availableHeight / leftImage.height,
    availableWidth / rightImage.width,
    availableHeight / rightImage.height,
  );
  const drawW = leftImage.width * scale;
  const drawH = leftImage.height * scale;
  const areaTop = top - mm(32);
  const areaBottom = mm(28);
  const y = areaBottom + Math.max(0, (areaTop - areaBottom - drawH) / 2);
  const leftX = left + (availableWidth - drawW) / 2;
  const rightX = left + availableWidth + gap + (availableWidth - drawW) / 2;
  page.drawImage(leftImage, { x: leftX, y, width: drawW, height: drawH });
  page.drawImage(rightImage, { x: rightX, y, width: drawW, height: drawH });
  page.drawText("FRONT", {
    x: leftX + drawW / 2 - fontBold.widthOfTextAtSize("FRONT", 9) / 2,
    y: y - 16,
    size: 9,
    font: fontBold,
    color: ink,
  });
  page.drawText("BACK", {
    x: rightX + drawW / 2 - fontBold.widthOfTextAtSize("BACK", 9) / 2,
    y: y - 16,
    size: 9,
    font: fontBold,
    color: ink,
  });

  const footerY = mm(11);
  page.drawLine({
    start: { x: left, y: footerY + mm(10) },
    end: { x: right, y: footerY + mm(10) },
    thickness: 0.4 * MM_TO_PT,
    color: ink,
  });

  const barX = left;
  const barY = footerY + mm(4);
  const segment = CALIBRATION_BAR_PT / 5;
  for (let i = 0; i < 5; i += 1) {
    page.drawRectangle({
      x: barX + i * segment,
      y: barY,
      width: segment,
      height: mm(3.2),
      color: i % 2 === 0 ? ink : rgb(1, 1, 1),
      borderColor: ink,
      borderWidth: 0.6,
    });
  }
  page.drawText("50 mm  ·  5 cm", {
    x: barX,
    y: footerY,
    size: 8,
    font: fontBold,
    color: ink,
  });
  const fine = footerNote;
  const fineWidth = font.widthOfTextAtSize(fine, 7);
  page.drawText(fine, {
    x: Math.max(left + mm(60), right - fineWidth),
    y: footerY + 2,
    size: 7,
    font,
    color: ink,
  });
}

export async function buildTemplatePdfs(artwork: ProcessedArtwork): Promise<{ a4: Buffer; letter: Buffer }> {
  const footer =
    "Custom AI template · Paper Squishy Templates · Personal, family and classroom use. Please do not resell the files.";
  const make = async (paper: PaperSize) => {
    const pdf = await PDFDocument.create();
    pdf.setTitle("Custom Paper Squishy");
    pdf.setProducer("Paper Squishy Templates");
    await drawSheet(pdf, paper, "Custom Paper Squishy — Color", artwork.frontColor, artwork.backColor, footer);
    await drawSheet(pdf, paper, "Custom Paper Squishy — Coloring", artwork.frontOutline, artwork.backOutline, footer);
    return Buffer.from(await pdf.save());
  };
  const [a4, letter] = await Promise.all([make("a4"), make("letter")]);
  return { a4, letter };
}

export function paperPageSize(paper: PaperSize): { width: number; height: number } {
  return { width: PAPERS[paper].width, height: PAPERS[paper].height };
}
