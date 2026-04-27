/**
 * 第一步：最基础的 LLM 调用
 * 学习目标：
 * 1. 如何初始化 ChatAnthropic 模型
 * 2. 如何使用 invoke() 发送消息
 * 3. 理解消息的结构
 */

import { ChatAnthropic } from "@langchain/anthropic";
import dotenv from "dotenv";

// 加载环境变量（.env 文件中的 ANTHROPIC_API_KEY）
dotenv.config();

// ============ 1. 初始化模型 ============
const model = new ChatAnthropic({
  model: "claude-sonnet-4-6", // 使用 Claude Sonnet 4.6
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  // 如果需要自定义 baseURL（国内代理等），可以配置 clientOptions
  clientOptions: {
    baseURL: "https://www.openclaudecode.cn",
    defaultHeaders: {
      Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`,
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0",
    },
  },
});

// ============ 2. 发送消息 ============
async function basicChat() {
  console.log("=== 基础对话示例 ===\n");

  // invoke() 是最基本的调用方式，发送消息并等待完整响应
  const response = await model.invoke("用一句话解释什么是 LangChain");

  // response 是一个 AIMessage 对象
  console.log("模型回复：", response.content);
  console.log("\n完整响应对象：", response);
}

// ============ 3. 使用消息数组（更灵活的方式）============
async function chatWithMessages() {
  console.log("\n=== 使用消息数组 ===\n");

  // LangChain 支持三种消息类型：
  // - SystemMessage：设定模型角色/行为
  // - HumanMessage：用户消息
  // - AIMessage：模型回复（通常不需要手动创建）
  const response = await model.invoke([
    { role: "system", content: "你是一个专业的编程老师，用简洁的中文回答问题" },
    { role: "user", content: "TypeScript 和 JavaScript 的最大区别是什么？" },
  ]);

  console.log("模型回复：", response.content);
}

// ============ 4. 流式输出（streaming）============
async function streamChat() {
  console.log("\n=== 流式输出示例 ===\n");

  // stream() 返回一个异步迭代器，逐块输出内容
  // 适合需要实时显示响应的场景
  const stream = await model.stream("用 3 点介绍 LangChain 的核心概念");

  process.stdout.write("模型回复：");
  for await (const chunk of stream) {
    process.stdout.write(chunk.content as string);
  }
  console.log("\n");
}

// 依次运行三个示例
await basicChat();
await chatWithMessages();
await streamChat();
