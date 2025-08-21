import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: Date | null;
}

const eventTypes = [
  { value: "school", label: "Stundenplan", color: "bg-primary" },
  { value: "work", label: "Arbeit", color: "bg-accent-orange" },
  { value: "test", label: "Test/Prüfung", color: "bg-accent-purple" },
  { value: "personal", label: "Persönlich", color: "bg-accent-pink" },
  { value: "leisure", label: "Freizeit", color: "bg-secondary" },
  { value: "family", label: "Familie", color: "bg-accent-yellow" },
];

export function EventModal({ isOpen, onClose, selectedDate }: EventModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventType: "",
    startDate: "",
    startTime: "",
    endTime: "",
    location: "",
    isRecurring: false,
    recurringPattern: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (selectedDate && isOpen) {
      setFormData(prev => ({
        ...prev,
        startDate: format(selectedDate, "yyyy-MM-dd"),
      }));
    }
  }, [selectedDate, isOpen]);

  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const startDateTime = new Date(`${eventData.startDate}T${eventData.startTime || "00:00"}`);
      const endDateTime = eventData.endTime 
        ? new Date(`${eventData.startDate}T${eventData.endTime}`)
        : undefined;

      const payload = {
        title: eventData.title,
        description: eventData.description || undefined,
        eventType: eventData.eventType,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime?.toISOString(),
        location: eventData.location || undefined,
        isRecurring: eventData.isRecurring,
        recurringPattern: eventData.isRecurring ? eventData.recurringPattern : undefined,
      };

      await apiRequest("POST", "/api/events", payload);
    },
    onSuccess: () => {
      toast({
        title: "Termin erstellt",
        description: "Dein neuer Termin wurde erfolgreich erstellt.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      onClose();
      resetForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Fehler",
        description: "Der Termin konnte nicht erstellt werden. Bitte versuche es erneut.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      eventType: "",
      startDate: "",
      startTime: "",
      endTime: "",
      location: "",
      isRecurring: false,
      recurringPattern: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.eventType || !formData.startDate) {
      toast({
        title: "Fehlende Angaben",
        description: "Bitte fülle alle erforderlichen Felder aus.",
        variant: "destructive",
      });
      return;
    }

    createEventMutation.mutate(formData);
  };

  const handleClose = () => {
    if (!createEventMutation.isPending) {
      onClose();
      resetForm();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] dark:bg-gray-800 dark:text-white" data-testid="event-modal">
        <DialogHeader>
          <DialogTitle className="dark:text-white">Neuen Termin erstellen</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title" className="dark:text-gray-200">Titel *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="z.B. Matheklausur"
              required
              data-testid="input-title"
            />
          </div>

          <div>
            <Label htmlFor="eventType" className="dark:text-gray-200">Kategorie *</Label>
            <Select 
              value={formData.eventType} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, eventType: value }))}
            >
              <SelectTrigger data-testid="select-event-type">
                <SelectValue placeholder="Wähle eine Kategorie" />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded ${type.color}`}></div>
                      <span>{type.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="startDate" className="dark:text-gray-200">Datum *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                required
                data-testid="input-start-date"
              />
            </div>
            <div>
              <Label htmlFor="startTime" className="dark:text-gray-200">Von</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                data-testid="input-start-time"
              />
            </div>
            <div>
              <Label htmlFor="endTime" className="dark:text-gray-200">Bis</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                data-testid="input-end-time"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="location" className="dark:text-gray-200">Ort</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="z.B. Raum 204"
              data-testid="input-location"
            />
          </div>

          <div>
            <Label htmlFor="description" className="dark:text-gray-200">Beschreibung</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Zusätzliche Details..."
              rows={3}
              data-testid="textarea-description"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isRecurring"
                checked={formData.isRecurring}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, isRecurring: checked as boolean }))
                }
                data-testid="checkbox-recurring"
              />
              <Label htmlFor="isRecurring" className="dark:text-gray-200">Wiederkehrender Termin</Label>
            </div>

            {formData.isRecurring && (
              <div>
                <Label htmlFor="recurringPattern" className="dark:text-gray-200">Wiederholung</Label>
                <Select 
                  value={formData.recurringPattern} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, recurringPattern: value }))}
                >
                  <SelectTrigger data-testid="select-recurring-pattern">
                    <SelectValue placeholder="Wähle Wiederholung" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Täglich</SelectItem>
                    <SelectItem value="weekly">Wöchentlich</SelectItem>
                    <SelectItem value="monthly">Monatlich</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={createEventMutation.isPending}
              data-testid="button-cancel"
            >
              Abbrechen
            </Button>
            <Button 
              type="submit" 
              className="bg-primary hover:bg-blue-600"
              disabled={createEventMutation.isPending}
              data-testid="button-create"
            >
              {createEventMutation.isPending ? "Erstelle..." : "Erstellen"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
