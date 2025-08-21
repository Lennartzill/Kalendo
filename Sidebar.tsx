import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Calendar, Share } from "lucide-react";
import type { Event, User } from "@shared/schema";

interface SidebarProps {
  onCreateEvent: () => void;
  onManageConnections: () => void;
}

const eventTypeColors = {
  school: "bg-primary",
  work: "bg-accent-orange",
  test: "bg-accent-purple",
  personal: "bg-accent-pink",
  leisure: "bg-secondary",
  family: "bg-accent-yellow",
};

const eventTypeLabels = {
  school: "Stundenplan",
  work: "Arbeit",
  test: "Tests & Prüfungen",
  personal: "Persönlich",
  leisure: "Freizeit",
  family: "Familie",
};

export function Sidebar({ onCreateEvent, onManageConnections }: SidebarProps) {
  const { user } = useAuth();

  const { data: events = [] } = useQuery({
    queryKey: ["/api/events"],
    retry: false,
  });

  const { data: sharedEvents = [] } = useQuery({
    queryKey: ["/api/events/shared"],
    retry: false,
  });

  const getEventCountByType = (type: string) => {
    return (events as Event[]).filter((event: Event) => event.eventType === type).length;
  };

  const getUserInitials = (user: User | null) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kalendo</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Dein persönlicher Planer</p>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={(user as User)?.profileImageUrl || undefined} alt="User Profile" />
            <AvatarFallback>{getUserInitials(user as User)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-gray-900 dark:text-white" data-testid="text-user-name">
              {(user as User)?.firstName && (user as User)?.lastName 
                ? `${(user as User).firstName} ${(user as User).lastName}`
                : (user as User)?.email || "Benutzer"
              }
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-300" data-testid="text-user-role">
              {(user as User)?.role === "teacher" ? "Lehrer" : 
               (user as User)?.role === "parent" ? "Elternteil" : "Student"}
            </p>
          </div>
        </div>
      </div>

      {/* Calendar Types */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Meine Kalender</h3>
          <div className="space-y-2">
            {Object.entries(eventTypeLabels).map(([type, label]) => (
              <div 
                key={type}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                data-testid={`calendar-type-${type}`}
              >
                <div className={`w-4 h-4 rounded ${eventTypeColors[type as keyof typeof eventTypeColors]}`}></div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{label}</span>
                <span className="ml-auto text-xs text-gray-500 dark:text-gray-400" data-testid={`event-count-${type}`}>
                  {getEventCountByType(type)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Shared Calendars */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Geteilte Kalender</h3>
          <div className="space-y-2">
            {(sharedEvents as Event[]).length > 0 ? (
              (sharedEvents as Event[]).slice(0, 5).map((event: Event) => (
                <div 
                  key={event.id}
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  data-testid={`shared-event-${event.id}`}
                >
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">?</AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-gray-700 dark:text-gray-200 truncate">{event.title}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                Keine geteilten Kalender
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Schnellaktionen</h3>
          <div className="space-y-2">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              onClick={onCreateEvent}
              data-testid="button-sidebar-create-event"
            >
              <Plus className="mr-2 h-4 w-4 text-gray-400" />
              Neuer Termin
            </Button>
            
            <Button 
              variant="ghost" 
              className="w-full justify-start text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              data-testid="button-import-schedule"
            >
              <Calendar className="mr-2 h-4 w-4 text-gray-400" />
              Stundenplan importieren
            </Button>
            
            <Button 
              variant="ghost" 
              className="w-full justify-start text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              onClick={onManageConnections}
              data-testid="button-sidebar-share-calendar"
            >
              <Share className="mr-2 h-4 w-4 text-gray-400" />
              Kalender teilen
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
