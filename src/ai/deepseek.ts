import { config } from 'dotenv';
import OpenAI from 'openai';

config();
const openai = new OpenAI({
  apiKey: process.env.AGENT_KEY,
  baseURL: process.env.DEEPSEEK_BASE_URL,
});

export default openai;
