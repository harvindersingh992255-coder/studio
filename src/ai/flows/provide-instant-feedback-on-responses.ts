'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing instant AI-driven feedback on interview responses.
 *
 * The flow takes an interview question, the user's response, and the job description as input and returns
 * an analysis of the response, including a score and specific areas for improvement.
 *
 * @exports provideInstantFeedback - The main function to trigger the feedback flow.
 * @exports FeedbackInput - The input type for the provideInstantFeedback function.
 * @exports FeedbackOutput - The output type for the provideInstantFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FeedbackInputSchema = z.object({
  question: z.string().describe('The interview question asked.'),
  response: z.string().describe("The user's response to the question."),
  jobDescription: z.string().describe('The description of the job being interviewed for.'),
  expressionAnalysis: z.object({
      expression: z.string(),
      sentiment: z.string(),
      confidence: z.number(),
  }).describe('An analysis of the user\'s facial expression during the response.'),
  voiceAnalysis: z.object({
      emotion: z.string(),
      sentiment: z.string(),
      confidence: z.number(),
  }).describe('An analysis of the user\'s vocal emotion during the response.')
});

export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;

const FeedbackOutputSchema = z.object({
  overallScore: z.number().describe('A numerical score (0-100) representing the overall quality of the response.'),
  communicationScore: z.number().describe('A score (0-100) for clarity, structure, and conciseness.'),
  confidenceScore: z.number().describe('A score (0-100) based on the language and tone of the response. A confident vocal tone should score higher.'),
  fluencyScore: z.number().describe('A score (0-100) for the smoothness and flow of speech, noting filler words or long pauses.'),
  bodyLanguageScore: z.number().describe('A score (0-100) based on the provided facial expression analysis. A positive expression should score higher.'),
  vocalToneScore: z.number().describe('A score (0-100) based on the provided vocal emotion analysis. A positive or confident tone should score higher.'),
  keywordAccuracyScore: z.number().describe('A score (0-100) based on how well the response uses relevant keywords from the job description.'),
  strengths: z.array(z.string()).describe('Specific strengths of the response.'),
  weaknesses: z.array(z.string()).describe('Specific areas for improvement in the response.'),
  recommendations: z.array(z.string()).describe('A concise, improved version of the user\'s response, written as if the candidate were speaking.'),
});

export type FeedbackOutput = z.infer<typeof FeedbackOutputSchema>;

export async function provideInstantFeedback(input: FeedbackInput): Promise<FeedbackOutput> {
  const feedbackPrompt = ai.definePrompt({
    name: 'feedbackPrompt',
    input: {schema: FeedbackInputSchema},
    output: {schema: FeedbackOutputSchema},
    prompt: `You are an AI-powered interview coach providing feedback on a candidate's response to an interview question.

  Evaluate the response based on the job description, expression analysis, and voice analysis provided.

  You must provide scores from 0-100 for each of the following six categories:
  - Communication: Clarity, structure (like STAR method), and conciseness.
  - Confidence: Assessed from the language used. Is it assertive or hesitant?
  - Fluency: Smoothness of speech. Penalize for implied filler words or rambling.
  - Body Language: Use the provided facial expression analysis. A 'Positive' sentiment should have a high score (80-100), 'Neutral' a medium score (60-80), and 'Negative' a lower score (below 60). The expression was '{{expressionAnalysis.expression}}' with a '{{expressionAnalysis.sentiment}}' sentiment.
  - Vocal Tone: Use the provided vocal emotion analysis. A 'Positive' or 'Confident' sentiment should score high (80-100), 'Neutral' a medium score (60-80), and 'Negative' or 'Nervous' a lower score (below 60). The detected emotion was '{{voiceAnalysis.emotion}}'.
  - Keyword Accuracy: Did the response incorporate skills and terms from the job description?

  Calculate an 'overallScore' which is the average of the six category scores.

  Also provide:
  - strengths: 2-3 bullet points on what the user did well.
  - weaknesses: 2-3 bullet points on areas for improvement.
  - recommendations: A single, re-written, and improved example answer. This should be a direct suggestion for what the user could have said.

  Job Description: {{{jobDescription}}}
  Question: {{{question}}}
  Response: {{{response}}}
  `,
  });

  const provideInstantFeedbackFlow = ai.defineFlow(
    {
      name: 'provideInstantFeedbackFlow',
      inputSchema: FeedbackInputSchema,
      outputSchema: FeedbackOutputSchema,
    },
    async (flowInput) => {
      const {output} = await feedbackPrompt(flowInput);
      return output!;
    }
  );
  
  return provideInstantFeedbackFlow(input);
}
