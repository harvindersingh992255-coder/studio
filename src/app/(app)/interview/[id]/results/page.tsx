'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/context/AppContext';
import { provideInstantFeedback } from '@/ai/flows/provide-instant-feedback-on-responses';
import { analyzeExpressionsFromImage } from '@/ai/flows/analyze-expressions-from-image';
import { analyzeVoiceEmotion } from '@/ai/flows/analyze-voice-emotion';
import type { FeedbackOutput, ExpressionAnalysisOutput, VoiceAnalysisOutput } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle, XCircle, Star, BrainCircuit, Loader2, Play, Pause, RefreshCw, Share2, Smile, Meh, Frown, MessageSquare, Zap, Mic, Wind, Award, Volume2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const CircularProgress = ({ score }: { score: number }) => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 140 140">
                <circle className="text-secondary" strokeWidth="12" stroke="currentColor" fill="transparent" r={radius} cx="70" cy="70" />
                <circle
                    className="text-primary"
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="70"
                    cy="70"
                    transform="rotate(-90 70 70)"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                 <span className="text-4xl font-bold">{score}</span>
                 <span className="text-sm text-muted-foreground">Overall</span>
            </div>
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

const ScoreCard = ({ label, score, icon: Icon }: { label: string, score: number, icon: React.ElementType }) => (
    <Card className="flex flex-col items-center justify-center p-4 text-center">
        <Icon className="h-6 w-6 mb-2 text-primary" />
        <p className="text-2xl font-bold">{score}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
);


