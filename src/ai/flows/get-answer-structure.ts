
'use server';
/**
 * @fileOverview Provides a structured approach for answering an interview question.
 *
 * - getAnswerStructure - A function that returns a suggested structure.
 * - GetAnswerStructureInput - The input type for the function.
 * - GetAnswerStructureOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const GetAnswerStructureInputSchema = z.object({
  question: z.string().describe('The interview question.'),
  jobRole: z.string().describe('The job role the user is practicing for.'),
  experienceLevel: z.string().describe('The experience level of the user.'),
});
export type GetAnswerStructureInput = z.infer<
  typeof GetAnswerStructureInputSchema
>;

const GetAnswerStructureOutputSchema = z.object({
  suggestedMethod: z
    .string()
    .describe(
      'The name of the suggested method or framework (e.g., "STAR Method", "Situation-Action-Impact").'
    ),
  steps: z
    .array(z.string())
    .describe('An array of steps or points to cover in the answer.'),
  example: z
    .string()
    .describe(
      'A short, generic example of how to start the answer using the method.'
    ),
});
export type GetAnswerStructureOutput = z.infer<
  typeof GetAnswerStructureOutputSchema
>;

export async function getAnswerStructure(
  input: GetAnswerStructureInput
): Promise<GetAnswerStructureOutput> {
  const answerStructurePrompt = ai.definePrompt(
    {
      name: 'answerStructurePrompt',
      input: {schema: GetAnswerStructureInputSchema},
      output: {schema: GetAnswerStructureOutputSchema},
      prompt: `You are an AI interview coach. For the given interview question, provide a structured method for answering it.

The user is a candidate with {{experienceLevel}} experience applying for a {{jobRole}} role.

Question: "{{question}}"

1.  Identify a common, effective framework for this type of question (e.g., STAR for behavioral, PREP for opinions). Name this as 'suggestedMethod'.
2.  Break the framework down into simple, actionable 'steps'.
3.  Provide a short, generic 'example' of how someone might begin an answer using this framework.
`,
    },
    // Add retry logic to handle transient 503 errors
    {
      model: googleAI('gemini-2.5-flash', {
        retry: {
          maxAttempts: 3,
          backoff: {initial: 2, max: 30, multiplier: 2},
        },
      }),
    }
  );

  const {output} = await answerStructurePrompt(input);
  return output!;
}
