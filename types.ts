
export interface Sentence {
  en: string;
  zh: string;
}

export interface Paragraph {
  id: string;
  sentences: Sentence[];
  keyPoint: string;
}

export interface WebContent {
  title: string;
  paragraphs: Paragraph[];
  sources: { title: string; uri: string }[];
}
