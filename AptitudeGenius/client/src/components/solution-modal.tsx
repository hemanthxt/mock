import { useState } from "react";
import { Check, X, Volume2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { formatTime } from "@/lib/timer";

interface SolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isCorrect: boolean;
  points: number;
  explanation: string;
  timeSpent: number;
  idealTime: number;
  shortcuts?: string;
  onNextQuestion: () => void;
  onBookmarkQuestion: () => void;
}

export function SolutionModal({
  isOpen,
  onClose,
  isCorrect,
  points,
  explanation,
  timeSpent,
  idealTime,
  shortcuts,
  onNextQuestion,
  onBookmarkQuestion
}: SolutionModalProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handlePlayExplanation = () => {
    // TODO: Implement text-to-speech functionality
    setIsPlayingAudio(true);
    setTimeout(() => setIsPlayingAudio(false), 3000); // Mock duration
  };

  const getPerformanceFeedback = () => {
    const timeDiff = timeSpent - idealTime;
    if (timeDiff <= 0) return { type: "excellent", message: "Excellent speed!" };
    if (timeDiff <= idealTime * 0.3) return { type: "good", message: "Good timing" };
    return { type: "slow", message: "Try to improve speed" };
  };

  const performance = getPerformanceFeedback();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-solution">
        {/* Modal Header */}
        <DialogHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isCorrect ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {isCorrect ? (
                <Check className="text-white text-sm" data-testid="icon-correct" />
              ) : (
                <X className="text-white text-sm" data-testid="icon-incorrect" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold" data-testid="text-result">
                {isCorrect ? 'Correct Answer!' : 'Incorrect Answer'}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid="text-points">
                {isCorrect ? `+${points} points earned` : 'Better luck next time!'}
              </p>
            </div>
          </div>
        </DialogHeader>
        
        {/* Solution Content */}
        <div className="space-y-6">
          {/* Step-by-step Solution */}
          <div>
            <h4 className="font-semibold mb-2" data-testid="text-solution-title">
              Step-by-step Solution:
            </h4>
            <div className="whitespace-pre-line text-sm bg-muted/20 rounded-lg p-4" data-testid="text-explanation">
              {explanation}
            </div>
          </div>
          
          {/* Performance Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/20 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-primary" data-testid="text-time-spent">
                {formatTime(timeSpent)}
              </div>
              <div className="text-xs text-muted-foreground">Time Spent</div>
            </div>
            <div className="bg-muted/20 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-secondary" data-testid="text-ideal-time">
                {formatTime(idealTime)}
              </div>
              <div className="text-xs text-muted-foreground">Ideal Time</div>
            </div>
          </div>
          
          {/* Shortcut Tip */}
          {shortcuts && (
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-4" data-testid="alert-shortcuts">
              <div className="flex items-start space-x-2">
                <div className="text-sm">
                  <p className="font-medium text-accent mb-1">Pro Tip:</p>
                  <p>{shortcuts}</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Performance Feedback */}
          <div className={`rounded-lg p-4 ${
            performance.type === 'excellent' ? 'bg-green-50 border border-green-200' :
            performance.type === 'good' ? 'bg-blue-50 border border-blue-200' :
            'bg-yellow-50 border border-yellow-200'
          }`} data-testid="alert-performance">
            <p className="text-sm font-medium" data-testid="text-performance-feedback">
              {performance.message}
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              onClick={onNextQuestion}
              className="flex-1 bg-primary text-primary-foreground"
              data-testid="button-next-question"
            >
              Next Question
            </Button>
            <Button
              variant="outline"
              onClick={handlePlayExplanation}
              disabled={isPlayingAudio}
              data-testid="button-play-explanation"
            >
              <Volume2 className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              onClick={onBookmarkQuestion}
              data-testid="button-bookmark"
            >
              <Bookmark className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
