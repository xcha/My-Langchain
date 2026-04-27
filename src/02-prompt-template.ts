/**
 * 第二步：Prompt 模板
 * 学习目标：
 * 1. 用 ChatPromptTemplate 复用提示词
 * 2. 变量插值
 * 3. 多轮对话模板（带历史）
 */

import { ChatAnthropic } from "@langchain/anthropic";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import dotenv from "dotenv";
dotenv.config();

const model = new ChatAnthropic({
  model: "claude-sonnet-4-6",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  clientOptions: {
    baseURL: "https://www.openclaudecode.cn",
    defaultHeaders: {
      Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`,
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0",
    },
  },
});

// ============ 1. 基础模板：变量插值 ============
async function basicTemplate() {
  console.log("=== 基础 Prompt 模板 ===\n");

  // fromMessages 接收消息数组，{变量名} 是占位符
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个{role}，用简洁的中文回答"],
    ["human", "请解释：{topic}"],
  ]);

  // formatMessages 把变量填入模板，生成实际消息
  const messages = await prompt.formatMessages({
    role: "编程老师",
    topic: "什么是闭包",
  });

  console.log("格式化后的消息：");
  messages.forEach((m) => console.log(`[${m._getType()}]: ${m.content}`));

  const response = await model.invoke(messages);
  console.log("\n模型回复：", response.content);
}

// ============ 2. 模板 + pipe 组合成链 ============
async function templateChain() {
  console.log("\n=== 模板链（prompt | model）===\n");

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个{language}专家"],
    ["human", "{question}"],
  ]);

  // pipe 把 prompt 和 model 串联起来，形成一个链
  // 调用链时直接传变量，不需要手动 formatMessages
  const chain = prompt.pipe(model);

  const response = await chain.invoke({
    language: "TypeScript",
    question: "interface 和 type 有什么区别？",
  });

  console.log("模型回复：", response.content);
}

// ============ 3. 带对话历史的模板 ============
async function templateWithHistory() {
  console.log("\n=== 带历史的模板 ===\n");

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个友好的编程助手"],
    // MessagesPlaceholder 是一个特殊占位符，用于插入消息数组（对话历史）
    new MessagesPlaceholder("history"),
    ["human", "{input}"],
  ]);

  const chain = prompt.pipe(model);

  // 模拟已有的对话历史
  const history = [
    new HumanMessage("我在学 TypeScript"),
    new AIMessage("很好！TypeScript 是 JavaScript 的超集，加了类型系统。"),
  ];

  const response = await chain.invoke({
    history,
    input: "那我应该先学什么？",
  });

  console.log("模型回复：", response.content);
}

await basicTemplate();
await templateChain();
await templateWithHistory();