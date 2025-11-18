import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Star, Plus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const questions = [
  { id: 1, text: "Tell me about yourself.", category: "Behavioral", difficulty: "Easy" },
  { id: 2, text: "What is the difference between `let`, `const`, and `var` in JavaScript?", category: "Technical", difficulty: "Medium" },
  { id: 3, text: "Describe a time you had to handle a conflict with a coworker.", category: "Behavioral", difficulty: "Medium" },
  { id: 4, text: "How would you design a scalable microservices architecture?", category: "Technical", difficulty: "Hard" },
  { id: 5, text: "Why do you want to work for this company?", category: "General", difficulty: "Easy" },
];

export default function QuestionBankPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
            <p className="text-muted-foreground">Browse, search, and practice individual questions.</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Custom Question
          </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Search questions..." className="pl-10" />
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Questions</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
          <TabsTrigger value="recently-practiced">Recently Practiced</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
            <div className="space-y-4">
                {questions.map(q => (
                    <Card key={q.id}>
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex-grow">
                                <p className="font-semibold">{q.text}</p>
                                <div className="flex gap-2 mt-2">
                                    <Badge variant="outline">{q.category}</Badge>
                                    <Badge variant={q.difficulty === 'Easy' ? 'default' : q.difficulty === 'Medium' ? 'secondary' : 'destructive'}>{q.difficulty}</Badge>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon">
                                <Star className="h-5 w-5 text-muted-foreground hover:text-yellow-400" />
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </TabsContent>
         <TabsContent value="favorites">
            <Card>
                <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">You haven't favorited any questions yet.</p>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="recently-practiced">
            <Card>
                <CardContent className="p-8 text-center">
                     <p className="text-muted-foreground">Practice a session to see your recently practiced questions here.</p>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
