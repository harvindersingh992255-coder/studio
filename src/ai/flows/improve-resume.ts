'use server';
/**
 * @fileOverview Analyzes a resume against a job description and provides improvement suggestions.
 *
 * - improveResume - A function that handles the resume analysis.
 * - ImproveResumeInput - The input type for the improveResume function.
 * - ImproveResumeOutput - The return type for the improveResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

export const ImproveResumeInputSchema = z.object({
  resumeText: z.string().describe("The full text content of the user's resume."),
  jobDescription: z
    .string()
    .describe('The full text of the target job description.'),
});
export type ImproveResumeInput = z.infer<typeof ImproveResumeInputSchema>;

export const ImproveResumeOutputSchema = z.object({
  alignmentScore: z
    .number()
    .describe(
      'A score from 0 to 100 indicating how well the resume aligns with the job description.'
    ),
  keywordAnalysis: z
    .object({
      matchedKeywords: z
        .array(z.string())
        .describe('Keywords found in both the resume and the job description.'),
      missingKeywords: z
        .array(z.string())
        .describe(
          'Important keywords from the job description that are missing from the resume.'
        ),
    })
    .describe('An analysis of relevant keywords.'),
  improvementSuggestions: z
    .array(z.string())
    .describe(
      'A list of specific, actionable suggestions to improve the resume for this job.'
    ),
});
export type ImproveResumeOutput = z.infer<typeof ImproveResumeOutputSchema>;


export async function improveResume(
  input: ImproveResumeInput
): Promise<ImproveResumeOutput> {
  const improveResumeFlow = ai.defineFlow(
    {
      name: 'improveResumeFlow',
      inputSchema: ImproveResumeInputSchema,
      outputSchema: ImproveResumeOutputSchema,
    },
    async input => {
      const improveResumePrompt = ai.definePrompt({
        name: 'improveResumePrompt',
        input: {schema: ImproveResumeInputSchema},
        output: {schema: ImproveResumeOutputSchema},
        prompt: `You are an expert career coach and resume writer. Analyze the provided resume against the given job description.

      Your task is to provide a detailed analysis to help the user improve their resume for this specific job application.

      1.  **Alignment Score**: Calculate a score from 0-100 that represents how well the resume is tailored to the job description. A higher score means better alignment.
      2.  **Keyword Analysis**:
          - Identify keywords and skills from the job description that are present in the resume ('matchedKeywords').
          - Identify important keywords and skills from the job description that are missing from the resume ('missingKeywords').
      3.  **Improvement Suggestions**: Provide a list of clear, actionable suggestions. For example, "Quantify your achievement in the 'Project X' bullet point by mentioning the percentage of performance increase" or "Rephrase your summary to highlight your experience with 'Agile methodologies' as mentioned in the job description."

      **Job Description:**
      {{{jobDescription}}}

      **Resume Text:**
      {{{resumeText}}}
      `,
      });
      
      const {output} = await improveResumePrompt(input);
      return output!;
    }
  );
  return improveResumeFlow(input);
}
