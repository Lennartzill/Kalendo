import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/calendar/Calendar";
import { Sidebar } from "@/components/calendar/Sidebar";
import { useState } from "react";
import { EventModal } from "@/components/calendar/EventModal";
import { ConnectionsModal } from "@/components/connections/ConnectionsModal";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu, X, Plus, Users, Settings } from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const isMobile = useIsMobile();
  const [showEventModal, setShowEventModal] = useState(false);
  const [showConnectionsModal, setShowConnectionsModal] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Nicht angemeldet",
        description: "Du wirst zur Anmeldung weitergeleitet...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Lade Kalender...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <Sidebar 
            onCreateEvent={() => setShowEventModal(true)}
            onManageConnections={() => setShowConnectionsModal(true)}
          />
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobile && showMobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setShowMobileSidebar(false)} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-gray-800">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMobileSidebar(false)}
                className="text-white"
                data-testid="button-close-sidebar"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            <Sidebar 
              onCreateEvent={() => {
                setShowEventModal(true);
                setShowMobileSidebar(false);
              }}
              onManageConnections={() => {
                setShowConnectionsModal(true);
                setShowMobileSidebar(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {isMobile && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMobileSidebar(true)}
                  data-testid="button-menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              )}
              <h1 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Kalendo</h1>
            </div>

            <div className="flex items-center space-x-2 lg:space-x-3">
              <Button
                onClick={() => setShowEventModal(true)}
                className="bg-primary hover:bg-blue-600"
                size={isMobile ? "sm" : "default"}
                data-testid="button-create-event"
              >
                <Plus className="h-4 w-4 mr-1 lg:mr-2" />
                {!isMobile ? "Neuer Termin" : "Neu"}
              </Button>
              
              <Button
                variant="outline"
                onClick={() => setShowConnectionsModal(true)}
                size={isMobile ? "sm" : "default"}
                data-testid="button-connections"
              >
                <Users className="h-4 w-4 mr-1 lg:mr-2" />
                {!isMobile ? "Kontakte" : ""}
              </Button>

              <ThemeToggle />

              <Button
                variant="ghost"
                onClick={() => window.location.href = "/api/logout"}
                size={isMobile ? "sm" : "default"}
                data-testid="button-logout"
              >
                <Settings className="h-4 w-4 mr-1 lg:mr-2" />
                {!isMobile ? "Abmelden" : ""}
              </Button>
            </div>
          </div>
        </header>

        {/* Calendar */}
        <main className="flex-1 overflow-auto">
          <Calendar 
            onDateSelect={setSelectedDate}
            onCreateEvent={() => setShowEventModal(true)}
          />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2 lg:hidden">
          <div className="flex justify-around">
            <Button variant="ghost" size="sm" className="flex flex-col items-center">
              <Menu className="h-5 w-5 mb-1" />
              <span className="text-xs">Kalender</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex flex-col items-center"
              onClick={() => setShowEventModal(true)}
              data-testid="button-mobile-create"
            >
              <Plus className="h-5 w-5 mb-1" />
              <span className="text-xs">Erstellen</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex flex-col items-center"
              onClick={() => setShowConnectionsModal(true)}
              data-testid="button-mobile-connections"
            >
              <Users className="h-5 w-5 mb-1" />
              <span className="text-xs">Kontakte</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex flex-col items-center"
              onClick={() => window.location.href = "/api/logout"}
              data-testid="button-mobile-logout"
            >
              <Settings className="h-5 w-5 mb-1" />
              <span className="text-xs">Mehr</span>
            </Button>
          </div>
        </div>
      )}

      {/* Modals */}
      <EventModal 
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setSelectedDate(null);
        }}
        selectedDate={selectedDate}
      />

      <ConnectionsModal 
        isOpen={showConnectionsModal}
        onClose={() => setShowConnectionsModal(false)}
      />
    </div>
  );
}
