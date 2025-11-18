'use client';
import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/context/AppContext';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useMediaRecorder } from '@/hooks/use-media-recorder';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Mic, MicOff, SkipForward, Square, AlertTriangle } from 'lucide-react';

export default function ActiveInterviewPage() {
  const router = useRouter();
  const params = useParams();
  const { currentSession, setCurrentSessionById, updateCurrentSession } = useAppContext();
  const [questionIndex, setQuestionIndex] = useState(0);

  useEffect(() => {
    if (params.id && typeof params.id === 'string') {
      setCurrentSessionById(params.id);
    }
    return () => setCurrentSessionById(null);
  }, [params.id, setCurrentSessionById]);
  
  const { transcript, isListening, startListening, stopListening, setTranscript, hasRecognitionSupport, error: speechError } = useSpeechRecognition();

  const handleRecordingStop = (audioUrl: string) => {
    updateCurrentSession(questionIndex, transcript, audioUrl);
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
    return <div className="flex justify-center items-center h-full"><p>Loading interview session...</p></div>;
  }
  
  const totalQuestions = currentSession.questions.length;

  const handleMicClick = () => {
    if (isRecording) {
      stopRecording();
      stopListening();
    } else {
      startRecording();
      startListening();
    }
  };

  const goToNextQuestion = () => {
    if (isRecording) {
      stopRecording();
      stopListening();
    }
    if (questionIndex < totalQuestions - 1) {
      setQuestionIndex(prev => prev + 1);
    } else {
      router.push(`/interview/${currentSession.id}/results`);
    }
  };
  
  const handleEndInterview = () => {
    if (isRecording) {
      stopRecording();
      stopListening();
    }
    router.push(`/interview/${currentSession.id}/results`);
  }

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-lg font-semibold">Question {questionIndex + 1} of {totalQuestions}</h2>
          <Progress value={((questionIndex + 1) / totalQuestions) * 100} className="w-1/2" />
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-center py-12">{currentQuestion?.question}</p>
        </CardContent>
      </Card>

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
          placeholder="Your answer... (voice input will appear here)"
          className="h-full min-h-[150px] text-base"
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
          disabled={!hasRecognitionSupport}
          variant={isRecording ? 'destructive' : 'default'}
        >
          {isRecording ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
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
                You can review your results for the answered questions.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleEndInterview}>End Interview</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button onClick={goToNextQuestion}>
          {questionIndex === totalQuestions - 1 ? 'Finish & View Results' : 'Next Question'}
          <SkipForward className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
