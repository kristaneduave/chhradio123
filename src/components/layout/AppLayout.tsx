import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AppSidebar } from "./AppSidebar";
import { MobileNav } from "./MobileNav";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  headerActions?: ReactNode;
  customHeader?: ReactNode;
  noPadding?: boolean;
}

export function AppLayout({ 
  children, 
  title, 
  description, 
  headerActions,
  customHeader,
  noPadding = false 
}: AppLayoutProps) {
  const { user, isLoading } = useAuth();
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <SidebarProvider>
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden sm:block">
        <AppSidebar />
      </div>
      <SidebarInset className="flex flex-col">
        <header className="flex h-14 sm:h-16 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
          {/* Only show sidebar trigger on desktop */}
          <SidebarTrigger className="-ml-1 hidden sm:flex" />
          {customHeader ? (
            <div className="flex-1 min-w-0">
              {customHeader}
            </div>
          ) : (title || description) ? (
            <>
              <Separator orientation="vertical" className="mr-2 h-4 hidden sm:block" />
              <div className="flex flex-col min-w-0 flex-1">
                {title && (
                  <h1 className="text-base sm:text-lg font-semibold truncate">
                    {title}
                  </h1>
                )}
                {description && (
                  <p className="text-xs sm:text-sm text-muted-foreground truncate hidden sm:block">
                    {description}
                  </p>
                )}
              </div>
              {headerActions && (
                <div className="shrink-0">
                  {headerActions}
                </div>
              )}
            </>
          ) : null}
        </header>
        <main className={`flex-1 overflow-auto ${noPadding ? '' : 'p-3 sm:p-4 md:p-6'} ${isMobile ? 'pb-mobile-nav' : ''}`}>
          {children}
        </main>
      </SidebarInset>
      {/* Mobile bottom navigation */}
      <MobileNav />
    </SidebarProvider>
  );
}
