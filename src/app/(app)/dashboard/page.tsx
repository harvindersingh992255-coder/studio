'use client';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppContext } from '@/lib/context/AppContext';
import { ArrowRight, Trophy, Clock, BarChart3, BrainCircuit } from 'lucide-react';
import Link from 'next/link';
import { sampleHistory } from '@/lib/data';

const chartData = [
  { month: 'Jan', score: 65 },
  { month: 'Feb', score: 72 },
  { month: 'Mar', score: 78 },
  { month: 'Apr', score: 85 },
  { month: 'May', score: 82 },
];

export default function DashboardPage() {
  const { user } = useAppContext();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Ready to ace your next interview? Let&apos;s get started.</p>
        </div>
        <Link href="/practice">
            <Button size="lg">
              Start New Interview <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions Completed</CardTitle>
            <BrainCircuit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+3 since last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">82%</div>
            <p className="text-xs text-muted-foreground">Trending up by 5%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Practice Streak</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5 Days</div>
            <p className="text-xs text-muted-foreground">Keep it going!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4">
          <CardHeader>
            <CardTitle>Performance Over Time</CardTitle>
            <CardDescription>Your average score trend for the last 5 months.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`}/>
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        borderColor: 'hsl(var(--border))',
                    }}
                />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Interview Sessions</CardTitle>
            <CardDescription>Review your past performance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sampleHistory.slice(0, 3).map((session) => (
              <div key={session.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-md">
                        <BarChart3 className="h-5 w-5 text-primary"/>
                    </div>
                    <div>
                        <p className="font-semibold">{session.jobRole}</p>
                        <p className="text-sm text-muted-foreground">{new Date(session.date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg text-primary">{session.overallScore}%</p>
                    <Link href="#" className="text-xs text-muted-foreground hover:text-primary">View Details</Link>
                </div>
              </div>
            ))}
             <Link href="/history">
                <Button variant="outline" className="w-full mt-2">
                    View All History <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
