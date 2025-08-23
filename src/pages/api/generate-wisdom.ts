import type { NextApiRequest, NextApiResponse } from 'next';
import { generateWisdom } from '@/lib/openrouter';

type Data = {
  wisdom?: string;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { activity, style, apiKey } = req.body;

    if (!activity || !style) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const wisdom = await generateWisdom(activity, style, apiKey);
    
    res.status(200).json({ wisdom });
  } catch (error) {
    console.error('Wisdom generation error:', error);
    res.status(500).json({ error: 'Failed to generate wisdom' });
  }
}
