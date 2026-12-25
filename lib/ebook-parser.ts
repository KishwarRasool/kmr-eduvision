/**
 * Ebook parsing utilities for extracting text from PDF and EPUB files
 */

import pdfParse from 'pdf-parse';
import AdmZip from 'adm-zip';

interface ExtractedContent {
  text: string;
  pages: number;
  metadata?: Record<string, any>;
}

// Extract text from PDF
export const extractPDFText = async (filePath: string): Promise<ExtractedContent> => {
  try {
    const pdfBuffer = await import('fs').then((fs) =>
      fs.promises.readFile(filePath)
    );

    const pdfData = await pdfParse(pdfBuffer);

    return {
      text: pdfData.text,
      pages: pdfData.numpages,
      metadata: pdfData.metadata,
    };
  } catch (error) {
    console.error('Error extracting PDF text:', error);
    throw new Error('Failed to extract text from PDF');
  }
};

// Extract text from EPUB (basic implementation)
export const extractEPUBText = async (filePath: string): Promise<ExtractedContent> => {
  try {
    const zip = new AdmZip(filePath);
    const entries = zip
      .getEntries()
      .filter((entry) =>
        !entry.isDirectory &&
        /\.(xhtml|html|htm)$/i.test(entry.entryName)
      )
      .sort((a, b) => a.entryName.localeCompare(b.entryName));

    const sections = entries.map((entry) => {
      const html = entry.getData().toString('utf8');
      return html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<br\s*\/?>|<\/(?:p|div|h[1-6]|li|section|article)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\r/g, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    });

    const text = sections.filter(Boolean).join('\n\n').substring(0, 50000);
    if (!text) {
      throw new Error('No readable text found in EPUB');
    }

    return {
      text,
      pages: Math.max(1, Math.ceil(text.length / 3000)),
      metadata: { format: 'EPUB', sections: sections.length },
    };
  } catch (error) {
    console.error('Error extracting EPUB text:', error);
    throw new Error('Failed to extract text from EPUB');
  }
};

// Extract chapters from text
export const extractChapters = (text: string): Array<{ title: string; content: string }> => {
  // Simple chapter extraction based on common patterns
  const chapterPattern = /Chapter\s+(\d+)[:\s](.+?)(?=Chapter|$)/gi;
  const chapters: Array<{ title: string; content: string }> = [];

  let match;
  while ((match = chapterPattern.exec(text)) !== null) {
    chapters.push({
      title: `Chapter ${match[1]}: ${match[2]}`,
      content: match[0],
    });
  }

  return chapters;
};

// Re-export from dedicated question generator
export { generateQuestionsFromText } from './question-generator';
