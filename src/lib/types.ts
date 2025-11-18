import type { FeedbackOutput as AIFeedback } from "@/ai/flows/provide-instant-feedback-on-responses";
import type { ExpressionAnalysisOutput as AIExpressionAnalysis } from "@/ai/flows/analyze-expressions-from-image";
import type { VoiceAnalysisOutput as AIVoiceAnalysis } from "@/ai/flows/analyze-voice-emotion";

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
export type ExpressionAnalysisOutput = AIExpressionAnalysis;
export type VoiceAnalysisOutput = AIVoiceAnalysis;

export type InterviewQuestion = {
  question: string;
  response?: string;
  audioUrl?: string;
  frameDataUrl?: string;
  feedback?: FeedbackOutput;
  expressionAnalysis?: ExpressionAnalysisOutput;
  voiceAnalysis?: VoiceAnalysisOutput;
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