export default function ResultsPage() {
    const router = useRouter();
    const params = useParams();
    const sessionId = params.id as string;
    const { currentSession, setCurrentSessionById, updateCurrentSessionWithFeedback } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [audioPlayer, setAudioPlayer] = useState<{ player: HTMLAudioElement; isPlaying: boolean; questionIndex: number } | null>(null);
    
    const audioDataUris = useRef<Record<number, string>>({});
    const processingRan = useRef(false);


    useEffect(() => {
        if (sessionId) {
            setCurrentSessionById(sessionId);
        }
    }, [sessionId, setCurrentSessionById]);

    useEffect(() => {
      const getAudioDataUris = async () => {
        if (!currentSession) return;
        
        const answeredQuestions = currentSession.questions.filter(q => q.audioUrl);
        const urls: Record<number, string> = {};

        for(let i = 0; i < answeredQuestions.length; i++) {
          const q = answeredQuestions[i];
          const originalIndex = currentSession.questions.findIndex(origQ => origQ.question === q.question);
          if(q.audioUrl && !q.audioUrl.startsWith('data:')) {
              try {
                const response = await fetch(q.audioUrl);
                const blob = await response.blob();
                const reader = new FileReader();
                const dataUrl = await new Promise<string>((resolve) => {
                    reader.onload = () => resolve(reader.result as string);
                    reader.readAsDataURL(blob);
                });
                urls[originalIndex] = dataUrl;
              } catch (e) {
                console.error("Could not fetch audio blob", e)
              }
          } else if (q.audioUrl) {
             urls[originalIndex] = q.audioUrl;
          }
        }
        audioDataUris.current = urls;
      };

      getAudioDataUris();
    }, [currentSession]);


    useEffect(() => {
        const fetchFeedback = async () => {
            if (!currentSession || processingRan.current) return;

            const questionsToProcess = currentSession.questions.map((q, i) => ({...q, originalIndex: i})).filter(q => q.response && !q.feedback);

            if (questionsToProcess.length === 0) {
                 setIsLoading(false);
                return;
            };

            processingRan.current = true;
            setIsLoading(true);

            // 1. Analyze expressions and voice in parallel
            const expressionPromises = questionsToProcess.map(q =>
                q.frameDataUrl ? analyzeExpressionsFromImage({ photoDataUri: q.frameDataUrl }) : Promise.resolve(null)
            );

            const voicePromises = questionsToProcess.map((q) => {
               const audioDataUri = audioDataUris.current[q.originalIndex];
               return audioDataUri ? analyzeVoiceEmotion({ audioDataUri }) : Promise.resolve(null);
            });
            
            const [expressionResults, voiceResults] = await Promise.all([
                Promise.allSettled(expressionPromises),
                Promise.allSettled(voicePromises)
            ]);

            const expressionData = expressionResults.map(res => res.status === 'fulfilled' ? res.value : null);
            const voiceData = voiceResults.map(res => res.status === 'fulfilled' ? res.value : null);
            
            // 2. Then, get feedback using analysis results
            for (let i = 0; i < questionsToProcess.length; i++) {
                 const q = questionsToProcess[i];
                 const expression = expressionData[i];
                 const voice = voiceData[i];
                 
                try {
                    const feedback = await provideInstantFeedback({
                        question: q.question,
                        response: q.response!,
                        jobDescription: `The candidate is applying for a ${currentSession.experienceLevel} ${currentSession.jobRole} role in the ${currentSession.industry} industry.`,
                        expressionAnalysis: expression || { expression: 'N/A', sentiment: 'Neutral', confidence: 0 },
                        voiceAnalysis: voice || { emotion: 'N/A', sentiment: 'Neutral', confidence: 0 }
                    });
                    updateCurrentSessionWithFeedback(sessionId, q.originalIndex, feedback);
                } catch (error) {
                    console.error(`Failed to get feedback for question ${q.originalIndex}`, error);
                }
            }
            setIsLoading(false);
        };

        if (currentSession && Object.keys(audioDataUris.current).length >= currentSession.questions.filter(q => q.audioUrl).length) {
            fetchFeedback();
        }

    }, [currentSession, sessionId, updateCurrentSessionWithFeedback]);
    
    const overallScore = useMemo(() => {
        if (!currentSession || !currentSession.overallScore) return 0;
        return currentSession.overallScore;
    }, [currentSession]);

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
    
    const answeredQuestions = currentSession?.questions.map((q, i) => ({...q, originalIndex: i})).filter(q => q.response) || [];
    const isStillProcessing = isLoading && answeredQuestions.some(q => !q.feedback);

    if (!currentSession) {
        return <div className="flex items-center justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin" /> <p className="ml-2">Loading session...</p></div>;
    }
    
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
                    {isStillProcessing && !overallScore ? <Skeleton className="w-48 h-48 rounded-full" /> : <CircularProgress score={overallScore} />}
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
                        {isStillProcessing && Array.from({ length: answeredQuestions.length }).map((_, index) => <FeedbackItemSkeleton key={index} />)}
                        
                        {!isStillProcessing && answeredQuestions.map((q) => {
                             const fb = q.feedback;

                             return (
                                <AccordionItem key={q.originalIndex} value={`item-${q.originalIndex}`}>
                                    <AccordionTrigger>
                                        <div className="flex items-center justify-between w-full pr-4">
                                            <span className="text-left font-semibold truncate mr-4">Q{q.originalIndex + 1}: {q.question}</span>
                                            {fb ? <span className={`font-bold text-lg px-3 py-1 rounded-full ${fb.overallScore > 75 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{fb.overallScore}</span> : <Loader2 className="h-5 w-5 animate-spin" />}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-6 pt-4">
                                        
                                        <div className="p-4 bg-secondary/50 rounded-md">
                                            <p className="font-semibold mb-2">Your Answer:</p>
                                            <p className="text-muted-foreground italic">"{q.response}"</p>
                                            {q.audioUrl && (
                                                <Button variant="outline" size="sm" className="mt-2" onClick={() => toggleAudio(q.audioUrl!, q.originalIndex)}>
                                                    {audioPlayer?.isPlaying && audioPlayer.questionIndex === q.originalIndex ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                                                    Playback
                                                </Button>
                                            )}
                                        </div>
                                        
                                        {!fb ? <Skeleton className="h-40 w-full" /> : (
                                            <>
                                                 <h4 className="font-semibold text-lg mb-2">AI Score Card</h4>
                                                 <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                                                    <ScoreCard label="Communication" score={fb.communicationScore} icon={MessageSquare} />
                                                    <ScoreCard label="Confidence" score={fb.confidenceScore} icon={Award} />
                                                    <ScoreCard label="Fluency" score={fb.fluencyScore} icon={Wind} />
                                                    <ScoreCard label="Body Language" score={fb.bodyLanguageScore} icon={Smile} />
                                                     <ScoreCard label="Vocal Tone" score={fb.vocalToneScore} icon={Volume2} />
                                                    <ScoreCard label="Keywords" score={fb.keywordAccuracyScore} icon={Zap} />
                                                 </div>

                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <Card>
                                                        <CardHeader className="flex-row items-center gap-2 space-y-0 p-4">
                                                            <CheckCircle className="h-5 w-5 text-green-500" />
                                                            <h4 className="font-semibold">Strengths</h4>
                                                        </CardHeader>
                                                        <CardContent className="p-4 pt-0">
                                                            <ul className="list-disc pl-5 space-y-1 text-sm">
                                                                {fb?.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                            </ul>
                                                        </CardContent>
                                                    </Card>
                                                    <Card>
                                                        <CardHeader className="flex-row items-center gap-2 space-y-0 p-4">
                                                            <XCircle className="h-5 w-5 text-destructive" />
                                                            <h4 className="font-semibold">Areas for Improvement</h4>
                                                        </CardHeader>
                                                        <CardContent className="p-4 pt-0">
                                                            <ul className="list-disc pl-5 space-y-1 text-sm">
                                                                {fb?.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                                            </ul>
                                                        </CardContent>
                                                    </Card>
                                                </div>
                                                <Card className="bg-primary/5">
                                                    <CardHeader className="flex-row items-center gap-2 space-y-0 p-4">
                                                        <Star className="h-5 w-5 text-yellow-500" />
                                                        <h4 className="font-semibold">AI Recommended Answer</h4>
                                                    </CardHeader>
                                                    <CardContent className="p-4 pt-0">
                                                        <p className="text-sm italic text-muted-foreground">
                                                            {fb?.recommendations}
                                                        </p>
                                                    </CardContent>
                                                </Card>
                                            </>
                                        )}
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
