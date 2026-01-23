import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Conversations ============

import { desc } from "drizzle-orm";
import {
  conversations,
  messages,
  memoryItems,
  userSettings,
  type InsertConversation,
  type InsertMessage,
  type InsertMemoryItem,
  type InsertUserSettings,
} from "../drizzle/schema";

export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt));
}

export async function createConversation(data: InsertConversation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(conversations).values(data);
  return result[0]?.insertId || 0;
}

export async function updateConversation(
  id: number,
  data: Partial<InsertConversation>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(conversations).set(data).where(eq(conversations.id, id));
}

export async function deleteConversation(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(messages)
    .where(eq(messages.conversationId, id));

  await db.delete(conversations).where(eq(conversations.id, id));
}

// ============ Messages ============

export async function getConversationMessages(conversationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt);
}

export async function createMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(messages).values(data);

  if (data.conversationId) {
    await updateConversation(data.conversationId, {
      updatedAt: new Date(),
    });
  }

  return result[0]?.insertId || 0;
}

export async function deleteMessage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(messages).where(eq(messages.id, id));
}

// ============ Memory Items ============

export async function getUserMemoryItems(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(memoryItems)
    .where(eq(memoryItems.userId, userId))
    .orderBy(desc(memoryItems.createdAt));
}

export async function createMemoryItem(data: InsertMemoryItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(memoryItems).values(data);
  return result[0]?.insertId || 0;
}

export async function updateMemoryItem(
  id: number,
  data: Partial<InsertMemoryItem>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(memoryItems).set(data).where(eq(memoryItems.id, id));
}

export async function deleteMemoryItem(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(memoryItems).where(eq(memoryItems.id, id));
}

// ============ User Settings ============

export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId));

  return result[0] || null;
}

export async function createUserSettings(data: InsertUserSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(userSettings).values(data);
  return result[0]?.insertId || 0;
}

export async function updateUserSettings(
  userId: number,
  data: Partial<InsertUserSettings>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(userSettings)
    .set(data)
    .where(eq(userSettings.userId, userId));
}

export async function generateConversationTitle(messages: Array<{ content: string; sender: string }>) {
  if (messages.length === 0) return "محادثة جديدة";
  
  // Get first user message
  const firstUserMessage = messages.find(m => m.sender === "user");
  if (!firstUserMessage) return "محادثة جديدة";
  
  // Truncate to first 50 characters
  const title = firstUserMessage.content.substring(0, 50).trim();
  return title.length > 0 ? title : "محادثة جديدة";
}
