import { sampleHistory } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
        <p className="text-muted-foreground">Review and learn from all your past sessions.</p>
      </div>

       <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Search by job role, industry..." className="pl-10" />
      </div>

      <div className="space-y-4">
        {sampleHistory.map(session => (
            <Card key={session.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-grow">
                        <div className="flex items-center gap-4 mb-2">
                             <p className="font-bold text-lg">{session.jobRole}</p>
                             <Badge variant="secondary">{session.industry}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{new Date(session.date).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-6 w-full sm:w-auto">
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Score</p>
                            <p className="text-2xl font-bold text-primary">{session.overallScore}%</p>
                        </div>
                        <Link href={`/interview/${session.id}/results`}>
                           <Button variant="outline" size="sm">
                                View Details <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
