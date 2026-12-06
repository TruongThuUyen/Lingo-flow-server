import openai from './deepseek.ts';
import { LINGO_SYSTEM_PROMPT } from './promt/template.prompt.ts';

export async function semanticSearch(query: string) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'deepseek-flash',
      messages: [
        {
          role: 'system',
          content: LINGO_SYSTEM_PROMPT,
        },
        { role: 'user', content: query },
      ],
      temperature: 0.3,
      max_tokens: 150,
    });
    return completion.choices[0].message.content;
  } catch (error: unknown) {
    console.error('Search error:');
    throw error;
  }
}
