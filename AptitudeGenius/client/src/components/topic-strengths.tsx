import { BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface TopicStrength {
  topic: string;
  accuracy: number;
  color: string;
}

interface TopicStrengthsProps {
  topics: TopicStrength[];
  onViewAnalysis: () => void;
}

export function TopicStrengths({ topics, onViewAnalysis }: TopicStrengthsProps) {
  const getColorClasses = (color: string, accuracy: number) => {
    const baseClasses = "w-3 h-3 rounded-full";
    const textClasses = "text-sm font-bold";
    
    if (accuracy >= 90) return { dot: `${baseClasses} bg-green-500`, text: `${textClasses} text-green-500` };
    if (accuracy >= 75) return { dot: `${baseClasses} bg-emerald-500`, text: `${textClasses} text-emerald-500` };
    if (accuracy >= 60) return { dot: `${baseClasses} bg-yellow-500`, text: `${textClasses} text-yellow-500` };
    return { dot: `${baseClasses} bg-red-500`, text: `${textClasses} text-red-500` };
  };

  return (
    <Card className="shadow-sm" data-testid="card-topic-strengths">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4" data-testid="text-topic-mastery-title">
          Topic Mastery
        </h3>
        
        <div className="space-y-3">
          {topics.map((topic, index) => {
            const colorClasses = getColorClasses(topic.color, topic.accuracy);
            return (
              <div 
                key={topic.topic}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                data-testid={`row-topic-${index}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={colorClasses.dot} data-testid={`dot-topic-${index}`}></div>
                  <span className="text-sm font-medium" data-testid={`text-topic-name-${index}`}>
                    {topic.topic}
                  </span>
                </div>
                <div className={colorClasses.text} data-testid={`text-topic-accuracy-${index}`}>
                  {topic.accuracy}%
                </div>
              </div>
            );
          })}
        </div>
        
        <Button 
          onClick={onViewAnalysis}
          className="w-full mt-4 bg-primary text-primary-foreground"
          data-testid="button-view-analysis"
        >
          <BarChart3 className="mr-2 w-4 h-4" />
          View Detailed Analysis
        </Button>
      </CardContent>
    </Card>
  );
}
