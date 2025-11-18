'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/provide-instant-feedback-on-responses.ts';
import '@/ai/flows/generate-realistic-interview-questions.ts';
import '@/ai/flows/analyze-expressions-from-image.ts';
import '@/ai/flows/generate-confidence-booster.ts';
import '@/ai/flows/analyze-voice-emotion.ts';
import '@/ai/flows/get-answer-structure.ts';
