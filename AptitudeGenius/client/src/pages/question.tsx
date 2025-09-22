import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { QuestionInterface } from "@/components/question-interface";
import { SolutionModal } from "@/components/solution-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { Question, UserSession } from "@shared/schema";

// Mock user for demo
const mockUser = {
  id: "user-1",
  username: "John Doe",
  totalScore: 2847,
  streak: 12
};

export default function QuestionPage() {
  const [, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions] = useState(20);
  const [showSolution, setShowSolution] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<{
    answer: string;
    timeSpent: number;
    isCorrect: boolean;
    points: number;
  } | null>(null);
  const [hint, setHint] = useState<string>("");
  const [explanation, setExplanation] = useState("");

  // Get random question
  const { refetch: fetchQuestion, isLoading: isLoadingQuestion } = useQuery<Question>({
    queryKey: ['/api/questions/random'],
    queryFn: () => fetch('/api/questions/random?category=quantitative').then(res => res.json()),
    enabled: false
  });

  // Generate AI question
  const generateQuestionMutation = useMutation({
    mutationFn: async ({ category, topic, difficulty }: { category: string; topic: string; difficulty: string }) => {
      const response = await apiRequest('POST', '/api/questions/generate', {
        category,
        topic,
        difficulty,
        userId: mockUser.id
      });
      return response.json();
    },
    onSuccess: (question: Question) => {
      setCurrentQuestion(question);
    },
    onError: async () => {
      // Fallback to database questions when AI generation fails
      const result = await fetchQuestion();
      if (result.data) {
        setCurrentQuestion(result.data);
      }
    }
  });

  // Submit answer
  const submitAnswerMutation = useMutation({
    mutationFn: async ({ answer, timeSpent }: { answer: string; timeSpent: number }) => {
      if (!currentQuestion) throw new Error("No current question");

      const isCorrect = answer === currentQuestion.correctAnswer;
      const points = isCorrect ? (currentQuestion.difficulty === "hard" ? 50 : currentQuestion.difficulty === "medium" ? 30 : 20) : 0;

      // Create user session
      await apiRequest('POST', '/api/sessions', {
        userId: mockUser.id,
        questionId: currentQuestion.id,
        userAnswer: answer,
        isCorrect,
        timeSpent,
        hintsUsed: hint ? 1 : 0
      });

      return { isCorrect, points };
    },
    onSuccess: ({ isCorrect, points }, { answer, timeSpent }) => {
      setLastAnswer({
        answer,
        timeSpent,
        isCorrect,
        points
      });
      
      // Get AI explanation
      getExplanation(answer, timeSpent);
      setShowSolution(true);
      
      // Invalidate progress cache
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
    }
  });

  // Get hint
  const getHintMutation = useMutation({
    mutationFn: async () => {
      if (!currentQuestion) throw new Error("No current question");
      
      const response = await apiRequest('POST', `/api/questions/${currentQuestion.id}/hint`, {});
      return response.json();
    },
    onSuccess: (data) => {
      setHint(data.hint);
    }
  });

  // Get explanation
  const getExplanation = async (answer: string, timeSpent: number) => {
    if (!currentQuestion) return;

    try {
      const response = await apiRequest('POST', '/api/explanations', {
        questionId: currentQuestion.id,
        userAnswer: answer,
        timeSpent
      });
      const data = await response.json();
      setExplanation(data.explanation);
    } catch (error) {
      setExplanation(currentQuestion.explanation);
    }
  };

  // Load initial question
  useEffect(() => {
    loadNextQuestion();
  }, []);

  const loadNextQuestion = async () => {
    setHint("");
    setExplanation("");
    
    // Try to generate an AI question first, fallback to database question
    generateQuestionMutation.mutate({
      category: "quantitative",
      topic: "percentages", 
      difficulty: "medium"
    });
  };

  const handleSubmitAnswer = (answer: string, timeSpent: number) => {
    submitAnswerMutation.mutate({ answer, timeSpent });
  };

  const handleSkipQuestion = () => {
    handleNextQuestion();
  };

  const handleRequestHint = () => {
    getHintMutation.mutate();
  };

  const handleNextQuestion = () => {
    setShowSolution(false);
    setLastAnswer(null);
    
    if (questionNumber >= totalQuestions) {
      // End of session - go back to dashboard
      setLocation('/');
    } else {
      setQuestionNumber(prev => prev + 1);
      loadNextQuestion();
    }
  };

  const handleBookmarkQuestion = () => {
    // TODO: Implement bookmark functionality
    console.log('Question bookmarked');
  };

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background" data-testid="page-question-loading">
        <Header user={mockUser} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your personalized question...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-question">
      <Header user={mockUser} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/')}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        {/* Question Interface */}
        <QuestionInterface
          question={currentQuestion}
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          onSubmitAnswer={handleSubmitAnswer}
          onSkipQuestion={handleSkipQuestion}
          onRequestHint={handleRequestHint}
          hint={hint}
          isLoading={submitAnswerMutation.isPending}
        />

        {/* Solution Modal */}
        <SolutionModal
          isOpen={showSolution}
          onClose={() => setShowSolution(false)}
          isCorrect={lastAnswer?.isCorrect || false}
          points={lastAnswer?.points || 0}
          explanation={explanation || currentQuestion.explanation}
          timeSpent={lastAnswer?.timeSpent || 0}
          idealTime={currentQuestion.idealTime}
          shortcuts={currentQuestion.shortcuts || undefined}
          onNextQuestion={handleNextQuestion}
          onBookmarkQuestion={handleBookmarkQuestion}
        />
      </div>
    </div>
  );
}
