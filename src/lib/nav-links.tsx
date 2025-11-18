import {
  BarChart3,
  BookOpen,
  Bot,
  BrainCircuit,
  ClipboardCheck,
  HelpCircle,
  History,
  Home,
  LogOut,
  Settings,
  User,
  Zap,
} from 'lucide-react';

export const primaryNavLinks = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/practice', label: 'Practice', icon: BrainCircuit },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/resources', label: 'Resources', icon: BookOpen },
];

export const secondaryNavLinks = [
  { href: '/history', label: 'Interview History', icon: History },
  { href: '/questions', label: 'Question Bank', icon: Bot },
];

export const utilityNavLinks = [
  { href: '/pricing', label: 'Upgrade', icon: Zap },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/help', label: 'Help & Support', icon: HelpCircle },
  { href: '/login', label: 'Logout', icon: LogOut },
];
