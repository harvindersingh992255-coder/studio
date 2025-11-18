'use client';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const scoreHistory = [
  { name: 'Session 1', score: 68 },
  { name: 'Session 2', score: 75 },
  { name: 'Session 3', score: 72 },
  { name: 'Session 4', score: 81 },
  { name: 'Session 5', score: 85 },
  { name: 'Session 6', score: 88 },
];

const categoryPerformance = [
  { category: 'Behavioral', score: 80 },
  { category: 'Technical', score: 72 },
  { category: 'Situational', score: 78 },
  { category: 'Communication', score: 85 },
];

export default function ProgressPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Progress</h1>
            <p className="text-muted-foreground">Track your improvement and identify patterns.</p>
          </div>
          <Select defaultValue="last-30-days">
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

      <div className="grid gap-4 md:grid-cols-3">
         <Card>
          <CardHeader>
            <CardTitle>Best Score</CardTitle>
            <CardDescription>Your highest score so far.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-primary">91%</p>
            <p className="text-xs text-muted-foreground">In "UX/UI Designer" interview</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Improvement</CardTitle>
            <CardDescription>Since your first session.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-accent">+20%</p>
             <p className="text-xs text-muted-foreground">From 68% to 88%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most Practiced</CardTitle>
            <CardDescription>Your favorite role to practice.</CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-2xl font-bold">Frontend Developer</p>
             <p className="text-xs text-muted-foreground">5 sessions</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Score History</CardTitle>
          <CardDescription>Your scores from the last 6 sessions.</CardDescription>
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
          <CardDescription>Your average score across different question types.</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
              <YAxis type="category" dataKey="category" width={100} />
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
    </div>
  );
}
