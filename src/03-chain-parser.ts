/**
 * 第三步：链（Chain）与输出解析器
 * 学习目标：
 * 1. 理解 LCEL（LangChain Expression Language）
 * 2. 用 pipe 组合多个步骤
 * 3. 用输出解析器格式化模型输出
 */

import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
  StringOutputParser,
  JsonOutputParser,
} from "@langchain/core/output_parsers";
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

// ============ 1. 基础链：prompt | model | parser ============
async function basicChain() {
  console.log("=== 基础链 ===\n");

  const prompt = ChatPromptTemplate.fromTemplate("用一句话介绍：{topic}");

  // StringOutputParser 把 AIMessage 转成纯字符串
  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  // 现在返回的是字符串，不是 AIMessage 对象
  const result = await chain.invoke({ topic: "LangChain" });

  console.log("类型：", typeof result);
  console.log("结果：", result);
}

// ============ 2. JSON 输出解析器 ============
async function jsonChain() {
  console.log("\n=== JSON 输出解析器 ===\n");

  const prompt = ChatPromptTemplate.fromTemplate(
    `请用 JSON 格式返回以下信息：
- name: 编程语言名称
- year: 发布年份
- features: 3个核心特性（数组）

语言：{language}

只返回 JSON，不要其他文字。`
  );

  // JsonOutputParser 会自动解析 JSON 字符串
  const chain = prompt.pipe(model).pipe(new JsonOutputParser());

  const result = await chain.invoke({ language: "TypeScript" });

  console.log("类型：", typeof result);
  console.log("结果：", result);
  console.log("访问字段：", result.name, result.year);
}

// ============ 3. 链的流式输出 ============
async function streamChain() {
  console.log("\n=== 链的流式输出 ===\n");

  const prompt = ChatPromptTemplate.fromTemplate(
    "用 5 步介绍如何学习 {topic}"
  );

  // 链也支持 stream()，逐块输出
  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  process.stdout.write("模型回复：");
  const stream = await chain.stream({ topic: "TypeScript" });
  for await (const chunk of stream) {
    process.stdout.write(chunk);
  }
  console.log("\n");
}

// ============ 4. 并行链（RunnableParallel）============
async function parallelChain() {
  console.log("\n=== 并行链 ===\n");

  const { RunnableParallel } = await import("@langchain/core/runnables");

  const parser = new StringOutputParser();

  // 同时运行两个链，结果合并成一个对象
  const parallel = RunnableParallel.from({
    pros: ChatPromptTemplate.fromTemplate("{topic} 的优点是什么？")
      .pipe(model)
      .pipe(parser),
    cons: ChatPromptTemplate.fromTemplate("{topic} 的缺点是什么？")
      .pipe(model)
      .pipe(parser),
  });

  const result = await parallel.invoke({ topic: "TypeScript" });

  console.log("优点：\n", result.pros);
  console.log("\n缺点：\n", result.cons);
}

await basicChain();
await jsonChain();
await streamChain();
await parallelChain();
