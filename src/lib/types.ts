import type { FeedbackOutput as AIFeedback } from "@/ai/flows/provide-instant-feedback-on-responses";

export type User = {
  name: string;
  email: string;
  avatarUrl?: string;
  education?: string;
  targetRole?: string;
  industry?: string;
  experienceLevel?: number;
  careerGoals?: string;
};

export type FeedbackOutput = AIFeedback;

export type InterviewQuestion = {
  question: string;
  response?: string;
  audioUrl?: string;
  feedback?: FeedbackOutput;
};

export type InterviewSession = {
  id: string;
  jobRole: string;
  industry: string;
  experienceLevel: string;
  date: number;
  overallScore?: number;
  questions: InterviewQuestion[];
};

export type Tip = {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string;
  published: string;
};
