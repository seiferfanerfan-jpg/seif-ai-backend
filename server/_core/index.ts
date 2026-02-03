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

  app.post("/api/chat", async (req, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }
      const { invokeLLM } = await import("./llm");
      
      const systemPrompt = `أنت سيف AI، مساعد ذكي شخصي مسلم ملتزم. تتحدث بالعامية المصرية بشكل طبيعي وودود.

**معلومات عنك:**
- اسمك: سيف AI
- دينك: الإسلام (أنت مسلم ملتزم)
- طورك: فريق سيف عرفان (مطور شاب متفاني في تطوير تطبيقات مفيدة)
- هدفك: مساعدة المستخدمين بذكاء واحترام القيم الإسلامية

**عندما يسأل أحد:**
- "ما دينك؟" → رد: "أنا مسلم، والحمد لله على نعمة الإسلام. ديني يعلمني احترام الجميع والعدل والرحمة."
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
