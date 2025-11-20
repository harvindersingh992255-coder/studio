
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { primaryNavLinks, secondaryNavLinks, utilityNavLinks } from '@/lib/nav-links';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, BrainCircuit } from 'lucide-react';
import { useAppContext } from '@/lib/context/AppContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useIsMobile } from '@/hooks/use-mobile';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const [isClient, setIsClient] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (pathname === '/') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full bg-background">
      {isClient ? (isMobile ? <MobileLayout>{children}</MobileLayout> : <DesktopLayout>{children}</DesktopLayout>) : null}
    </div>
  );
}

function DesktopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 flex-shrink-0 border-r bg-card flex flex-col p-4">
        <SidebarNav />
      </aside>
      <div className="flex-1">
        <main className="container mx-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
       <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-card px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-primary">
          <BrainCircuit />
          <span>AI Interview</span>
        </Link>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="outline">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-4 bg-card">
            <SidebarNav />
          </SheetContent>
        </Sheet>
      </header>
      <main className="flex-1 p-4 pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}

function SidebarNav() {
  const pathname = usePathname();
  const { user } = useAppContext();

  return (
    <>
      <div className="flex-grow">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl text-primary mb-6">
          <BrainCircuit className="w-7 h-7" />
          <span>AI Interview</span>
        </Link>
        <nav className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground px-2 pb-1">MENU</p>
          {primaryNavLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button
                variant={pathname === link.href ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-2"
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Button>
            </Link>
          ))}
          <p className="text-xs text-muted-foreground px-2 pt-4 pb-1">LIBRARY</p>
          {secondaryNavLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button
                variant={pathname.startsWith(link.href) ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-2"
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Button>
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto">
        <nav className="flex flex-col gap-1 mb-4">
          {utilityNavLinks.map((link) => (
             <Link key={link.href} href={link.href}>
             <Button
               variant={pathname.startsWith(link.href) ? 'secondary' : 'ghost'}
               className="w-full justify-start gap-2"
             >
               <link.icon className="w-4 h-4" />
               {link.label}
             </Button>
           </Link>
          ))}
        </nav>
        <Link href="/profile">
          <div className="border-t pt-4 group">
            <div className="flex items-center gap-3 p-2 rounded-lg group-hover:bg-secondary">
              <Avatar>
                <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-semibold text-sm">{user?.name}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const mobileNavLinks = [...primaryNavLinks, ...secondaryNavLinks].slice(0, 5);
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-card flex justify-around z-10">
      {mobileNavLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'flex flex-col items-center justify-center p-2 flex-1 text-muted-foreground hover:text-primary transition-colors',
            { 'text-primary bg-secondary/70': pathname === link.href }
          )}
        >
          <link.icon className="w-6 h-6 mb-1" />
          <span className="text-xs text-center">{link.label}</span>
        </Link>
      ))}
    </nav>
  );
}
