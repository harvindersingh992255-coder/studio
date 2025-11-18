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
  response: z.string().describe('The user\'s response to the question.'),
  jobDescription: z.string().describe('The description of the job being interviewed for.'),
});

export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;

const FeedbackOutputSchema = z.object({
  score: z.number().describe('A numerical score (0-100) representing the quality of the response.'),
  strengths: z.array(z.string()).describe('Specific strengths of the response.'),
  weaknesses: z.array(z.string()).describe('Specific areas for improvement in the response.'),
  recommendations: z.array(z.string()).describe('Specific recommendations for improving future responses.'),
});

export type FeedbackOutput = z.infer<typeof FeedbackOutputSchema>;

export async function provideInstantFeedback(input: FeedbackInput): Promise<FeedbackOutput> {
  return provideInstantFeedbackFlow(input);
}

const feedbackPrompt = ai.definePrompt({
  name: 'feedbackPrompt',
  input: {schema: FeedbackInputSchema},
  output: {schema: FeedbackOutputSchema},
  prompt: `You are an AI-powered interview coach providing feedback on a candidate\'s response to an interview question.

  Evaluate the response based on the job description provided.

  Provide a score between 0 and 100.
  Identify specific strengths and weaknesses in the response.
  Offer concrete recommendations for improvement.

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
  async input => {
    const {output} = await feedbackPrompt(input);
    return output!;
  }
);
