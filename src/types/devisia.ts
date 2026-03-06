export type ChatRole = "bot" | "user";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  timestamp: string;
}

export interface QualificationData {
  projectType: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  phone: string;
  details: string;
  followUps: string[];
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface LeadQuote {
  id: string;
  generatedAt: string;
  summary: string;
  lines: QuoteLine[];
  total: number;
  fileName: string;
}

export type LeadStatus =
  | "Nouveau"
  | "Contacté"
  | "Proposition envoyée"
  | "Gagné"
  | "Perdu";

export interface LeadRecord {
  id: string;
  createdAt: string;
  status: LeadStatus;
  qualification: QualificationData;
  conversation: ChatMessage[];
  quote: LeadQuote;
}

export interface ChatApiPayload {
  messages: ChatMessage[];
  qualification: Partial<QualificationData>;
  previousQuestions: string[];
}

export interface ChatApiResponse {
  question: string;
}
