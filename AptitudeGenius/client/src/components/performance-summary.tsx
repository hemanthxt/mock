import { TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PerformanceSummaryProps {
  overallScore: number;
  accuracy: number;
  speed: number;
  consistency: number;
  improvement: string;
}

export function PerformanceSummary({ 
  overallScore, 
  accuracy, 
  speed, 
  consistency, 
  improvement 
}: PerformanceSummaryProps) {
  return (
    <Card className="shadow-sm" data-testid="card-performance-summary">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" data-testid="text-performance-title">Performance Overview</h3>
          <div className="text-2xl font-bold text-primary" data-testid="text-overall-score">
            {overallScore}%
          </div>
        </div>
        
        <div className="space-y-4">
          {/* Accuracy Metric */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Overall Accuracy</span>
              <span className="font-medium" data-testid="text-accuracy">
                {accuracy}%
              </span>
            </div>
            <Progress 
              value={accuracy} 
              className="h-2"
              data-testid="progress-accuracy"
            />
          </div>
          
          {/* Speed Metric */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Average Speed</span>
              <span className="font-medium text-yellow-600" data-testid="text-speed">
                {speed}%
              </span>
            </div>
            <Progress 
              value={speed} 
              className="h-2 [&>div]:bg-yellow-500"
              data-testid="progress-speed"
            />
          </div>
          
          {/* Consistency Metric */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Consistency</span>
              <span className="font-medium text-secondary" data-testid="text-consistency">
                {consistency}%
              </span>
            </div>
            <Progress 
              value={consistency} 
              className="h-2 [&>div]:bg-secondary"
              data-testid="progress-consistency"
            />
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-border">
          <div className="text-sm text-muted-foreground flex items-center" data-testid="text-improvement">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            {improvement}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
