
'use server';

/**
 * @fileOverview Generates realistic interview questions based on the selected job role and industry.
 *
 * - generateInterviewQuestions - A function that generates interview questions.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const GenerateInterviewQuestionsInputSchema = z.object({
  jobRole: z.string().describe('The job role for which interview questions should be generated.'),
  industry: z.string().describe('The industry for which interview questions should be generated.'),
  experienceLevel: z.string().describe('The experience level of the candidate.'),
  numberOfQuestions: z.number().describe('The number of questions to generate.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;


const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe('The interview question.'),
    })
  ).describe('An array of interview questions.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;


export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  
  const interviewQuestionsPrompt = ai.definePrompt({
    name: 'interviewQuestionsPrompt',
    input: {schema: GenerateInterviewQuestionsInputSchema},
    output: {schema: GenerateInterviewQuestionsOutputSchema},
    prompt: `You are an expert career coach helping candidates prepare for job interviews.

  Generate a list of {{numberOfQuestions}} realistic and challenging interview questions for a candidate applying for the role of {{jobRole}} in the {{industry}} industry.  The candidate has {{experienceLevel}} of experience.

  Return the questions as a JSON array.
  `,
  });

  const generateInterviewQuestionsFlow = ai.defineFlow(
    {
      name: 'generateInterviewQuestionsFlow',
      inputSchema: GenerateInterviewQuestionsInputSchema,
      outputSchema: GenerateInterviewQuestionsOutputSchema,
      // Add retry logic to handle rate limiting
      model: googleAI.model('gemini-2.5-flash', {
        retry: {
          maxAttempts: 3, // Try up to 3 times
          backoff: {
            // Wait 2s, then 4s
            initial: 2000,
            factor: 2,
          }
        }
      })
    },
    async (flowInput) => {
      const {output} = await interviewQuestionsPrompt(flowInput);
      return output!;
    }
  );

  return generateInterviewQuestionsFlow(input);
}
