'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { User, InterviewSession } from '@/lib/types';
import { generateInterviewQuestions } from '@/ai/flows/generate-realistic-interview-questions';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { sampleHistory } from '@/lib/data';

interface AppContextType {
  user: User | null;
  sessions: InterviewSession[];
  currentSession: InterviewSession | null;
  isLoading: boolean;
  createInterviewSession: (details: {
    jobRole: string;
    industry: string;
    experienceLevel: string;
    numberOfQuestions: number;
  }) => Promise<void>;
  updateCurrentSessionWithFeedback: (sessionId: string, questionIndex: number, feedback: any) => void;
   updateCurrentSessionWithFrame: (
    questionIndex: number,
    response: string,
    audioUrl: string,
    frameDataUrl: string | null
  ) => void;
  setCurrentSessionById: (sessionId: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const { toast } = useToast();
  const [user] = useState<User | null>({
    name: 'Alex Doe',
    email: 'alex.doe@example.com',
    avatarUrl: 'https://picsum.photos/seed/100/200/200',
    targetRole: 'Software Engineer',
    industry: 'Technology',
    experienceLevel: 1,
    careerGoals: "To work on innovative products that impact millions of users.",
  });
  
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load sample history on initial load to populate charts
    setSessions(sampleHistory);
  }, []);

  const createInterviewSession = async (details: {
    jobRole: string;
    industry: string;
    experienceLevel: string;
    numberOfQuestions: number;
  }) => {
    setIsLoading(true);
    try {
      const { questions: generatedQuestions } = await generateInterviewQuestions(details);
      
      const newSession: InterviewSession = {
        id: `session-${Date.now()}`,
        ...details,
        date: Date.now(),
        questions: generatedQuestions.map(q => ({ question: q.question })),
      };

      setSessions(prev => [...prev, newSession]);
      setCurrentSession(newSession);
      router.push(`/interview/${newSession.id}/active`);
    } catch (error) {
      console.error('Failed to create interview session:', error);
      toast({
        title: "Error",
        description: "Failed to generate interview questions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateCurrentSessionWithFrame = (
    questionIndex: number,
    response: string,
    audioUrl: string,
    frameDataUrl: string | null
  ) => {
     setCurrentSession(prev => {
      if (!prev) return null;
      const updatedQuestions = [...prev.questions];
      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        response,
        audioUrl,
        frameDataUrl: frameDataUrl ?? undefined,
      };
       const newSession = { ...prev, questions: updatedQuestions };
       setSessions(sessions.map(s => s.id === newSession.id ? newSession : s));
      return newSession;
    });
  };

  const updateCurrentSessionWithFeedback = (sessionId: string, questionIndex: number, feedback: any) => {
    setSessions(prevSessions => {
      const sessionIndex = prevSessions.findIndex(s => s.id === sessionId);
      if (sessionIndex === -1) return prevSessions;

      const newSessions = [...prevSessions];
      const sessionToUpdate = { ...newSessions[sessionIndex] };
      
      sessionToUpdate.questions[questionIndex].feedback = feedback;

      const validFeedbacks = sessionToUpdate.questions.map(q => q.feedback).filter(Boolean);
      if (validFeedbacks.length > 0) {
        const totalScore = validFeedbacks.reduce((sum, fb) => sum + (fb!.overallScore || 0), 0);
        sessionToUpdate.overallScore = Math.round(totalScore / validFeedbacks.length);
      }

      newSessions[sessionIndex] = sessionToUpdate;

      if (currentSession && currentSession.id === sessionId) {
        setCurrentSession(sessionToUpdate);
      }

      return newSessions;
    });
  };
  
  const setCurrentSessionById = (sessionId: string | null) => {
    if (sessionId === null) {
      setCurrentSession(null);
      return;
    }
    const session = sessions.find(s => s.id === sessionId);
    setCurrentSession(session || null);
  };

  return (
    <AppContext.Provider
      value={{ user, sessions, currentSession, isLoading, createInterviewSession, updateCurrentSessionWithFrame, updateCurrentSessionWithFeedback, setCurrentSessionById }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
