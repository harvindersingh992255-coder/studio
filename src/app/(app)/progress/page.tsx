'use client';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/lib/context/AppContext';
import { useMemo } from 'react';

export default function ProgressPage() {
  const { sessions } = useAppContext();

  const scoreHistory = useMemo(() => {
    return sessions
      .filter(s => s.overallScore)
      .map((s, i) => ({ name: `Session ${i + 1}`, score: s.overallScore! }))
      .slice(-10); // show last 10 sessions
  }, [sessions]);

  const categoryPerformance = useMemo(() => {
    const categories: Record<string, { totalScore: number, count: number }> = {};
    
    sessions.forEach(session => {
        const category = session.industry || 'General';
        if (!categories[category]) {
            categories[category] = { totalScore: 0, count: 0 };
        }
        if (session.overallScore) {
            categories[category].totalScore += session.overallScore;
            categories[category].count++;
        }
    });

    return Object.entries(categories)
        .map(([category, data]) => ({
            category,
            score: Math.round(data.totalScore / data.count),
        }))
        .filter(item => item.score > 0);
  }, [sessions]);

  const stats = useMemo(() => {
    const scores = sessions.map(s => s.overallScore).filter(Boolean) as number[];
    const bestSession = scores.length > 0 ? sessions[scores.indexOf(Math.max(...scores))] : null;
    
    const roleCounts: Record<string, number> = {};
    sessions.forEach(s => {
      roleCounts[s.jobRole] = (roleCounts[s.jobRole] || 0) + 1;
    });
    const mostPracticed = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0];

    const firstScore = scores[0];
    const latestScore = scores[scores.length - 1];
    const improvement = (scores.length > 1 && firstScore) ? latestScore - firstScore : 0;

    return {
      bestScore: bestSession ? bestSession.overallScore : 0,
      bestSessionRole: bestSession ? bestSession.jobRole : 'N/A',
      improvement,
      mostPracticedRole: mostPracticed ? mostPracticed[0] : 'N/A',
      mostPracticedCount: mostPracticed ? mostPracticed[1] : 0,
      firstScore,
      latestScore
    };
  }, [sessions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Progress</h1>
            <p className="text-muted-foreground">Track your improvement and identify patterns.</p>
          </div>
          <Select defaultValue="all-time">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Last 7 Days</SelectItem>
              <SelectItem value="last-30-days">Last 30 Days</SelectItem>
              <SelectItem value="last-90-days">Last 90 Days</SelectItem>
              <SelectItem value="all-time">All Time</SelectItem>
            </SelectContent>
          </Select>
      </div>

      {sessions.length === 0 ? (
        <Card>
            <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">You haven't completed any interviews yet. Complete a session to see your progress!</p>
            </CardContent>
        </Card>
      ) : (
        <>
            <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader>
                    <CardTitle>Best Score</CardTitle>
                    <CardDescription>Your highest score so far.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold text-primary">{stats.bestScore}%</p>
                    <p className="text-xs text-muted-foreground">In "{stats.bestSessionRole}" interview</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader>
                    <CardTitle>Improvement</CardTitle>
                    <CardDescription>Since your first session.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className={`text-4xl font-bold ${stats.improvement >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                        {stats.improvement >= 0 ? '+' : ''}{stats.improvement}%
                    </p>
                    <p className="text-xs text-muted-foreground">From {stats.firstScore}% to {stats.latestScore}%</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader>
                    <CardTitle>Most Practiced</CardTitle>
                    <CardDescription>Your favorite role to practice.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold">{stats.mostPracticedRole}</p>
                    <p className="text-xs text-muted-foreground">{stats.mostPracticedCount} sessions</p>
                </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                <CardTitle>Score History</CardTitle>
                <CardDescription>Your scores from the last {scoreHistory.length} sessions.</CardDescription>
                </CardHeader>
                <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={scoreHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[50, 100]} tickFormatter={(value) => `${value}%`} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))',
                        }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                <CardTitle>Performance by Category</CardTitle>
                <CardDescription>Your average score across different industries.</CardDescription>
                </CardHeader>
                <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryPerformance} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                    <YAxis type="category" dataKey="category" width={100} tick={{fontSize: 12}}/>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))',
                        }}
                    />
                    <Bar dataKey="score" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                </ResponsiveContainer>
                </CardContent>
            </Card>
        </>
      )}

    </div>
  );
}
