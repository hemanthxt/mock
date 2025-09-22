import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line } from "recharts";
import { ArrowLeft, TrendingUp, Target, Clock } from "lucide-react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import type { UserProgress, UserSession } from "@shared/schema";

// Mock user for demo
const mockUser = {
  id: "user-1", 
  username: "John Doe",
  totalScore: 2847,
  streak: 12
};

export default function Analytics() {
  const [, setLocation] = useLocation();

  const { data: progress = [] } = useQuery<UserProgress[]>({
    queryKey: ['/api/progress', mockUser.id],
    enabled: !!mockUser.id
  });

  const { data: sessions = [] } = useQuery<UserSession[]>({
    queryKey: ['/api/sessions', mockUser.id],
    enabled: !!mockUser.id
  });

  // Transform data for charts
  const radarData = progress.map(p => ({
    topic: p.topic.charAt(0).toUpperCase() + p.topic.slice(1),
    accuracy: p.accuracy || 0,
    speed: Math.round(100 - ((p.averageTime || 60) / 60) * 100), // Convert to speed percentage
    consistency: Math.round(Math.max(0, 100 - Math.abs((p.accuracy || 0) - 75))) // Mock consistency
  }));

  const performanceData = progress.map(p => ({
    topic: p.topic.charAt(0).toUpperCase() + p.topic.slice(1),
    accuracy: p.accuracy || 0,
    attempted: p.questionsAttempted || 0,
    correct: p.questionsCorrect || 0,
    averageTime: p.averageTime || 0
  }));

  // Weekly progress data (mock)
  const weeklyData = [
    { week: 'Week 1', accuracy: 65, questions: 45 },
    { week: 'Week 2', accuracy: 72, questions: 58 },
    { week: 'Week 3', accuracy: 78, questions: 62 },
    { week: 'Week 4', accuracy: 84, questions: 71 }
  ];

  const totalQuestions = progress.reduce((sum, p) => sum + (p.questionsAttempted || 0), 0);
  const totalCorrect = progress.reduce((sum, p) => sum + (p.questionsCorrect || 0), 0);
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return (
    <div className="min-h-screen bg-background" data-testid="page-analytics">
      <Header user={mockUser} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/')}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Performance Analytics</h1>
              <p className="text-muted-foreground" data-testid="text-analytics-subtitle">
                Detailed insights into your learning progress
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-metric-accuracy">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Overall Accuracy</p>
                  <p className="text-2xl font-bold" data-testid="text-overall-accuracy">{overallAccuracy}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-metric-questions">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Questions Attempted</p>
                  <p className="text-2xl font-bold" data-testid="text-total-questions">{totalQuestions}</p>
                </div>
                <Target className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-metric-time">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Time/Question</p>
                  <p className="text-2xl font-bold" data-testid="text-avg-time">
                    {progress.length > 0 ? Math.round(progress.reduce((sum, p) => sum + (p.averageTime || 0), 0) / progress.length) : 0}s
                  </p>
                </div>
                <Clock className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-metric-improvement">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Weekly Improvement</p>
                  <p className="text-2xl font-bold text-green-500" data-testid="text-improvement">+12%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="radar" className="space-y-6" data-testid="tabs-analytics">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="radar" data-testid="tab-radar">Skill Radar</TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">Topic Performance</TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-progress">Weekly Progress</TabsTrigger>
            <TabsTrigger value="detailed" data-testid="tab-detailed">Detailed Stats</TabsTrigger>
          </TabsList>

          <TabsContent value="radar" data-testid="content-radar">
            <Card>
              <CardHeader>
                <CardTitle>Skill Assessment Radar</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Compare your accuracy, speed, and consistency across different topics
                </p>
              </CardHeader>
              <CardContent>
                {radarData.length > 0 ? (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="topic" />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} />
                        <Radar
                          name="Accuracy"
                          dataKey="accuracy"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary))"
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                        <Radar
                          name="Speed"
                          dataKey="speed"
                          stroke="hsl(var(--secondary))"
                          fill="hsl(var(--secondary))"
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-96 flex items-center justify-center text-muted-foreground" data-testid="text-no-radar-data">
                    Start practicing to see your skill radar chart
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" data-testid="content-performance">
            <Card>
              <CardHeader>
                <CardTitle>Topic-wise Performance</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Accuracy percentage and questions attempted per topic
                </p>
              </CardHeader>
              <CardContent>
                {performanceData.length > 0 ? (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="topic" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="accuracy" fill="hsl(var(--primary))" name="Accuracy %" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-96 flex items-center justify-center text-muted-foreground" data-testid="text-no-performance-data">
                    Start practicing to see topic performance charts
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" data-testid="content-progress">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Progress Trend</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Track your improvement over time
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="accuracy" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        name="Accuracy %"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="questions" 
                        stroke="hsl(var(--secondary))" 
                        strokeWidth={3}
                        name="Questions Attempted"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" data-testid="content-detailed">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Detailed Topic Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Topic Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {performanceData.length > 0 ? (
                      performanceData.map((topic, index) => (
                        <div key={topic.topic} className="flex items-center justify-between p-3 rounded-lg bg-muted/20" data-testid={`row-detailed-${index}`}>
                          <div>
                            <div className="font-medium" data-testid={`text-topic-${index}`}>{topic.topic}</div>
                            <div className="text-sm text-muted-foreground">
                              {topic.correct}/{topic.attempted} questions • Avg {topic.averageTime}s
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-lg" data-testid={`text-topic-accuracy-${index}`}>
                              {topic.accuracy}%
                            </div>
                            <div className={`text-xs ${topic.accuracy >= 75 ? 'text-green-500' : topic.accuracy >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                              {topic.accuracy >= 75 ? 'Strong' : topic.accuracy >= 60 ? 'Average' : 'Needs Work'}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-4" data-testid="text-no-detailed-data">
                        No detailed statistics available. Start practicing to see your topic breakdown!
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {performanceData.length > 0 ? (
                      <>
                        {/* Find weakest topic */}
                        {(() => {
                          const weakest = performanceData.reduce((min, topic) => topic.accuracy < min.accuracy ? topic : min);
                          return (
                            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800" data-testid="recommendation-weakest">
                              <div className="font-medium text-red-800 dark:text-red-200 mb-1">Priority Focus Area</div>
                              <div className="text-sm text-red-700 dark:text-red-300">
                                Improve {weakest.topic} - currently at {weakest.accuracy}% accuracy
                              </div>
                            </div>
                          );
                        })()}
                        
                        {/* Time management */}
                        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800" data-testid="recommendation-time">
                          <div className="font-medium text-blue-800 dark:text-blue-200 mb-1">Time Management</div>
                          <div className="text-sm text-blue-700 dark:text-blue-300">
                            Practice speed drills to improve your solving time
                          </div>
                        </div>

                        {/* Strengths */}
                        {(() => {
                          const strongest = performanceData.reduce((max, topic) => topic.accuracy > max.accuracy ? topic : max);
                          return (
                            <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800" data-testid="recommendation-strength">
                              <div className="font-medium text-green-800 dark:text-green-200 mb-1">Keep It Up!</div>
                              <div className="text-sm text-green-700 dark:text-green-300">
                                You're excelling in {strongest.topic} at {strongest.accuracy}%
                              </div>
                            </div>
                          );
                        })()}
                      </>
                    ) : (
                      <div className="text-center py-8" data-testid="text-no-recommendations">
                        <p className="text-muted-foreground">
                          Complete some practice sessions to receive personalized AI recommendations!
                        </p>
                        <Button 
                          onClick={() => setLocation('/question')}
                          className="mt-4"
                          data-testid="button-start-practice"
                        >
                          Start Practicing
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
