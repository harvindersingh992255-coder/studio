'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/context/AppContext';
import { provideInstantFeedback } from '@/ai/flows/provide-instant-feedback-on-responses';
import { analyzeExpressionsFromImage } from '@/ai/flows/analyze-expressions-from-image';
import type { FeedbackOutput, ExpressionAnalysisOutput } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle, XCircle, Star, BrainCircuit, Loader2, Play, Pause, RefreshCw, Share2, Smile, Meh, Frown } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const CircularProgress = ({ score }: { score: number }) => {
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center w-40 h-40">
            <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle className="text-secondary" strokeWidth="10" stroke="currentColor" fill="transparent" r={radius} cx="60" cy="60" />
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
            <span className="absolute text-3xl font-bold">{score}%</span>
        </div>
    );
};

const FeedbackItemSkeleton = () => (
    <AccordionItem value="loading">
        <AccordionTrigger>
            <div className="flex items-center justify-between w-full pr-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-8 w-16 rounded-full" />
            </div>
        </AccordionTrigger>
    </AccordionItem>
);

const SentimentIcon = ({ sentiment }: { sentiment: 'Positive' | 'Negative' | 'Neutral' }) => {
    if (sentiment === 'Positive') return <Smile className="h-5 w-5 text-green-500" />;
    if (sentiment === 'Negative') return <Frown className="h-5 w-5 text-red-500" />;
    return <Meh className="h-5 w-5 text-yellow-500" />;
};


