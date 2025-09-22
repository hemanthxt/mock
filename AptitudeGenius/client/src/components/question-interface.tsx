import { useState, useEffect } from "react";
import { Calculator, Check, Lightbulb, SkipForward } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTimer } from "@/lib/timer";
import type { Question } from "@shared/schema";

interface QuestionInterfaceProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onSubmitAnswer: (answer: string, timeSpent: number) => void;
  onSkipQuestion: () => void;
  onRequestHint: () => void;
  hint?: string;
  isLoading?: boolean;
}

export function QuestionInterface({
  question,
  questionNumber,
  totalQuestions,
  onSubmitAnswer,
  onSkipQuestion,
  onRequestHint,
  hint,
  isLoading
}: QuestionInterfaceProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [showHint, setShowHint] = useState(false);
  const timer = useTimer(question.idealTime);

  const handleSubmit = () => {
    if (!selectedAnswer) return;
    
    const timeSpent = question.idealTime - timer.time;
    timer.stop();
    onSubmitAnswer(selectedAnswer, timeSpent);
  };

  const handleGetHint = () => {
    setShowHint(true);
    onRequestHint();
  };

  const handleSkip = () => {
    timer.stop();
    onSkipQuestion();
  };

  // Start timer when component mounts
  useEffect(() => {
    timer.start();
    return () => timer.pause();
  }, [question.id]);

  const progress = ((questionNumber - 1) / totalQuestions) * 100;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (timer.progress / 100) * circumference;

  return (
    <Card className="shadow-sm" data-testid="card-question-interface">
      {/* Question Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center space-x-4">
          <div className="bg-primary/10 rounded-lg p-2">
            <Calculator className="text-primary" data-testid="icon-category" />
          </div>
          <div>
            <h2 className="text-lg font-semibold capitalize" data-testid="text-category">
              {question.category} Aptitude
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="text-question-info">
              Question {questionNumber} of {totalQuestions} • {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)} Difficulty
            </p>
          </div>
        </div>
        
        {/* Timer */}
        <div className="relative w-16 h-16" data-testid="timer-container">
          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
            <circle 
              cx="50" 
              cy="50" 
              r="45" 
              fill="none" 
              stroke="hsl(var(--muted))" 
              strokeWidth="8"
            />
            <circle 
              cx="50" 
              cy="50" 
              r="45" 
              fill="none" 
              stroke="hsl(var(--warning))" 
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold" data-testid="text-timer">
              {timer.formatTime()}
            </span>
          </div>
        </div>
      </div>
      
      <CardContent className="p-6">
        {/* Question Content */}
        <div className="mb-6">
          <div className="text-base leading-relaxed mb-4" data-testid="text-question">
            {question.question}
          </div>
          
          {/* AI-Generated Hint */}
          {showHint && hint && (
            <Alert className="mb-4 border-accent/20 bg-accent/10" data-testid="alert-hint">
              <Lightbulb className="h-4 w-4 text-accent" />
              <AlertDescription>
                <p className="font-medium text-accent mb-1">Hint:</p>
                <p className="text-sm">{hint}</p>
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        {/* Answer Options */}
        <RadioGroup 
          value={selectedAnswer} 
          onValueChange={setSelectedAnswer}
          className="space-y-3 mb-6"
          data-testid="radio-group-answers"
        >
          {(question.options as string[]).map((option: string, index: number) => {
            const optionLetter = option.charAt(0);
            return (
              <div key={index} className="flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                <RadioGroupItem 
                  value={optionLetter} 
                  id={`option-${optionLetter}`}
                  data-testid={`radio-option-${optionLetter.toLowerCase()}`}
                />
                <Label 
                  htmlFor={`option-${optionLetter}`} 
                  className="flex-1 cursor-pointer"
                  data-testid={`label-option-${optionLetter.toLowerCase()}`}
                >
                  {option}
                </Label>
              </div>
            );
          })}
        </RadioGroup>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={handleSubmit}
            disabled={!selectedAnswer || isLoading || timer.isCompleted}
            className="bg-primary text-primary-foreground"
            data-testid="button-submit"
          >
            <Check className="mr-2 w-4 h-4" />
            Submit Answer
          </Button>
          
          <Button 
            variant="secondary"
            onClick={handleGetHint}
            disabled={showHint || isLoading}
            data-testid="button-hint"
          >
            <Lightbulb className="mr-2 w-4 h-4" />
            Get Hint
          </Button>
          
          <Button 
            variant="outline"
            onClick={handleSkip}
            disabled={isLoading}
            data-testid="button-skip"
          >
            <SkipForward className="mr-2 w-4 h-4" />
            Skip Question
          </Button>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Progress</span>
            <span data-testid="text-progress">
              {questionNumber}/{totalQuestions} questions
            </span>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-questions" />
        </div>
      </CardContent>
    </Card>
  );
}
