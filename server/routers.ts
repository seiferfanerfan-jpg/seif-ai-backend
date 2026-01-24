import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { generateConversationTitle } from "./db";
import { invokeLLM } from "./_core/llm";
import { searchWeb } from "./_core/search";
import { requestOTP, verifyOTP } from "./_core/otp";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Conversations
  conversations: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserConversations(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.createConversation({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
        })
      ),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.deleteConversation(input.id)),
  }),

  // Messages
  messages: router({
    list: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(({ input }) => db.getConversationMessages(input.conversationId)),

    send: protectedProcedure
      .input(z.object({
        conversationId: z.number(),
        content: z.string().min(1).max(5000),
        useWebSearch: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await db.createMessage({
          conversationId: input.conversationId,
          userId: ctx.user.id,
          sender: "user",
          content: input.content,
        });

        // Get conversation messages for context
        const conversationMessages = await db.getConversationMessages(input.conversationId);

        // Get user memory for context
        const userMemory = await db.getUserMemoryItems(ctx.user.id);
        const memoryContext = userMemory.length > 0
          ? `\n\nمعلومات عن المستخدم:\n${userMemory.map(m => `- ${m.title}: ${m.content}`).join('\n')}`
          : '';

        // Perform web search if requested
        let searchContext = '';
        if (input.useWebSearch) {
          const searchResults = await searchWeb(input.content);
          searchContext = `\n\nنتائج البحث:\n${searchResults}`;
        }

        // Prepare messages for LLM
        const llmMessages = [
          {
            role: "system",
            content: `أنت سيف AI، مساعد ذكي شخصي مسلم. تتحدث بالعامية المصرية بشكل طبيعي وودود. تحترم القيم الإسلامية وتقدم نصائح ذكية وتحليلية.${memoryContext}${searchContext}`,
          },
          ...conversationMessages.map(msg => ({
            role: (msg.sender === "user" ? "user" : "assistant") as any,
            content: msg.content,
          })),
          {
            role: "user",
            content: input.content,
          },
        ];

        // Get AI response
        const response = await invokeLLM({ messages: llmMessages });
        const aiContent = response.choices[0]?.message?.content || "معذرة، حدث خطأ في المعالجة.";

        // Save AI message
        const aiMessageId = await db.createMessage({
          conversationId: input.conversationId,
          userId: ctx.user.id,
          sender: "ai",
          content: typeof aiContent === 'string' ? aiContent : JSON.stringify(aiContent),
        });

        // Auto-generate conversation title if it's the first message
        const allMessages = await db.getConversationMessages(input.conversationId);
        if (allMessages.length === 2) { // Only user and AI message
          const title = await generateConversationTitle(allMessages);
          await db.updateConversation(input.conversationId, { title });
        }

        return { success: true, messageId: aiMessageId };
      }),
  }),

  // Memory
  memory: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserMemoryItems(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({
        category: z.enum(["personal", "preferences", "notes", "task"]),
        title: z.string().min(1).max(255),
        content: z.string().min(1).max(5000),
      }))
      .mutation(({ ctx, input }) =>
        db.createMemoryItem({
          userId: ctx.user.id,
          category: input.category,
          title: input.title,
          content: input.content,
        })
      ),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.deleteMemoryItem(input.id)),
  }),

  // Search
  search: router({
    web: protectedProcedure
      .input(z.object({
        query: z.string().min(1).max(500),
      }))
      .mutation(async ({ input }) => {
        const results = await searchWeb(input.query);
        return { results };
      }),
  }),

  // Settings
  settings: router({
    get: protectedProcedure.query(({ ctx }) =>
      db.getUserSettings(ctx.user.id)
    ),
    update: protectedProcedure
      .input(z.object({
        style: z.string().optional(),
        memoryEnabled: z.boolean().optional(),
        darkMode: z.boolean().optional(),
        notifications: z.boolean().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.updateUserSettings(ctx.user.id, {
          style: input.style,
          memoryEnabled: input.memoryEnabled ? 1 : 0,
          darkMode: input.darkMode ? 1 : 0,
          notifications: input.notifications ? 1 : 0,
        })
      ),
  }),
});

export type AppRouter = typeof appRouter;
