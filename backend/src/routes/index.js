import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import OpenAI from "openai";
import DB from '../db/index.js';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function routes(fastify, options) {
  fastify.get('/ping', async (request, reply) => {
    return 'pong\n';
  });

  fastify.get('/emails', async (request, reply) => {
    try {
      const emails = await DB.getEmails();
      return emails;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch emails' });
    }
  });

  fastify.options('/generate-email', async (request, reply) => {
    reply
      .header('Access-Control-Allow-Origin', 'http://localhost:3000')
      .header('Access-Control-Allow-Methods', 'POST, OPTIONS')
      .header('Access-Control-Allow-Headers', 'Content-Type')
      .send();
  });

  fastify.post("/generate-email", async (request, reply) => {
    const { prompt } = request.body;

    if (!prompt) return reply.status(400).send({ error: "Missing prompt" });

    try {
      reply.raw.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Access-Control-Allow-Origin': 'http://localhost:3000', // your frontend origin
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      });

      // reply.raw.write('text');
      // reply.raw.end();
      // return;

      // 1️⃣ Router assistant determines which specialized assistant
      const systemPrompt = `
You are an assistant router. Classify user input into one of two assistants:
1. Sales Assistant - for sales-related email prompts.
2. Follow-up Assistant - for polite follow-up emails.
Respond ONLY with the assistant type.
`;

      const routerResponse = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      });

      const assistantType = routerResponse.choices[0].message.content.trim();

      // 2️⃣ Prepare assistant prompt
      let assistantPrompt = "";
      if (assistantType.toLowerCase().includes("sales")) {
        assistantPrompt = `
You are a Sales Assistant. Generate a short, clear sales email (<40 words, 7-10 words per sentence).
User request: ${prompt}
Output format:
Subject: <subject line>
Body: <email body>
`;
      } else {
        assistantPrompt = `
You are a Follow-up Assistant. Generate a polite follow-up email (<40 words).
User request: ${prompt}
Output format:
Subject: <subject line>
Body: <email body>
`;
      }

      // 3️⃣ Stream the output
      const stream = await client.chat.completions.stream({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: assistantPrompt }],
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0].delta?.content || "";
        reply.raw.write(text);
      }

      reply.raw.end();
    } catch (err) {
      console.error(err);
      reply.status(500).send({ error: "Failed to generate email" });
    }
  });

  fastify.post('/send-email', async (request, reply) => {
    const { name, email, subject, message } = request.body;

    if (!email || !subject || !message) {
      return reply.status(400).send({ error: 'Missing required fields' });
    }

    try {
      const result = await DB.addEmail({
        to: email,
        subject,
        body: message,
        cc: null,
        bcc: null,
        // optionally store name in a separate column if you add it
      });

      return reply.send({ success: true, id: result[0] });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to save email' });
    }
  });
}
