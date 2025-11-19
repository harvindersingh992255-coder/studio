'use server';
/**
 * @fileOverview Analyzes vocal emotion from an audio clip.
 *
 * - analyzeVoiceEmotion - A function that handles the emotion analysis.
 * - VoiceAnalysisInput - The input type for the analyzeVoiceEmotion function.
 * - VoiceAnalysisOutput - The return type for the analyzeVoiceEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceAnalysisInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "A recording of a person speaking, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VoiceAnalysisInput = z.infer<
  typeof VoiceAnalysisInputSchema
>;

const VoiceAnalysisOutputSchema = z.object({
  emotion: z
    .string()
    .describe(
      'The dominant vocal emotion detected (e.g., Confident, Enthusiastic, Nervous, Calm, Anxious, Neutral).'
    ),
  confidence: z
    .number()
    .describe('The confidence score (0-1) for the detected emotion.'),
  sentiment: z
    .enum(['Positive', 'Negative', 'Neutral'])
    .describe('The overall sentiment conveyed by the vocal tone.'),
});
export type VoiceAnalysisOutput = z.infer<
  typeof VoiceAnalysisOutputSchema
>;

export async function analyzeVoiceEmotion(
  input: VoiceAnalysisInput
): Promise<VoiceAnalysisOutput> {
  const voiceAnalysisPrompt = ai.definePrompt({
    name: 'voiceAnalysisPrompt',
    input: {schema: VoiceAnalysisInputSchema},
    output: {schema: VoiceAnalysisOutputSchema},
    prompt: `You are an expert in analyzing human vocal patterns and emotions. Analyze the provided audio and identify the dominant emotion in the speaker's voice.

Focus on tone, pitch, pace, and volume to make your determination.

Determine the overall sentiment (Positive, Negative, or Neutral) based on the vocal emotion.

Audio: {{media url=audioDataUri}}`,
  });

  const analyzeVoiceFlow = ai.defineFlow(
    {
      name: 'analyzeVoiceFlow',
      inputSchema: VoiceAnalysisInputSchema,
      outputSchema: VoiceAnalysisOutputSchema,
    },
    async (flowInput) => {
      // In a real application, you might use a more specialized speech-to-text or voice analysis model.
      // For this mock, we are using a powerful general model to simulate this.
      const {output} = await voiceAnalysisPrompt(flowInput);
      return output!;
    }
  );

  return analyzeVoiceFlow(input);
}
