import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Timer, Target, BarChart3 } from "lucide-react";
import { Header } from "@/components/header";
import { PerformanceSummary } from "@/components/performance-summary";
import { TopicStrengths } from "@/components/topic-strengths";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import type { UserProgress, UserSession, User } from "@shared/schema";

// Mock user for demo - in real app this would come from auth
const mockUser = {
  id: "user-1",
  username: "John Doe",
  totalScore: 2847,
  streak: 12
};

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: progress = [] } = useQuery<UserProgress[]>({
    queryKey: ['/api/progress', mockUser.id],
    enabled: !!mockUser.id
  });

  const { data: recentSessions = [] } = useQuery<UserSession[]>({
    queryKey: ['/api/sessions', mockUser.id],
    enabled: !!mockUser.id
  });

  // Calculate performance metrics
  const calculateMetrics = () => {
    if (progress.length === 0) {
      return {
        overallScore: 0,
        accuracy: 0,
        speed: 0,
        consistency: 0
      };
    }

    const totalQuestions = progress.reduce((sum, p) => sum + (p.questionsAttempted || 0), 0);
    const totalCorrect = progress.reduce((sum, p) => sum + (p.questionsCorrect || 0), 0);
    const totalTime = progress.reduce((sum, p) => sum + (p.averageTime || 0) * (p.questionsAttempted || 0), 0);
    
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const averageTime = totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : 0;
    const speed = averageTime > 0 ? Math.min(100, Math.round((60 / averageTime) * 100)) : 0;
    const consistency = Math.round(Math.max(0, 100 - (progress.length > 1 ? 
      progress.reduce((sum, p, i, arr) => {
        if (i === 0) return sum;
        return sum + Math.abs((p.accuracy || 0) - (arr[i-1].accuracy || 0));
      }, 0) / (progress.length - 1) : 0)));

    return {
      overallScore: Math.round((accuracy + speed + consistency) / 3),
      accuracy,
      speed,
      consistency
    };
  };

  const metrics = calculateMetrics();

  // Transform progress data for topic strengths
  const topicStrengths = progress.map(p => ({
    topic: p.topic.charAt(0).toUpperCase() + p.topic.slice(1),
    accuracy: p.accuracy || 0,
    color: p.accuracy && p.accuracy >= 90 ? 'green' : 
           p.accuracy && p.accuracy >= 75 ? 'blue' : 
           p.accuracy && p.accuracy >= 60 ? 'yellow' : 'red'
  }));

  // Recent activity from sessions
  const recentActivities = recentSessions.map(session => ({
    type: session.isCorrect ? 'success' : 'warning',
    title: 'Practice Session',
    subtitle: `${session.isCorrect ? 'Correct' : 'Incorrect'} • ${
      session.timeSpent ? Math.round(session.timeSpent / 60) : 0
    } min ago`,
    score: session.isCorrect ? '✓' : '✗'
  }));

  const handleStartQuestion = () => {
    setLocation('/question');
  };

  const handleViewAnalytics = () => {
    setLocation('/analytics');
  };

  const handleStartMockTest = () => {
    // TODO: Implement mock test functionality
    console.log('Starting mock test...');
  };

  const handlePracticeWeak = () => {
    // Find weakest topic and start practice
    const weakestTopic = topicStrengths.reduce((weakest, current) => 
      current.accuracy < weakest.accuracy ? current : weakest
    );
    setLocation(`/question?topic=${weakestTopic.topic.toLowerCase()}&focus=weak`);
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-dashboard">
      <Header user={mockUser} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Performance Overview */}
          <div className="lg:col-span-1 space-y-6">
            <PerformanceSummary 
              overallScore={metrics.overallScore}
              accuracy={metrics.accuracy}
              speed={metrics.speed}
              consistency={metrics.consistency}
              improvement="+12% improvement this week"
            />
            
            <TopicStrengths 
              topics={topicStrengths}
              onViewAnalysis={handleViewAnalytics}
            />
          </div>
          
          {/* Center Column: Main Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Start Practice Card */}
            <Card className="shadow-sm" data-testid="card-start-practice">
              <CardContent className="p-8 text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-ready-title">Ready to Practice?</h2>
                <p className="text-muted-foreground mb-6" data-testid="text-ready-subtitle">
                  Get personalized questions adapted to your skill level
                </p>
                <Button 
                  onClick={handleStartQuestion}
                  size="lg"
                  className="bg-primary text-primary-foreground"
                  data-testid="button-start-practice"
                >
                  Start Practice Session
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Button
                variant="outline" 
                className="p-4 h-auto flex-col space-y-2"
                onClick={handleStartMockTest}
                data-testid="button-mock-test"
              >
                <Timer className="w-6 h-6 text-yellow-500" />
                <div className="text-center">
                  <div className="font-medium">Mock Test</div>
                  <div className="text-xs text-muted-foreground">Full simulation</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="p-4 h-auto flex-col space-y-2"
                onClick={handlePracticeWeak}
                data-testid="button-practice-weak"
              >
                <Target className="w-6 h-6 text-red-500" />
                <div className="text-center">
                  <div className="font-medium">Weak Areas</div>
                  <div className="text-xs text-muted-foreground">Focus practice</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="p-4 h-auto flex-col space-y-2"
                onClick={handleViewAnalytics}
                data-testid="button-analytics"
              >
                <BarChart3 className="w-6 h-6 text-blue-500" />
                <div className="text-center">
                  <div className="font-medium">Analytics</div>
                  <div className="text-xs text-muted-foreground">Detailed stats</div>
                </div>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Recent Activity & AI Study Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Recent Activity */}
          <Card className="shadow-sm" data-testid="card-recent-activity">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold" data-testid="text-recent-activity-title">Recent Activity</h3>
                <Button variant="ghost" size="sm" data-testid="button-view-all">View All</Button>
              </div>
              
              <div className="space-y-4">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 rounded-lg bg-muted/20" data-testid={`row-activity-${index}`}>
                      <div className={`w-2 h-2 rounded-full ${activity.type === 'success' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{activity.title}</div>
                        <div className="text-xs text-muted-foreground">{activity.subtitle}</div>
                      </div>
                      <div className="text-sm font-bold">{activity.score}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4" data-testid="text-no-activity">
                    No recent activity. Start practicing to see your progress here!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
          
          {/* AI Study Plan */}
          <Card className="shadow-sm" data-testid="card-study-plan">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-xs font-bold">
                  AI
                </div>
                <h3 className="text-lg font-semibold" data-testid="text-study-plan-title">AI Study Plan</h3>
              </div>
              
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium mb-2">Today's Recommendation</div>
                <div className="text-sm text-muted-foreground mb-3" data-testid="text-recommendation">
                  {topicStrengths.length > 0 ? 
                    `Focus on ${topicStrengths[topicStrengths.length - 1].topic} questions (${topicStrengths[topicStrengths.length - 1].accuracy}% accuracy). Practice 10 questions to improve weak areas.` :
                    "Start with basic quantitative questions to build your foundation."
                  }
                </div>
                <Button 
                  size="sm"
                  className="bg-primary text-primary-foreground"
                  onClick={handleStartQuestion}
                  data-testid="button-start-recommended"
                >
                  Start Practice
                </Button>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg border border-border" data-testid="row-plan-1">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">1</span>
                    </div>
                    <div className="text-sm font-medium">Practice Weak Topics</div>
                  </div>
                  <div className="text-xs text-muted-foreground">10 questions</div>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg border border-border" data-testid="row-plan-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xs font-bold text-muted-foreground">2</span>
                    </div>
                    <div className="text-sm font-medium">Review Shortcuts</div>
                  </div>
                  <div className="text-xs text-muted-foreground">5 concepts</div>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg border border-border" data-testid="row-plan-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xs font-bold text-muted-foreground">3</span>
                    </div>
                    <div className="text-sm font-medium">Mini Mock Test</div>
                  </div>
                  <div className="text-xs text-muted-foreground">15 min</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
