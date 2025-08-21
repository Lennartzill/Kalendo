import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertEventSchema, insertConnectionSchema, insertEventShareSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Event routes
  app.post('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventData = insertEventSchema.parse({
        ...req.body,
        createdBy: userId,
      });

      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(400).json({ message: "Failed to create event" });
    }
  });

  app.get('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { start, end } = req.query;

      if (start && end) {
        const startDate = new Date(start as string);
        const endDate = new Date(end as string);
        const events = await storage.getEventsInRange(userId, startDate, endDate);
        res.json(events);
      } else {
        const events = await storage.getEventsByUser(userId);
        res.json(events);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.put('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const eventId = req.params.id;
      const updates = insertEventSchema.partial().parse(req.body);

      const event = await storage.updateEvent(eventId, updates);
      res.json(event);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(400).json({ message: "Failed to update event" });
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const eventId = req.params.id;
      await storage.deleteEvent(eventId);
      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Connection routes
  app.post('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const connectionData = insertConnectionSchema.parse({
        ...req.body,
        requesterId: userId,
      });

      const connection = await storage.createConnection(connectionData);
      res.json(connection);
    } catch (error) {
      console.error("Error creating connection:", error);
      res.status(400).json({ message: "Failed to create connection" });
    }
  });

  app.get('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const connections = await storage.getConnectionsByUser(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching connections:", error);
      res.status(500).json({ message: "Failed to fetch connections" });
    }
  });

  app.put('/api/connections/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const connectionId = req.params.id;
      const { status } = z.object({ status: z.string() }).parse(req.body);

      const connection = await storage.updateConnectionStatus(connectionId, status);
      res.json(connection);
    } catch (error) {
      console.error("Error updating connection status:", error);
      res.status(400).json({ message: "Failed to update connection status" });
    }
  });

  // Event sharing routes
  app.post('/api/events/:id/share', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = req.params.id;
      const { sharedWith, canEdit } = z.object({
        sharedWith: z.string(),
        canEdit: z.boolean().optional(),
      }).parse(req.body);

      const shareData = insertEventShareSchema.parse({
        eventId,
        sharedWith,
        sharedBy: userId,
        canEdit: canEdit || false,
      });

      const share = await storage.shareEvent(shareData);
      res.json(share);
    } catch (error) {
      console.error("Error sharing event:", error);
      res.status(400).json({ message: "Failed to share event" });
    }
  });

  app.get('/api/events/shared', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sharedEvents = await storage.getSharedEvents(userId);
      res.json(sharedEvents);
    } catch (error) {
      console.error("Error fetching shared events:", error);
      res.status(500).json({ message: "Failed to fetch shared events" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
