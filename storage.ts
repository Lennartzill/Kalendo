import {
  users,
  events,
  connections,
  eventShares,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type Connection,
  type InsertConnection,
  type EventShare,
  type InsertEventShare,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Event operations
  createEvent(event: InsertEvent): Promise<Event>;
  getEventsByUser(userId: string): Promise<Event[]>;
  getEventsInRange(userId: string, startDate: Date, endDate: Date): Promise<Event[]>;
  updateEvent(eventId: string, updates: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(eventId: string): Promise<void>;
  
  // Connection operations
  createConnection(connection: InsertConnection): Promise<Connection>;
  getConnectionsByUser(userId: string): Promise<Connection[]>;
  updateConnectionStatus(connectionId: string, status: string): Promise<Connection>;
  getAcceptedConnections(userId: string): Promise<Connection[]>;
  
  // Event sharing operations
  shareEvent(share: InsertEventShare): Promise<EventShare>;
  getSharedEvents(userId: string): Promise<Event[]>;
  getEventShares(eventId: string): Promise<EventShare[]>;
  removeEventShare(shareId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Event operations
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async getEventsByUser(userId: string): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.createdBy, userId))
      .orderBy(desc(events.startDate));
  }

  async getEventsInRange(userId: string, startDate: Date, endDate: Date): Promise<Event[]> {
    // Get user's own events and shared events
    const ownEvents = await db
      .select()
      .from(events)
      .where(
        and(
          eq(events.createdBy, userId),
          gte(events.startDate, startDate),
          lte(events.startDate, endDate)
        )
      );

    const sharedEvents = await db
      .select({
        id: events.id,
        title: events.title,
        description: events.description,
        startDate: events.startDate,
        endDate: events.endDate,
        eventType: events.eventType,
        location: events.location,
        isRecurring: events.isRecurring,
        recurringPattern: events.recurringPattern,
        createdBy: events.createdBy,
        createdAt: events.createdAt,
        updatedAt: events.updatedAt,
      })
      .from(events)
      .innerJoin(eventShares, eq(events.id, eventShares.eventId))
      .where(
        and(
          eq(eventShares.sharedWith, userId),
          gte(events.startDate, startDate),
          lte(events.startDate, endDate)
        )
      );

    return [...ownEvents, ...sharedEvents];
  }

  async updateEvent(eventId: string, updates: Partial<InsertEvent>): Promise<Event> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(events.id, eventId))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(eventId: string): Promise<void> {
    await db.delete(events).where(eq(events.id, eventId));
  }

  // Connection operations
  async createConnection(connection: InsertConnection): Promise<Connection> {
    const [newConnection] = await db.insert(connections).values(connection).returning();
    return newConnection;
  }

  async getConnectionsByUser(userId: string): Promise<Connection[]> {
    return await db
      .select()
      .from(connections)
      .where(
        or(
          eq(connections.requesterId, userId),
          eq(connections.targetId, userId)
        )
      )
      .orderBy(desc(connections.createdAt));
  }

  async updateConnectionStatus(connectionId: string, status: string): Promise<Connection> {
    const [updatedConnection] = await db
      .update(connections)
      .set({ status, updatedAt: new Date() })
      .where(eq(connections.id, connectionId))
      .returning();
    return updatedConnection;
  }

  async getAcceptedConnections(userId: string): Promise<Connection[]> {
    return await db
      .select()
      .from(connections)
      .where(
        and(
          or(
            eq(connections.requesterId, userId),
            eq(connections.targetId, userId)
          ),
          eq(connections.status, "accepted")
        )
      );
  }

  // Event sharing operations
  async shareEvent(share: InsertEventShare): Promise<EventShare> {
    const [newShare] = await db.insert(eventShares).values(share).returning();
    return newShare;
  }

  async getSharedEvents(userId: string): Promise<Event[]> {
    return await db
      .select({
        id: events.id,
        title: events.title,
        description: events.description,
        startDate: events.startDate,
        endDate: events.endDate,
        eventType: events.eventType,
        location: events.location,
        isRecurring: events.isRecurring,
        recurringPattern: events.recurringPattern,
        createdBy: events.createdBy,
        createdAt: events.createdAt,
        updatedAt: events.updatedAt,
      })
      .from(events)
      .innerJoin(eventShares, eq(events.id, eventShares.eventId))
      .where(eq(eventShares.sharedWith, userId))
      .orderBy(desc(events.startDate));
  }

  async getEventShares(eventId: string): Promise<EventShare[]> {
    return await db
      .select()
      .from(eventShares)
      .where(eq(eventShares.eventId, eventId));
  }

  async removeEventShare(shareId: string): Promise<void> {
    await db.delete(eventShares).where(eq(eventShares.id, shareId));
  }
}

export const storage = new DatabaseStorage();
