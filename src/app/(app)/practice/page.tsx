'use client';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { useAppContext } from '@/lib/context/AppContext';

const industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'Marketing'];
const interviewTypes = ['Behavioral', 'Technical', 'General', 'Situational'];

const practiceFormSchema = z.object({
  jobRole: z.string().min(2, 'Job role is required.'),
  industry: z.string().min(1, 'Industry is required.'),
  experienceLevel: z.string().min(1, 'Experience level is required.'),
  numberOfQuestions: z.number().min(1).max(20),
  focusAreas: z.array(z.string()).optional(),
});

type PracticeFormValues = z.infer<typeof practiceFormSchema>;

export default function PracticePage() {
  const { createInterviewSession, isLoading } = useAppContext();
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<PracticeFormValues>({
    resolver: zodResolver(practiceFormSchema),
    defaultValues: {
      jobRole: 'Software Engineer',
      industry: 'Technology',
      experienceLevel: 'Entry-Level',
      numberOfQuestions: 5,
      focusAreas: [],
    },
  });

  const onSubmit = (data: PracticeFormValues) => {
    createInterviewSession(data);
  };
  
  const numQuestions = watch('numberOfQuestions');

  return (
    <div className="flex justify-center items-start pt-8">
      <Card className="w-full max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <BrainCircuit className="h-6 w-6" />
              Setup Your Mock Interview
            </CardTitle>
            <CardDescription>
              Customize your practice session to match the job you're applying for.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobRole">Job Role</Label>
                <Controller
                  name="jobRole"
                  control={control}
                  render={({ field }) => <Input id="jobRole" placeholder="e.g., Product Manager" {...field} />}
                />
                {errors.jobRole && <p className="text-sm text-destructive">{errors.jobRole.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Controller
                  name="industry"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="industry">
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map((ind) => (
                          <SelectItem key={ind} value={ind}>
                            {ind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                 {errors.industry && <p className="text-sm text-destructive">{errors.industry.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Controller
                  name="experienceLevel"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="experienceLevel">
                        <SelectValue placeholder="Select experience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Entry-Level">Entry-Level</SelectItem>
                        <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                        <SelectItem value="Senior-Level">Senior-Level</SelectItem>
                        <SelectItem value="Lead/Manager">Lead/Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.experienceLevel && <p className="text-sm text-destructive">{errors.experienceLevel.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfQuestions">Number of Questions: {numQuestions}</Label>
              <Controller
                name="numberOfQuestions"
                control={control}
                render={({ field }) => (
                  <Slider
                    id="numberOfQuestions"
                    min={1}
                    max={15}
                    step={1}
                    value={[field.value]}
                    onValueChange={(vals) => field.onChange(vals[0])}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>Custom Focus Areas (Optional)</Label>
              <div className="grid grid-cols-2 gap-4">
                {interviewTypes.map((type) => (
                  <Controller
                    key={type}
                    name="focusAreas"
                    control={control}
                    render={({ field }) => (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={type}
                          checked={field.value?.includes(type)}
                          onCheckedChange={(checked) => {
                            return checked
                              ? field.onChange([...(field.value || []), type])
                              : field.onChange(field.value?.filter((value) => value !== type));
                          }}
                        />
                        <Label htmlFor={type} className="font-normal">
                          {type}
                        </Label>
                      </div>
                    )}
                  />
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Your Interview...
                </>
              ) : (
                'Start Interview'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
