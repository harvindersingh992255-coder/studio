'use server';
/**
 * @fileOverview Generates a short, confidence-boosting message for a user before an interview.
 *
 * - generateConfidenceBooster - A function that generates the message.
 * - GenerateConfidenceBoosterInput - The input type for the function.
 * - GenerateConfidenceBoosterOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateConfidenceBoosterInputSchema = z.object({
  name: z.string().describe("The user's first name."),
  jobRole: z.string().describe('The job role the user is practicing for.'),
});
export type GenerateConfidenceBoosterInput = z.infer<
  typeof GenerateConfidenceBoosterInputSchema
>;

export const GenerateConfidenceBoosterOutputSchema = z.object({
  message: z.string().describe('A short, encouraging, and personalized message for the user.'),
});
export type GenerateConfidenceBoosterOutput = z.infer<
  typeof GenerateConfidenceBoosterOutputSchema
>;

export async function generateConfidenceBooster(
  input: GenerateConfidenceBoosterInput
): Promise<GenerateConfidenceBoosterOutput> {
  return generateConfidenceBoosterFlow(input);
}

const confidenceBoosterPrompt = ai.definePrompt({
  name: 'confidenceBoosterPrompt',
  input: {schema: GenerateConfidenceBoosterInputSchema},
  output: {schema: GenerateConfidenceBoosterOutputSchema},
  prompt: `You are an encouraging and friendly AI career coach.

Generate a short, personalized, and confidence-boosting message (2-3 sentences) for a user named {{name}} who is about to practice for a {{jobRole}} interview.

Be positive, uplifting, and focus on their potential.`,
});

const generateConfidenceBoosterFlow = ai.defineFlow(
  {
    name: 'generateConfidenceBoosterFlow',
    inputSchema: GenerateConfidenceBoosterInputSchema,
    outputSchema: GenerateConfidenceBoosterOutputSchema,
  },
  async input => {
    const {output} = await confidenceBoosterPrompt(input);
    return output!;
  }
);
