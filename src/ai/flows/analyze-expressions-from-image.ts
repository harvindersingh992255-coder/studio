'use server';
/**
 * @fileOverview Analyzes facial expressions from an image.
 *
 * - analyzeExpressionsFromImage - A function that handles the expression analysis.
 * - ExpressionAnalysisInput - The input type for the analyzeExpressionsFromImage function.
 * - ExpressionAnalysisOutput - The return type for the analyzeExpressionsFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExpressionAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExpressionAnalysisInput = z.infer<
  typeof ExpressionAnalysisInputSchema
>;

const ExpressionAnalysisOutputSchema = z.object({
  expression: z
    .string()
    .describe(
      'The dominant facial expression detected (e.g., Happy, Sad, Neutral, Surprised, Angry, Disgusted, Fearful).'
    ),
  confidence: z
    .number()
    .describe('The confidence score (0-1) for the detected expression.'),
  sentiment: z
    .enum(['Positive', 'Negative', 'Neutral'])
    .describe('The overall sentiment conveyed by the expression.'),
});
export type ExpressionAnalysisOutput = z.infer<
  typeof ExpressionAnalysisOutputSchema
>;

export async function analyzeExpressionsFromImage(
  input: ExpressionAnalysisInput
): Promise<ExpressionAnalysisOutput> {
  const expressionAnalysisPrompt = ai.definePrompt({
    name: 'expressionAnalysisPrompt',
    input: {schema: ExpressionAnalysisInputSchema},
    output: {schema: ExpressionAnalysisOutputSchema},
    prompt: `You are an expert in analyzing human facial expressions. Analyze the provided image and identify the dominant facial expression.

Determine the overall sentiment (Positive, Negative, or Neutral) based on the expression.

Photo: {{media url=photoDataUri}}`,
  });

  const analyzeExpressionsFlow = ai.defineFlow(
    {
      name: 'analyzeExpressionsFlow',
      inputSchema: ExpressionAnalysisInputSchema,
      outputSchema: ExpressionAnalysisOutputSchema,
    },
    async (flowInput) => {
      const {output} = await expressionAnalysisPrompt(flowInput);
      return output!;
    }
  );

  return analyzeExpressionsFlow(input);
}
