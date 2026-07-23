export interface Template {
  id: string;
  name: string;
  emoji: string;
  description: string;
  questionIds: string[];
}

export interface Question {
  id: string;
  text: string;
  type: "text" | "textarea" | "select" | "scale";
  options?: string[];
  placeholder?: string;
}

export interface QuestionnaireAnswer {
  questionId: string;
  answer: string;
}

export interface JournalSection {
  heading: string;
  content: string;
  prompts: string[];
}

export interface JournalContent {
  title: string;
  subtitle: string;
  templateName: string;
  sections: JournalSection[];
}

export interface GenerateRequest {
  templateId: string;
  answers: QuestionnaireAnswer[];
}

export interface GenerateResponse {
  success: boolean;
  journal: JournalContent;
  journalId: string;
}

export interface CreateCheckoutRequest {
  plan: "one-time" | "subscription";
  templateId?: string;
  journalId?: string;
}

export interface CreateCheckoutResponse {
  success: boolean;
  url: string;
  error?: string;
}
