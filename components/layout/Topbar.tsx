'use client';

import { Menu, UserCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';

export function Topbar({ setMobileOpen }: { setMobileOpen: (open: boolean) => void }) {
  const { user } = useAuth();

  return (
    <div className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-white/5 bg-surface-100/50 backdrop-blur-md px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <button
        type="button"
        className="-m-2.5 p-2.5 text-muted-foreground md:hidden hover:text-foreground transition-colors"
        onClick={() => setMobileOpen(true)}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Separator */}
      <div className="h-6 w-px bg-white/10 md:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 items-center">
          {/* Optional: Add global search here later */}
        </div>
        
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <div className="flex items-center gap-x-3 bg-surface-200/50 py-1.5 px-3 rounded-full border border-white/5">
            <UserCircle className="h-6 w-6 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-none text-foreground hidden sm:block">
                {user?.name || 'User'}
              </span>
              {user?.role === 'admin' && (
                <Badge variant="info" className="scale-75 origin-left -mt-1 hidden sm:block">Admin</Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
