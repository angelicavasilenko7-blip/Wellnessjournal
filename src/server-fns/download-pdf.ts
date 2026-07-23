import { createServerFn } from "@tanstack/react-start";
import PDFDocument from "pdfkit";
import { getJournal } from "~/data/journal-store";

interface DownloadPdfRequest {
  journalId: string;
}

interface DownloadPdfResponse {
  success: boolean;
  pdfBase64?: string;
  filename?: string;
  error?: string;
}

export const downloadPdf = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as DownloadPdfRequest)
  .handler(async ({ data }): Promise<DownloadPdfResponse> => {
    const { journalId } = data;

    if (!journalId) {
      return { success: false, error: "Missing journalId" };
    }

    const journal = getJournal(journalId);
    if (!journal) {
      return { success: false, error: "Journal not found or expired" };
    }

    const chunks: Buffer[] = [];
    const doc = new PDFDocument({
      size: "LETTER",
      margins: { top: 72, bottom: 72, left: 72, right: 72 },
      bufferPages: true,
    });

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));

    const pdfBuffer = await new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      const INDIGO = "#4f46e5";
      const DARK_GRAY = "#374151";
      const MED_GRAY = "#6b7280";
      const LIGHT_GRAY = "#e5e7eb";
      const pageWidth = 612;
      const pageHeight = 792;
      const margin = 72;
      const contentWidth = pageWidth - margin * 2;
      let pageNumber = 0;

      const addPageNumber = () => {
        pageNumber++;
        if (pageNumber > 1) {
          doc
            .fontSize(9)
            .fillColor(MED_GRAY)
            .text(`${pageNumber}`, margin, pageHeight - 50, {
              width: contentWidth,
              align: "center",
            });
        }
      };

      const addFooterLine = () => {
        if (pageNumber > 1) {
          doc
            .strokeColor(LIGHT_GRAY)
            .lineWidth(0.5)
            .moveTo(margin, pageHeight - 54)
            .lineTo(pageWidth - margin, pageHeight - 54)
            .stroke();
        }
      };

      // ── COVER PAGE ──────────────────────────────────────────
      doc.rect(0, 0, pageWidth, 6).fillColor(INDIGO).fill();

      doc
        .fontSize(11)
        .fillColor(INDIGO)
        .text("WELLNESS JOURNAL", margin, 180, {
          width: contentWidth,
          align: "center",
          characterSpacing: 3,
        });

      doc
        .fontSize(32)
        .fillColor("#111827")
        .text(journal.title, margin, doc.y + 30, {
          width: contentWidth,
          align: "center",
          lineGap: 6,
        });

      doc
        .fontSize(14)
        .fillColor(MED_GRAY)
        .text(journal.subtitle, margin, doc.y + 20, {
          width: contentWidth,
          align: "center",
        });

      const lineY = doc.y + 40;
      doc
        .strokeColor(INDIGO)
        .lineWidth(1)
        .moveTo(pageWidth / 2 - 40, lineY)
        .lineTo(pageWidth / 2 + 40, lineY)
        .stroke();

      doc
        .fontSize(11)
        .fillColor(MED_GRAY)
        .text(
          new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          margin,
          lineY + 24,
          { width: contentWidth, align: "center" },
        );

      doc
        .fontSize(10)
        .fillColor(MED_GRAY)
        .text(`Template: ${journal.templateName}`, margin, doc.y + 16, {
          width: contentWidth,
          align: "center",
        });

      addPageNumber();

      // ── SECTIONS ────────────────────────────────────────────
      for (const section of journal.sections) {
        doc.addPage();
        addPageNumber();
        addFooterLine();

        doc
          .fontSize(20)
          .fillColor(INDIGO)
          .text(section.heading, margin, margin + 20, {
            width: contentWidth,
          });

        doc
          .strokeColor(INDIGO)
          .lineWidth(0.5)
          .moveTo(margin, doc.y + 8)
          .lineTo(pageWidth - margin, doc.y + 8)
          .stroke();

        doc
          .fontSize(11)
          .fillColor(DARK_GRAY)
          .text(section.content, margin, doc.y + 20, {
            width: contentWidth,
            lineGap: 4,
          });

        if (section.prompts.length > 0) {
          doc
            .fontSize(13)
            .fillColor(INDIGO)
            .text("Reflection Prompts", margin, doc.y + 24, {
              width: contentWidth,
            });

          doc.moveDown(0.5);

          section.prompts.forEach((prompt, idx) => {
            const promptY = doc.y + 6;

            doc
              .circle(margin + 8, promptY + 7, 10)
              .fillColor(INDIGO)
              .fill();

            doc
              .fontSize(9)
              .fillColor("#ffffff")
              .text(
                `${idx + 1}`,
                margin + 8 - doc.widthOfString(`${idx + 1}`) / 2,
                promptY + 3,
                { width: 16, align: "center" },
              );

            doc
              .fontSize(10)
              .fillColor(DARK_GRAY)
              .text(prompt, margin + 28, promptY, {
                width: contentWidth - 28,
                lineGap: 3,
              });

            doc.moveDown(0.3);
          });
        }

        addFooterLine();
      }

      doc.end();
    });

    const filename = `${journal.title.replace(/\s+/g, "-").toLowerCase()}.pdf`;
    const pdfBase64 = pdfBuffer.toString("base64");

    return { success: true, pdfBase64, filename };
  });
