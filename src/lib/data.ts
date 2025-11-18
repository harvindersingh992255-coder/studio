import type { Tip, InterviewSession } from '@/lib/types';

export const tipsAndResources: Tip[] = [
  {
    id: '1',
    title: 'Master the STAR Method for Behavioral Questions',
    category: 'Behavioral',
    author: 'Jane Doe, Career Coach',
    published: '2024-05-15',
    content:
      'The STAR method is a structured manner of responding to a behavioral-based interview question by discussing the specific situation, task, action, and result of the situation you are describing.',
  },
  {
    id: '2',
    title: 'Cracking the Technical Interview: Data Structures',
    category: 'Technical',
    author: 'John Smith, Senior Engineer',
    published: '2024-05-10',
    content:
      'A deep understanding of data structures like arrays, linked lists, trees, and graphs is crucial for any software engineering role. Practice implementing and analyzing them.',
  },
  {
    id: '3',
    title: 'Top 5 Common Interview Mistakes to Avoid',
    category: 'General',
    author: 'SkillUp Team',
    published: '2024-05-01',
    content: 'Avoid these common pitfalls: not researching the company, talking too much, not asking questions, poor body language, and being unprepared to discuss salary.',
  },
    {
    id: '4',
    title: 'How to Research a Company Before Your Interview',
    category: 'Preparation',
    author: 'Emily White, HR Specialist',
    published: '2024-04-28',
    content: 'Go beyond the company\'s homepage. Look at their recent press releases, social media presence, and understand their competitors. This shows genuine interest.'
  },
  {
    id: '5',
    title: 'Body Language: The Unspoken Conversation',
    category: 'General',
    author: 'Dr. Alan Grant',
    published: '2024-04-22',
    content: 'Maintain eye contact, offer a firm handshake, sit up straight, and use gestures to emphasize your points. Your non-verbal cues speak volumes.'
  }
];

export const sampleHistory: InterviewSession[] = [
  {
    id: 'session-123',
    jobRole: 'Frontend Developer',
    industry: 'Tech',
    experienceLevel: 'Entry-Level',
    date: new Date('2024-05-20T10:00:00Z').getTime(),
    overallScore: 82,
    questions: [
      { question: 'Tell me about a challenging project you worked on.' },
      { question: 'How do you handle state in a large React application?' }
    ]
  },
  {
    id: 'session-124',
    jobRole: 'Product Manager',
    industry: 'E-commerce',
    experienceLevel: 'Mid-Level',
    date: new Date('2024-05-18T14:30:00Z').getTime(),
    overallScore: 75,
    questions: [
      { question: 'How would you prioritize features for a new product?' },
      { question: 'Describe a time you had to deal with a difficult stakeholder.' }
    ]
  },
    {
    id: 'session-125',
    jobRole: 'UX/UI Designer',
    industry: 'SaaS',
    experienceLevel: 'Entry-Level',
    date: new Date('2024-05-15T09:00:00Z').getTime(),
    overallScore: 91,
    questions: [
      { question: 'Walk me through your design process.' },
      { question: 'How do you incorporate user feedback into your designs?' }
    ]
  },
];
