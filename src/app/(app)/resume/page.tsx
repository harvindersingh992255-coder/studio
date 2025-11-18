'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { improveResume } from '@/ai/flows/improve-resume';
import type { ImproveResumeOutput } from '@/ai/flows/improve-resume';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Loader2,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Lightbulb,
  Sparkles,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

const resumeAnalyzerSchema = z.object({
  resumeText: z.string().min(50, 'Resume text is too short.'),
  jobDescription: z.string().min(50, 'Job description is too short.'),
});

type ResumeAnalyzerFormValues = z.infer<typeof resumeAnalyzerSchema>;

const CircularProgress = ({ score }: { score: number }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="w-full h-full" viewBox="0 0 120 120">
        <circle
          className="text-secondary"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
        />
        <circle
          className="text-primary"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
  fill="transparent"
          r={radius}
          cx="60"
          cy="60"
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold">{score}</span>
        <span className="text-xs text-muted-foreground">Alignment</span>
      </div>
    </div>
  );
};


const ResultsSkeleton = () => (
    <Card>
        <CardHeader>
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex justify-center">
                 <Skeleton className="w-36 h-36 rounded-full" />
            </div>
            <Separator />
            <div>
                <Skeleton className="h-6 w-1/4 mb-4" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            </div>
             <div>
                <Skeleton className="h-6 w-1/4 mb-4" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-2/3" />
                </div>
            </div>
        </CardContent>
    </Card>
);

export default function ResumeAnalyzerPage() {
  const [results, setResults] = useState<ImproveResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResumeAnalyzerFormValues>({
    resolver: zodResolver(resumeAnalyzerSchema),
  });

  const onSubmit = async (data: ResumeAnalyzerFormValues) => {
    setIsLoading(true);
    setResults(null);
    try {
      const analysisResults = await improveResume(data);
      setResults(analysisResults);
    } catch (error) {
      console.error('Failed to analyze resume:', error);
      // You can show a toast notification here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-2">
          <ClipboardCheck className="h-8 w-8" />
          AI Resume Analyzer
        </h1>
        <p className="text-muted-foreground mt-2">
          Optimize your resume for any job description to get past applicant tracking systems (ATS).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Your Details</CardTitle>
              <CardDescription>
                Paste your resume and the target job description below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resumeText">Your Resume</Label>
                <Textarea
                  id="resumeText"
                  placeholder="Paste your full resume text here..."
                  className="h-48"
                  {...register('resumeText')}
                />
                {errors.resumeText && (
                  <p className="text-sm text-destructive">
                    {errors.resumeText.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="jobDescription">Target Job Description</Label>
                <Textarea
                  id="jobDescription"
                  placeholder="Paste the full job description here..."
                  className="h-48"
                  {...register('jobDescription')}
                />
                {errors.jobDescription && (
                  <p className="text-sm text-destructive">
                    {errors.jobDescription.message}
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div>
            {isLoading && <ResultsSkeleton />}

            {results && (
              <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle className="text-2xl">Analysis Results</CardTitle>
                  <CardDescription>Here's how you can improve your resume.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex justify-center">
                        <CircularProgress score={results.alignmentScore} />
                    </div>

                    <Separator />
                    
                    <div>
                        <h4 className="font-semibold mb-3 flex items-center"><Search className="mr-2 h-5 w-5 text-primary" /> Keyword Analysis</h4>
                        <div className="mb-4">
                            <h5 className="font-medium text-sm flex items-center mb-2"><CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Matched Keywords</h5>
                            <div className="flex flex-wrap gap-2">
                                {results.keywordAnalysis.matchedKeywords.map(kw => <Badge key={kw} variant="secondary">{kw}</Badge>)}
                            </div>
                        </div>
                        <div>
                             <h5 className="font-medium text-sm flex items-center mb-2"><XCircle className="mr-2 h-4 w-4 text-destructive" /> Missing Keywords</h5>
                            <div className="flex flex-wrap gap-2">
                                {results.keywordAnalysis.missingKeywords.map(kw => <Badge key={kw} variant="destructive">{kw}</Badge>)}
                                {results.keywordAnalysis.missingKeywords.length === 0 && <p className="text-sm text-muted-foreground">Great job! No major keywords seem to be missing.</p>}
                            </div>
                        </div>
                    </div>

                    <Separator />

                    <div>
                        <h4 className="font-semibold mb-3 flex items-center"><Lightbulb className="mr-2 h-5 w-5 text-yellow-500" /> Improvement Suggestions</h4>
                         <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                            {results.improvementSuggestions.map((suggestion, i) => (
                                <li key={i}>{suggestion}</li>
                            ))}
                        </ul>
                    </div>
                </CardContent>
              </Card>
            )}

            {!isLoading && !results && (
                <Card className="flex flex-col items-center justify-center text-center p-8 h-full">
                    <div className="p-4 bg-secondary rounded-full mb-4">
                        <Sparkles className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg">Ready for Feedback?</h3>
                    <p className="text-muted-foreground text-sm">
                        Fill out the form to see your resume analysis here.
                    </p>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
