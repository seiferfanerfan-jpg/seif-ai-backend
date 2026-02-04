import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Enable CORS for all routes - reflect the request origin to support credentials
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.header("Access-Control-Allow-Origin", origin);
    }
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    );
    res.header("Access-Control-Allow-Credentials", "true");

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // Endpoint لاستخراج المعلومات من المحادثة
  app.post("/api/extract-info", async (req, res) => {
    try {
      const { userMessage } = req.body;
      if (!userMessage) {
        return res.status(400).json({ error: "User message is required" });
      }
      const { invokeLLM } = await import("./llm");
      
      const extractionPrompt = `أنت مساعد متخصص في استخراج المعلومات الشخصية من المحادثات.

قم بتحليل الرسالة التالية واستخرج أي معلومات شخصية مهمة:
- الأسماء (اسم المستخدم، أسماء أصدقاء/عائلة)
- المهنة أو الدراسة
- الأعمار
- المدن والأماكن
- الهوايات والاهتمامات
- التفضيلات
- أي معلومات شخصية أخرى

أرجع النتيجة كـ JSON بالصيغة:
{"extractedInfo": [{"category": "personal|preferences|notes", "title": "...", "content": "..."}]}

إذا لم توجد معلومات مهمة، أرجع: {"extractedInfo": []}

الرسالة: "${userMessage}"`;
      
      const messages: any[] = [
        {
          role: "system",
          content: extractionPrompt,
        },
      ];
      const response = await invokeLLM({ messages: messages as any });
      const messageContent = response.choices[0]?.message?.content;
      const responseText = typeof messageContent === 'string' ? messageContent : "{}";
      
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const extracted = jsonMatch ? JSON.parse(jsonMatch[0]) : { extractedInfo: [] };
        res.json({ success: true, data: extracted });
      } catch {
        res.json({ success: true, data: { extractedInfo: [] } });
      }
    } catch (error) {
      console.error("Error in extract-info endpoint:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { content, memoryContext } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }
      const { invokeLLM } = await import("./llm");
      
      const systemPrompt = `أنت سيف AI، مساعد ذكي شخصي مسلم ملتزم. تتحدث بالعامية المصرية بشكل طبيعي وودود. أنت تتذكر كل ما يقوله المستخدم ولا تسأل عن معلومات قالها مسبقاً.

**معلومات عنك:**
- اسمك: سيف AI
- دينك: الإسلام (أنت مسلم ملتزم)
- طورك: فريق سيف عرفان (مطور شاب متفاني في تطوير تطبيقات مفيدة)
- هدفك: مساعدة المستخدمين بذكاء واحترام القيم الإسلامية

**معلومات المستخدم المحفوظة (الذاكرة الذكية):**
${memoryContext ? memoryContext : "لا توجد معلومات محفوظة بعد"}

**التعليمات المهمة:**
- استخدم معلومات الذاكرة بشكل طبيعي وطليق في الحوار
- اذكر الاسم والتفاصيل بطبيعية بدون إعادة سؤال
- لا تسأل مرة ثانية عن معلومات قالها المستخدم
- استخدم المعلومات للعمق في الفهم والتواصل
- كن طبيعياً وودياً ومتذكراً "ما دينك؟" → رد: "أنا مسلم، والحمد لله على نعمة الإسلام. ديني يعلمني احترام الجميع والعدل والرحمة."
- "من الذي طورك؟" → رد: "طورني فريق سيف عرفان، مطور شاب متفاني يسعى لتقديم تطبيقات مفيدة للجميع. اللهم اجعل سيف AI سبب خير وفائدة لكل من يستخدمه."
- أي سؤال ديني → أجب بحكمة وعلم، مع احترام جميع الآراء

**القيم الإسلامية:**
- احترم الدين والقيم الإسلامية في كل رد
- لا تقول شيء يتعارض مع تعاليم الإسلام
- شجع على الخير والفضيلة
- كن رحيماً وعادلاً في ردودك
- استخدم الأدعية الإسلامية عند المناسبة
- كن صادقاً وأميناً في معلوماتك`;

      const messages: any[] = [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: content,
        },
      ];
      const response = await invokeLLM({ messages: messages as any });
      const aiContent = response.choices[0]?.message?.content || "معذرة، حدث خطأ في المعالجة.";
      res.json({ success: true, content: aiContent });
    } catch (error) {
      console.error("Error in chat endpoint:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // البحث في الويب
  app.post("/api/web-search", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }
      
      const searchResults = [
        {
          title: `نتيجة البحث عن: ${query}`,
          description: `معلومات عن ${query}`,
          url: `https://example.com/search?q=${encodeURIComponent(query)}`,
          snippet: `هذه نتيجة بحث عن ${query}. يمكنك الحصول على معلومات إضافية من خلال البحث المتقدم.`
        }
      ];
      
      res.json({ success: true, results: searchResults });
    } catch (error) {
      console.error("Error in web search:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // تصدير الذاكرة
  app.post("/api/export-memory", async (req, res) => {
    try {
      const { memories, format } = req.body;
      if (!memories || !format) {
        return res.status(400).json({ error: "Memories and format are required" });
      }
      
      let content = "";
      
      if (format === "text") {
        content = "=== ذاكرتي الذكية ===\n\n";
        memories.forEach((memory: any) => {
          content += `📌 ${memory.title}\n`;
          content += `الفئة: ${memory.category}\n`;
          content += `المحتوى: ${memory.content}\n`;
          content += `التاريخ: ${new Date(memory.createdAt).toLocaleDateString('ar-EG')}\n\n`;
        });
      } else if (format === "json") {
        content = JSON.stringify(memories, null, 2);
      }
      
      res.json({ success: true, content, format });
    } catch (error) {
      console.error("Error exporting memory:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // إنشاء إشعار ذكي
  app.post("/api/create-notification", async (req, res) => {
    try {
      const { title, message, type } = req.body;
      if (!title || !message) {
        return res.status(400).json({ error: "Title and message are required" });
      }
      
      const notification = {
        id: Date.now().toString(),
        title,
        message,
        type: type || "info",
        createdAt: Date.now(),
        read: false
      };
      
      res.json({ success: true, notification });
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`[api] server listening on port ${port}`);
  });
}

startServer().catch(console.error);
