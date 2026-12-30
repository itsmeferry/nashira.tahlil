// Shared types for Wirid/Ratib full-text data modules (audit tahap 6).
// Each category module records its sources in its header comment.
export interface WiridSectionItem {
  id: string;
  sequence: number;
  title: string;
  repeatCount: number;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

export interface WiridNuCategory {
  id: string;
  label: string;
  targetCount: number;
  description: string;
}

export interface WiridNuEntry {
  id: string;
  categoryId: string;
  categoryLabel: string;
  title: string;
  composerOrSource: string;
  recommendedTime: string;
  summary: string;
  repeatLabel: string;
  sections: WiridSectionItem[];
}

export function sec(
  id: string,
  sequence: number,
  title: string,
  arabic: string,
  latin: string,
  translation: string,
  repeatCount = 1,
  notes?: string
): WiridSectionItem {
  return { id, sequence, title, repeatCount, arabic, latin, translation, ...(notes ? { notes } : {}) };
}
