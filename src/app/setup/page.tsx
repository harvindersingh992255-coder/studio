import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BrainCircuit, Upload } from "lucide-react"

export default function SetupPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-secondary/50 py-12">
      <Card className="mx-auto max-w-xl w-full">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <BrainCircuit />
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Tell us a bit about yourself to personalize your interview practice.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                    <AvatarImage src="https://picsum.photos/seed/101/200/200" />
                    <AvatarFallback>A</AvatarFallback>
                </Avatar>
                <Button variant="outline"><Upload className="mr-2 h-4 w-4"/> Upload Photo</Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="education">Current Education Level</Label>
                    <Select>
                        <SelectTrigger>
                            <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="bachelors">Bachelor's Degree</SelectItem>
                            <SelectItem value="masters">Master's Degree</SelectItem>
                            <SelectItem value="phd">PhD</SelectItem>
                            <SelectItem value="bootcamp">Bootcamp Graduate</SelectItem>
                             <SelectItem value="none">None</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="experience">Experience Level</Label>
                     <Select>
                        <SelectTrigger>
                            <SelectValue placeholder="Select experience" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="0">0-1 years</SelectItem>
                            <SelectItem value="1">1-3 years</SelectItem>
                            <SelectItem value="3">3-5 years</SelectItem>
                            <SelectItem value="5">5+ years</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="target-role">Target Job Role</Label>
                    <Input id="target-role" placeholder="e.g., Software Engineer" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input id="industry" placeholder="e.g., Technology" />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="career-goals">Career Goals</Label>
                <Textarea id="career-goals" placeholder="What are you hoping to achieve in your career?"/>
            </div>
            <div className="flex justify-between items-center">
                <Link href="/dashboard">
                    <Button variant="link">Skip for now</Button>
                </Link>
                <Link href="/dashboard" className="w-1/2">
                    <Button className="w-full">Complete Setup</Button>
                </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
