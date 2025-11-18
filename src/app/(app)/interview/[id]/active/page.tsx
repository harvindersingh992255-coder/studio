'use client';
import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/context/AppContext';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useMediaRecorder } from '@/hooks/use-media-recorder';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { getAnswerStructure } from '@/ai/flows/get-answer-structure';
import type { GetAnswerStructureOutput } from '@/ai/flows/get-answer-structure';
import { Mic, MicOff, SkipForward, Square, AlertTriangle, Video, VideoOff, Loader2, Lightbulb, Check, ListOrdered } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

const AnswerStructureHint = ({ question, jobRole, experienceLevel }: { question: string, jobRole: string, experienceLevel: string }) => {
    const [structure, setStructure] = useState<GetAnswerStructureOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    
    const handleFetchStructure = async () => {
        if (structure) {
            setIsOpen(true);
            return;
        }

        setIsLoading(true);
        setIsOpen(true);
        try {
            const result = await getAnswerStructure({ question, jobRole, experienceLevel });
            setStructure(result);
        } catch (error) {
            console.error("Failed to get answer structure:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleFetchStructure} disabled={isLoading}>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    Get a Hint
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>AI Answer Structuring</DialogTitle>
                    <DialogDescription>
                        Here's a suggested way to structure your answer.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    {isLoading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-6 w-1/2" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    ) : structure ? (
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-lg flex items-center gap-2">
                                    <ListOrdered className='h-5 w-5 text-primary'/>
                                    {structure.suggestedMethod}
                                </h4>
                                <ul className="mt-2 list-disc list-inside space-y-2 text-sm text-muted-foreground">
                                    {structure.steps.map((step, index) => <li key={index}>{step}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-semibold text-lg flex items-center gap-2">
                                    <Check className='h-5 w-5 text-green-500'/>
                                    Example Start
                                </h4>
                                <p className="mt-2 text-sm italic text-muted-foreground">"{structure.example}"</p>
                            </div>
                        </div>
                    ) : (
                        <p>Could not load a hint.</p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};


export default function ActiveInterviewPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { currentSession, setCurrentSessionById, updateCurrentSession, updateCurrentSessionWithFrame } = useAppContext();
  const [questionIndex, setQuestionIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const audioBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
         setHasCameraPermission(false);
         toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);


  useEffect(() => {
    if (params.id && typeof params.id === 'string') {
      setCurrentSessionById(params.id);
    }
  }, [params.id, setCurrentSessionById]);
  
  const { transcript, isListening, startListening, stopListening, setTranscript, hasRecognitionSupport } = useSpeechRecognition();

  const handleRecordingStop = (audioUrl: string, audioBlob: Blob) => {
    audioBlobRef.current = audioBlob;
  };
  
  const { isRecording, startRecording, stopRecording } = useMediaRecorder(handleRecordingStop);
  
  const currentQuestion = useMemo(() => {
    return currentSession?.questions[questionIndex];
  }, [currentSession, questionIndex]);

  useEffect(() => {
    if (currentSession?.questions[questionIndex]?.response) {
      setTranscript(currentSession.questions[questionIndex].response!);
    } else {
      setTranscript('');
    }
  }, [questionIndex, currentSession, setTranscript]);
  
  if (!currentSession) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /> <p className="ml-2">Loading interview session...</p></div>;
  }
  
  const totalQuestions = currentSession.questions.length;

  const captureFrame = (): string | null => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg');
      }
    }
    return null;
  };

  const handleMicClick = async () => {
    if (isRecording) {
      setIsProcessing(true);
      stopListening();
      stopRecording();
      
      // Wait for the recording to stop and blob to be set
      setTimeout(() => {
        const frame = captureFrame();
        if (audioBlobRef.current) {
          const audioUrl = URL.createObjectURL(audioBlobRef.current);
          if (transcript.trim().length === 0) {
            toast({
              variant: 'destructive',
              title: 'No answer detected',
              description: 'Please provide an answer before submitting.',
            });
            setIsProcessing(false);
            return;
          }
          updateCurrentSessionWithFrame(questionIndex, transcript, audioUrl, frame);
        }
        setIsProcessing(false);
      }, 500); // Small delay to ensure recorder onstop has fired

    } else {
      setTranscript('');
      startRecording();
      startListening();
    }
  };

  const goToNextQuestion = () => {
    if (isRecording) {
      stopRecording();
      stopListening();
    }
    if (currentSession.questions[questionIndex].response) {
      if (questionIndex < totalQuestions - 1) {
        setQuestionIndex(prev => prev + 1);
      } else {
        router.push(`/interview/${currentSession.id}/results`);
      }
    } else {
       toast({
        title: "Please answer the question",
        description: "Click the microphone to record your answer first.",
        variant: "destructive"
      });
    }
  };
  
  const handleEndInterview = () => {
    if (isRecording) {
      stopRecording();
      stopListening();
    }
     // Stop camera stream
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    router.push(`/interview/${currentSession.id}/results`);
  }

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div className='flex-1'>
                <h2 className="text-lg font-semibold">Question {questionIndex + 1} of {totalQuestions}</h2>
                 <Progress value={((questionIndex + 1) / totalQuestions) * 100} className="w-full mt-2" />
            </div>
            <div className="ml-4">
               <AnswerStructureHint question={currentQuestion?.question || ''} jobRole={currentSession.jobRole} experienceLevel={currentSession.experienceLevel} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-center py-6">{currentQuestion?.question}</p>
          </CardContent>
        </Card>
         <Card>
            <CardHeader className='pb-2'>
                <div className='flex items-center justify-between'>
                    <h3 className="font-semibold">Your Video Feed</h3>
                    {hasCameraPermission ? <Video className="h-5 w-5 text-green-500"/> : <VideoOff className="h-5 w-5 text-destructive"/>}
                </div>
            </CardHeader>
            <CardContent>
                <div className='aspect-video bg-secondary rounded-md flex items-center justify-center'>
                    <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
                </div>
                {!hasCameraPermission && (
                    <Alert variant="destructive" className="mt-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera access to use this feature.
                        </AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
      </div>

      {!hasRecognitionSupport && (
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="p-4 flex items-center gap-4">
            <AlertTriangle className="text-destructive h-6 w-6" />
            <div>
              <h3 className="font-bold text-destructive">Voice Recognition Not Supported</h3>
              <p className="text-sm text-destructive/80">
                Your browser doesn't support speech recognition. Please type your answer below.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex-grow">
        <Textarea
          placeholder={isListening ? "Listening..." : "Your answer... (voice input will appear here)"}
          className="h-full min-h-[100px] text-base"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={isListening}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button
          size="icon"
          className="w-20 h-20 rounded-full"
          onClick={handleMicClick}
          disabled={!hasRecognitionSupport || !hasCameraPermission || isProcessing}
          variant={isRecording ? 'destructive' : 'default'}
        >
          {isProcessing ? <Loader2 className="h-8 w-8 animate-spin" /> : isRecording ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </Button>
      </div>

      <div className="flex justify-between items-center pt-4">
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">End Interview</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to end the interview?</AlertDialogTitle>
              <AlertDialogDescription>
                You can review your results for the answered questions. Any unanswered questions will be skipped.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleEndInterview}>End Interview</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        {currentSession.questions[questionIndex].response ? (
            <Button onClick={goToNextQuestion}>
              {questionIndex === totalQuestions - 1 ? 'Finish & View Results' : 'Next Question'}
              <SkipForward className="ml-2 h-4 w-4" />
            </Button>
          ) : (
             <Button onClick={handleMicClick} disabled={isProcessing || isRecording || !hasRecognitionSupport || !hasCameraPermission}>
              Submit Answer
            </Button>
          )
        }
      </div>
    </div>
  );
}
