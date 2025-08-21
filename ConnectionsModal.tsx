import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { UserPlus, Check, X, Users } from "lucide-react";
import type { Connection } from "@shared/schema";

interface ConnectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConnectionsModal({ isOpen, onClose }: ConnectionsModalProps) {
  const [newConnectionData, setNewConnectionData] = useState({
    email: "",
    connectionType: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: connections = [], isLoading } = useQuery({
    queryKey: ["/api/connections"],
    retry: false,
    enabled: isOpen,
  });

  const createConnectionMutation = useMutation({
    mutationFn: async (connectionData: any) => {
      // In a real app, we'd need to find the user by email first
      // For now, we'll simulate this by using the email as targetId
      await apiRequest("POST", "/api/connections", {
        targetId: connectionData.email, // This would be the actual user ID
        connectionType: connectionData.connectionType,
      });
    },
    onSuccess: () => {
      toast({
        title: "Verbindungsanfrage gesendet",
        description: "Die Verbindungsanfrage wurde erfolgreich gesendet.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      setNewConnectionData({ email: "", connectionType: "" });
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
        description: "Die Verbindungsanfrage konnte nicht gesendet werden.",
        variant: "destructive",
      });
    },
  });

  const updateConnectionMutation = useMutation({
    mutationFn: async ({ connectionId, status }: { connectionId: string; status: string }) => {
      await apiRequest("PUT", `/api/connections/${connectionId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Verbindung aktualisiert",
        description: "Der Status der Verbindung wurde erfolgreich aktualisiert.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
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
        description: "Der Verbindungsstatus konnte nicht aktualisiert werden.",
        variant: "destructive",
      });
    },
  });

  const handleCreateConnection = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newConnectionData.email || !newConnectionData.connectionType) {
      toast({
        title: "Fehlende Angaben",
        description: "Bitte fülle alle Felder aus.",
        variant: "destructive",
      });
      return;
    }

    createConnectionMutation.mutate(newConnectionData);
  };

  const handleConnectionAction = (connectionId: string, status: string) => {
    updateConnectionMutation.mutate({ connectionId, status });
  };

  const getConnectionTypeLabel = (type: string) => {
    switch (type) {
      case "teacher": return "Lehrer";
      case "parent": return "Elternteil";
      case "friend": return "Freund";
      default: return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-green-100 text-green-800">Verbunden</Badge>;
      case "pending":
        return <Badge variant="outline">Ausstehend</Badge>;
      case "rejected":
        return <Badge variant="destructive">Abgelehnt</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingConnections = (connections as Connection[]).filter((conn: Connection) => conn.status === "pending");
  const acceptedConnections = (connections as Connection[]).filter((conn: Connection) => conn.status === "accepted");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] dark:bg-gray-800 dark:text-white" data-testid="connections-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 dark:text-white">
            <Users className="h-5 w-5" />
            <span>Verbindungen verwalten</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="connections" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="connections">Meine Verbindungen</TabsTrigger>
            <TabsTrigger value="add">Neue Verbindung</TabsTrigger>
          </TabsList>

          <TabsContent value="connections" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-600">Lade Verbindungen...</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {/* Pending Requests */}
                {pendingConnections.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Ausstehende Anfragen</h4>
                    <div className="space-y-2">
                      {pendingConnections.map((connection: Connection) => (
                        <Card key={connection.id} className="p-3 dark:bg-gray-700 dark:border-gray-600">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback>?</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium dark:text-white">{connection.targetId}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-300">
                                  {getConnectionTypeLabel(connection.connectionType)}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleConnectionAction(connection.id, "accepted")}
                                disabled={updateConnectionMutation.isPending}
                                data-testid={`button-accept-${connection.id}`}
                              >
                                <Check className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleConnectionAction(connection.id, "rejected")}
                                disabled={updateConnectionMutation.isPending}
                                data-testid={`button-reject-${connection.id}`}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Accepted Connections */}
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Verbundene Personen</h4>
                  {acceptedConnections.length > 0 ? (
                    <div className="space-y-2">
                      {acceptedConnections.map((connection: Connection) => (
                        <Card key={connection.id} className="p-3" data-testid={`connection-${connection.id}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback>?</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{connection.targetId}</p>
                                <p className="text-xs text-gray-500">
                                  {getConnectionTypeLabel(connection.connectionType)}
                                </p>
                              </div>
                            </div>
                            {getStatusBadge(connection.status)}
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-4">
                      Noch keine Verbindungen vorhanden
                    </p>
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="add" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Neue Verbindung hinzufügen</CardTitle>
                <CardDescription>
                  Verbinde dich mit Lehrern, Eltern oder Freunden um Kalender zu teilen.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateConnection} className="space-y-4">
                  <div>
                    <Label htmlFor="email">E-Mail Adresse</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newConnectionData.email}
                      onChange={(e) => setNewConnectionData(prev => ({ 
                        ...prev, 
                        email: e.target.value 
                      }))}
                      placeholder="person@example.com"
                      required
                      data-testid="input-connection-email"
                    />
                  </div>

                  <div>
                    <Label htmlFor="connectionType">Beziehung</Label>
                    <Select 
                      value={newConnectionData.connectionType} 
                      onValueChange={(value) => setNewConnectionData(prev => ({ 
                        ...prev, 
                        connectionType: value 
                      }))}
                    >
                      <SelectTrigger data-testid="select-connection-type">
                        <SelectValue placeholder="Wähle die Beziehung" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="teacher">Lehrer</SelectItem>
                        <SelectItem value="parent">Elternteil</SelectItem>
                        <SelectItem value="friend">Freund</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-primary hover:bg-blue-600"
                    disabled={createConnectionMutation.isPending}
                    data-testid="button-send-request"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    {createConnectionMutation.isPending ? "Sende..." : "Anfrage senden"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
