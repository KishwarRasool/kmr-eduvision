declare module 'pdf-parse' {
  interface PdfData {
    text: string;
    numpages: number;
    metadata?: Record<string, unknown>;
  }

  export default function pdfParse(
    buffer: Buffer,
    options?: Record<string, unknown>
  ): Promise<PdfData>;
}
