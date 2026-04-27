import { createAgent, tool } from "langchain";
import { ChatAnthropic } from "@langchain/anthropic";
import dotenv from "dotenv";
dotenv.config();
import * as z from "zod";

const getWeather = tool((input) => `It's always sunny in ${input.city}!`, {
  name: "get_weather",
  description: "Get the weather for a given city",
  schema: z.object({
    city: z.string().describe("The city to get the weather for"),
  }),
});

// 先单独实例化模型，配置 baseURL
const model = new ChatAnthropic({
  model: "claude-sonnet-4-6",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  clientOptions: {
    baseURL: "https://www.openclaudecode.cn", // 替换为你的地址
    defaultHeaders: {
      Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`,
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0",
    },
  },
});

// 将模型对象传入 createAgent
const agent = createAgent({
  model, // 直接传对象，不再传字符串
  tools: [getWeather],
});

(async function () {
  let result = await agent.invoke({
    messages: [{ role: "user", content: "What's the weather in Xiamen?" }],
  });
  const messages = result.messages;
  const last = messages[messages.length - 1];
  console.log(last.content);
})();
