import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { tipsAndResources } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tips & Resources</h1>
        <p className="text-muted-foreground">Sharpen your skills with our curated library of interview advice.</p>
      </div>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Search articles, tips, or videos..." className="pl-10" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tipsAndResources.map((tip) => (
          <Card key={tip.id} className="flex flex-col">
            <CardHeader>
              <Badge variant="secondary" className="w-fit mb-2">{tip.category}</Badge>
              <CardTitle className="text-lg">{tip.title}</CardTitle>
              <CardDescription>{tip.author} - {new Date(tip.published).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{tip.content}</p>
            </CardContent>
            <CardFooter>
              <Link href="#" className="flex items-center text-sm font-semibold text-primary hover:underline">
                Read More <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