export default function ResultsPage() {
    const router = useRouter();
    const params = useParams();
    const { currentSession, setCurrentSessionById } = useAppContext();
    const [feedback, setFeedback] = useState<(FeedbackOutput | null)[]>([]);
    const [expressionAnalyses, setExpressionAnalyses] = useState<(ExpressionAnalysisOutput | null)[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [audioPlayer, setAudioPlayer] = useState<{ player: HTMLAudioElement; isPlaying: boolean; questionIndex: number } | null>(null);

    useEffect(() => {
        if (params.id && typeof params.id === 'string') {
            setCurrentSessionById(params.id);
        }
    }, [params.id, setCurrentSessionById]);

    useEffect(() => {
        const fetchFeedback = async () => {
            if (!currentSession) return;
            setIsLoading(true);

            const answeredQuestions = currentSession.questions.filter(q => q.response);

            const feedbackPromises = answeredQuestions.map(q =>
                provideInstantFeedback({
                    question: q.question,
                    response: q.response!,
                    jobDescription: `The candidate is applying for a ${currentSession.experienceLevel} ${currentSession.jobRole} role in the ${currentSession.industry} industry.`,
                })
            );

            const expressionPromises = answeredQuestions.map(q =>
                q.frameDataUrl
                    ? analyzeExpressionsFromImage({ photoDataUri: q.frameDataUrl })
                    : Promise.resolve(null)
            );

            const [feedbackResults, expressionResults] = await Promise.all([
                Promise.allSettled(feedbackPromises),
                Promise.allSettled(expressionPromises),
            ]);

            const feedbackData = feedbackResults.map(res => res.status === 'fulfilled' ? res.value : null);
            const expressionData = expressionResults.map(res => res.status === 'fulfilled' ? res.value : null);

            setFeedback(feedbackData);
            setExpressionAnalyses(expressionData);
            setIsLoading(false);
        };

        if (currentSession) {
            fetchFeedback();
        }
    }, [currentSession]);
    
    const overallScore = useMemo(() => {
        if (feedback.length === 0) return 0;
        const total = feedback.reduce((sum, f) => sum + (f?.score || 0), 0);
        return Math.round(total / feedback.length);
    }, [feedback]);

    const toggleAudio = (src: string, questionIndex: number) => {
        if (audioPlayer && audioPlayer.questionIndex === questionIndex && audioPlayer.isPlaying) {
            audioPlayer.player.pause();
            setAudioPlayer(prev => prev ? { ...prev, isPlaying: false } : null);
        } else if (audioPlayer && audioPlayer.questionIndex === questionIndex) {
            audioPlayer.player.play();
            setAudioPlayer(prev => prev ? { ...prev, isPlaying: true } : null);
        } else {
            if (audioPlayer) audioPlayer.player.pause();
            const newPlayer = new Audio(src);
            newPlayer.onended = () => setAudioPlayer(prev => prev ? { ...prev, isPlaying: false } : null);
            newPlayer.play();
            setAudioPlayer({ player: newPlayer, isPlaying: true, questionIndex });
        }
    };
    
    if (!currentSession) {
        return <div className="flex items-center justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    const answeredQuestions = currentSession.questions.map((q, i) => ({...q, originalIndex: i})).filter(q => q.response);

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">Interview Results</CardTitle>
                    <CardDescription>
                        For {currentSession.jobRole} ({currentSession.experienceLevel})
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col md:flex-row items-center gap-8">
                    {isLoading ? <Skeleton className="w-40 h-40 rounded-full" /> : <CircularProgress score={overallScore} />}
                    <div className="space-y-2 text-center md:text-left">
                        <h3 className="text-2xl font-bold">Great Job!</h3>
                        <p className="text-muted-foreground">
                            You've completed the interview. Here's a breakdown of your performance.
                            Use this feedback to improve for your next real interview.
                        </p>
                        <div className="flex gap-2 pt-4 justify-center md:justify-start">
                            <Button onClick={() => router.push('/practice')}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Start New Interview
                            </Button>
                            <Button variant="outline">
                                <Share2 className="mr-2 h-4 w-4" />
                                Share Results
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Detailed Feedback</CardTitle>
                    <CardDescription>Review your performance for each question.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {isLoading && Array.from({ length: answeredQuestions.length || 3 }).map((_, index) => <FeedbackItemSkeleton key={index} />)}
                        {!isLoading && answeredQuestions.map((q, index) => {
                             const fb = feedback[index];
                             const expression = expressionAnalyses[index];

                             return (
                                <AccordionItem key={q.originalIndex} value={`item-${q.originalIndex}`}>
                                    <AccordionTrigger>
                                        <div className="flex items-center justify-between w-full pr-4">
                                            <span className="text-left font-semibold truncate mr-4">Q{q.originalIndex + 1}: {q.question}</span>
                                            {fb && <span className={`font-bold text-lg px-3 py-1 rounded-full ${fb.score > 75 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{fb.score}</span>}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-4">
                                        <Separator />
                                        
                                        <div className="grid md:grid-cols-3 gap-4">
                                            <div className="md:col-span-2 p-4 bg-secondary/50 rounded-md">
                                                <p className="font-semibold mb-2">Your Answer:</p>
                                                <p className="text-muted-foreground italic">"{q.response}"</p>
                                                {q.audioUrl && (
                                                    <Button variant="outline" size="sm" className="mt-2" onClick={() => toggleAudio(q.audioUrl!, q.originalIndex)}>
                                                        {audioPlayer?.isPlaying && audioPlayer.questionIndex === q.originalIndex ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                                                        Playback
                                                    </Button>
                                                )}
                                            </div>
                                             <div className="md:col-span-1">
                                                 <p className="font-semibold mb-2 text-center">Expression Analysis</p>
                                                 {q.frameDataUrl && (
                                                     <div className="relative aspect-video rounded-md overflow-hidden border">
                                                         <Image src={q.frameDataUrl} alt="Your expression" layout="fill" objectFit="cover" />
                                                     </div>
                                                 )}
                                                 {expression && (
                                                     <div className="mt-2 p-2 bg-secondary/50 rounded-md text-sm text-center">
                                                         <div className='flex items-center justify-center gap-2'>
                                                            <SentimentIcon sentiment={expression.sentiment} />
                                                            <p><span className='font-semibold'>{expression.expression}</span> ({expression.sentiment})</p>
                                                         </div>
                                                          <p className='text-xs text-muted-foreground'>Confidence: {(expression.confidence * 100).toFixed(0)}%</p>
                                                     </div>
                                                 )}
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            <Card>
                                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                                    <h4 className="font-semibold">Strengths</h4>
                                                </CardHeader>
                                                <CardContent>
                                                    <ul className="list-disc pl-5 space-y-1 text-sm">
                                                        {fb?.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                             <Card>
                                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                                    <XCircle className="h-5 w-5 text-destructive" />
                                                    <h4 className="font-semibold">Areas for Improvement</h4>
                                                </CardHeader>
                                                <CardContent>
                                                    <ul className="list-disc pl-5 space-y-1 text-sm">
                                                         {fb?.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                        </div>
                                         <Card>
                                            <CardHeader className="flex-row items-center gap-2 space-y-0">
                                                <Star className="h-5 w-5 text-yellow-500" />
                                                <h4 className="font-semibold">AI Recommendations</h4>
                                            </CardHeader>
                                            <CardContent>
                                                <ul className="list-disc pl-5 space-y-1 text-sm">
                                                    {fb?.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                                                </ul>
                                            </CardContent>
                                        </Card>
                                    </AccordionContent>
                                </AccordionItem>
                             );
                        })}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    );
}
