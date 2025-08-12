import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Load knowledge from JSON
  const filePath = path.join(process.cwd(), 'data', 'knowledge.json');
  const rawData = fs.readFileSync(filePath);
  const knowledge = JSON.parse(rawData);

  // Simple keyword match
  const relevantData = knowledge
    .filter(item => message.toLowerCase().includes(item.topic.toLowerCase()))
    .map(item => item.content)
    .join('\n');

  const prompt = `
You are a helpful assistant. Use the following knowledge when relevant:
${relevantData || 'No relevant knowledge found.'}

User: ${message}
Assistant:
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }]
    });

    const reply = completion.choices[0].message.content;
    res.status(200).json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  }
}
