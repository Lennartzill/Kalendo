import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths, startOfDay, addWeeks, subWeeks } from "date-fns";
import { de } from "date-fns/locale";
import type { Event } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";

type CalendarView = "month" | "week" | "day";

interface CalendarProps {
  onDateSelect: (date: Date) => void;
  onCreateEvent: () => void;
}

const eventTypeColors = {
  school: "bg-primary text-white",
  work: "bg-accent-orange text-white",
  test: "bg-accent-purple text-white", 
  personal: "bg-accent-pink text-white",
  leisure: "bg-secondary text-white",
  family: "bg-accent-yellow text-white",
};

export function Calendar({ onDateSelect, onCreateEvent }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState<CalendarView>("month");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const getCalendarBounds = () => {
    switch (calendarView) {
      case "month": {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        return {
          start: startOfWeek(monthStart, { weekStartsOn: 1 }),
          end: endOfWeek(monthEnd, { weekStartsOn: 1 })
        };
      }
      case "week": {
        return {
          start: startOfWeek(currentDate, { weekStartsOn: 1 }),
          end: endOfWeek(currentDate, { weekStartsOn: 1 })
        };
      }
      case "day": {
        const dayStart = startOfDay(currentDate);
        return {
          start: dayStart,
          end: dayStart
        };
      }
    }
  };

  const { start: calendarStart, end: calendarEnd } = getCalendarBounds();

  const { data: events = [], isLoading, error } = useQuery({
    queryKey: ["/api/events", { 
      start: calendarStart.toISOString(), 
      end: calendarEnd.toISOString() 
    }],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Nicht angemeldet",
        description: "Du wirst zur Anmeldung weitergeleitet...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const getDayEvents = (date: Date) => {
    return (events as Event[]).filter((event: Event) => 
      isSameDay(new Date(event.startDate), date)
    );
  };

  const generateCalendarDays = () => {
    const days = [];
    let day = calendarStart;

    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  const handlePrevious = () => {
    switch (calendarView) {
      case "month":
        setCurrentDate(subMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(subWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(addDays(currentDate, -1));
        break;
    }
  };

  const handleNext = () => {
    switch (calendarView) {
      case "month":
        setCurrentDate(addMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(addWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(addDays(currentDate, 1));
        break;
    }
  };

  const getDateRangeLabel = () => {
    switch (calendarView) {
      case "month":
        return format(currentDate, "MMMM yyyy", { locale: de });
      case "week": {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        return `${format(weekStart, "d. MMM", { locale: de })} - ${format(weekEnd, "d. MMM yyyy", { locale: de })}`;
      }
      case "day":
        return format(currentDate, "EEEE, d. MMMM yyyy", { locale: de });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded mb-4"></div>
            <div className="grid grid-cols-7 gap-4">
              {Array.from({ length: 35 }).map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 pb-20 lg:pb-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        {/* Calendar Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className={`px-3 py-1 text-sm font-medium rounded ${
                  calendarView === "month" 
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
                onClick={() => setCalendarView("month")}
                data-testid="button-month-view"
              >
                Monat
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className={`px-3 py-1 text-sm font-medium rounded ${
                  calendarView === "week" 
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
                onClick={() => setCalendarView("week")}
                data-testid="button-week-view"
              >
                Woche
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className={`px-3 py-1 text-sm font-medium rounded ${
                  calendarView === "day" 
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
                onClick={() => setCalendarView("day")}
                data-testid="button-day-view"
              >
                Tag
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrevious}
                data-testid="button-previous"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-lg lg:text-xl font-semibold text-gray-900 dark:text-white min-w-[200px] text-center">
                {getDateRangeLabel()}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNext}
                data-testid="button-next"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Button 
            onClick={onCreateEvent}
            className="bg-primary hover:bg-blue-600 hidden lg:flex"
            data-testid="button-header-create-event"
          >
            <span className="mr-2">+</span>Neuer Termin
          </Button>
        </div>

        {/* Calendar Content */}
        {calendarView === "month" && (
          <>
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
              {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((day) => (
                <div key={day} className="p-3 lg:p-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day, index) => {
                const dayEvents = getDayEvents(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={index}
                    className={`
                      border-r border-b border-gray-100 dark:border-gray-700 p-2 lg:p-3 h-24 lg:h-32 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700
                      ${!isCurrentMonth ? "bg-gray-50 dark:bg-gray-800" : ""}
                      ${isToday ? "bg-blue-50 dark:bg-blue-900/20 ring-2 ring-primary" : ""}
                    `}
                    onClick={() => onDateSelect(day)}
                    data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                  >
                    <div className="flex justify-between items-start mb-1 lg:mb-2">
                      <span 
                        className={`
                          text-sm font-medium
                          ${!isCurrentMonth ? "text-gray-400 dark:text-gray-600" : "text-gray-900 dark:text-white"}
                          ${isToday ? "text-primary font-bold" : ""}
                        `}
                      >
                        {format(day, "d")}
                      </span>
                      {isToday && (
                        <span className="text-xs text-primary font-medium hidden lg:block">
                          Heute
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((event: Event, eventIndex: number) => (
                        <div
                          key={event.id}
                          className={`
                            text-xs px-1 lg:px-2 py-1 rounded cursor-pointer hover:opacity-80 truncate
                            ${eventTypeColors[event.eventType] || "bg-gray-500 text-white"}
                          `}
                          onClick={(e) => {
                            e.stopPropagation();
                            // TODO: Open event details modal
                          }}
                          data-testid={`event-${event.id}`}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-gray-500 px-1 lg:px-2">
                          +{dayEvents.length - 2} mehr
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Week View */}
        {calendarView === "week" && (
          <>
            {/* Weekday Headers */}
            <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
              <div className="p-3 lg:p-4"></div>
              {Array.from({ length: 7 }, (_, i) => {
                const day = addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), i);
                const isToday = isSameDay(day, new Date());
                return (
                  <div key={i} className="p-3 lg:p-4 text-center">
                    <div className={`text-sm font-semibold ${isToday ? "text-primary" : "text-gray-700 dark:text-gray-300"}`}>
                      {format(day, "EEE", { locale: de })}
                    </div>
                    <div className={`text-lg font-bold ${isToday ? "text-primary bg-primary/10 rounded-full w-8 h-8 flex items-center justify-center mx-auto" : "text-gray-900 dark:text-white"}`}>
                      {format(day, "d")}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Week Grid */}
            <div className="grid grid-cols-8 min-h-[500px]">
              {/* Time slots */}
              <div className="border-r border-gray-200 dark:border-gray-700">
                {Array.from({ length: 24 }, (_, hour) => (
                  <div key={hour} className="h-12 border-b border-gray-100 dark:border-gray-700 p-2 text-xs text-gray-500 dark:text-gray-400">
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                ))}
              </div>
              
              {/* Days */}
              {Array.from({ length: 7 }, (_, i) => {
                const day = addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), i);
                const dayEvents = getDayEvents(day);
                
                return (
                  <div key={i} className="border-r border-gray-200 dark:border-gray-700 relative">
                    {Array.from({ length: 24 }, (_, hour) => (
                      <div key={hour} className="h-12 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                           onClick={() => onDateSelect(day)}>
                      </div>
                    ))}
                    
                    {/* Events */}
                    {dayEvents.map((event: Event) => {
                      const eventHour = new Date(event.startDate).getHours();
                      return (
                        <div
                          key={event.id}
                          className={`absolute left-1 right-1 p-1 rounded text-xs cursor-pointer hover:opacity-80 ${eventTypeColors[event.eventType] || "bg-gray-500 text-white"}`}
                          style={{ top: `${eventHour * 48}px`, height: '46px' }}
                          onClick={() => {/* TODO: Open event details modal */}}
                          data-testid={`event-${event.id}`}
                        >
                          <div className="font-medium truncate">{event.title}</div>
                          <div className="text-xs opacity-90">{format(new Date(event.startDate), "HH:mm")}</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Day View */}
        {calendarView === "day" && (
          <>
            {/* Day Header */}
            <div className="border-b border-gray-200 dark:border-gray-700 p-4">
              <div className="text-center">
                <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {format(currentDate, "EEEE", { locale: de })}
                </div>
                <div className={`text-2xl font-bold ${isSameDay(currentDate, new Date()) ? "text-primary" : "text-gray-900 dark:text-white"}`}>
                  {format(currentDate, "d")}
                </div>
              </div>
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-2 min-h-[500px]">
              {/* Time slots */}
              <div className="border-r border-gray-200 dark:border-gray-700">
                {Array.from({ length: 24 }, (_, hour) => (
                  <div key={hour} className="h-16 border-b border-gray-100 dark:border-gray-700 p-3 text-sm text-gray-500 dark:text-gray-400">
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                ))}
              </div>
              
              {/* Events */}
              <div className="relative">
                {Array.from({ length: 24 }, (_, hour) => (
                  <div key={hour} className="h-16 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                       onClick={() => onDateSelect(currentDate)}>
                  </div>
                ))}
                
                {getDayEvents(currentDate).map((event: Event) => {
                  const eventHour = new Date(event.startDate).getHours();
                  const eventDuration = event.endDate 
                    ? (new Date(event.endDate).getTime() - new Date(event.startDate).getTime()) / (1000 * 60 * 60)
                    : 1;
                  
                  return (
                    <div
                      key={event.id}
                      className={`absolute left-2 right-2 p-2 rounded cursor-pointer hover:opacity-80 ${eventTypeColors[event.eventType] || "bg-gray-500 text-white"}`}
                      style={{ top: `${eventHour * 64}px`, height: `${Math.max(eventDuration * 64, 60)}px` }}
                      onClick={() => {/* TODO: Open event details modal */}}
                      data-testid={`event-${event.id}`}
                    >
                      <div className="font-medium">{event.title}</div>
                      <div className="text-sm opacity-90">
                        {format(new Date(event.startDate), "HH:mm")}
                        {event.endDate && ` - ${format(new Date(event.endDate), "HH:mm")}`}
                      </div>
                      {event.location && (
                        <div className="text-xs opacity-80 mt-1">{event.location}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Upcoming Events Section */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Anstehende Termine</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(events as Event[])
            .filter((event: Event) => new Date(event.startDate) >= new Date())
            .sort((a: Event, b: Event) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
            .slice(0, 6)
            .map((event: Event) => (
              <div
                key={event.id}
                className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow cursor-pointer"
                data-testid={`upcoming-event-${event.id}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${eventTypeColors[event.eventType]?.split(" ")[0] || "bg-gray-500"}`}></div>
                    <span className="font-medium text-gray-900 dark:text-white truncate">{event.title}</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {format(new Date(event.startDate), "d. MMM", { locale: de })}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {format(new Date(event.startDate), "HH:mm", { locale: de })}
                  {event.endDate && ` - ${format(new Date(event.endDate), "HH:mm", { locale: de })}`}
                </p>
                {event.location && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{event.location}</p>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
