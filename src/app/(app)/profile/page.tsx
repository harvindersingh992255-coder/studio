'use client';
import { useAppContext } from '@/lib/context/AppContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Upload } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAppContext();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
        <p className="text-muted-foreground">Manage your personal information, career goals, and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
            </Avatar>
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Upload Photo
            </Button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue={user?.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue={user?.email} disabled />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Career Goals</CardTitle>
          <CardDescription>This information helps us tailor your practice sessions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetRole">Target Job Role</Label>
              <Input id="targetRole" defaultValue={user?.targetRole} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="industry">Target Industry</Label>
              <Input id="industry" defaultValue={user?.industry} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="careerGoals">Career Goals</Label>
            <Textarea id="careerGoals" defaultValue={user?.careerGoals} placeholder="Describe your career aspirations..." />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="practice-reminders">Practice Reminders</Label>
              <p className="text-sm text-muted-foreground">Receive notifications to keep your streak going.</p>
            </div>
            <Switch id="practice-reminders" defaultChecked />
          </div>
           <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="product-updates">Product Updates</Label>
              <p className="text-sm text-muted-foreground">Get notified about new features and tips.</p>
            </div>
            <Switch id="product-updates" />
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive">
         <CardHeader>
          <CardTitle className="text-destructive">Account Management</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <Button variant="outline">Export My Data</Button>
          <Button variant="destructive">Delete My Account</Button>
        </CardContent>
      </Card>
    </div>
  );
}
