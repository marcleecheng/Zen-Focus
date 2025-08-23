import { WisdomMessage } from '@/types/focus';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generateWisdom(
  activity: string,
  style: 'motivational' | 'philosophical' | 'practical',
  apiKey?: string
): Promise<string> {
  // If no API key provided, return from default messages
  if (!apiKey) {
    return getDefaultWisdom(activity, style);
  }

  const prompt = createWisdomPrompt(activity, style);

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://zen-focus.app',
        'X-Title': 'Zen Focus',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3-haiku',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 100,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data: OpenRouterResponse = await response.json();
    const wisdom = data.choices[0]?.message?.content?.trim();

    if (!wisdom) {
      throw new Error('No wisdom generated');
    }

    // Clean up the response - remove quotes if present
    return wisdom.replace(/^["']|["']$/g, '');

  } catch (error) {
    console.error('Failed to generate wisdom:', error);
    return getDefaultWisdom(activity, style);
  }
}

function createWisdomPrompt(activity: string, style: 'motivational' | 'philosophical' | 'practical'): string {
  const basePrompt = `Generate a short, meaningful message for someone about to focus on ${activity}.`;
  
  const styleInstructions = {
    motivational: 'Make it inspiring and energizing, like a gentle coach.',
    philosophical: 'Make it thoughtful and contemplative, like ancient wisdom.',
    practical: 'Make it practical and actionable, like helpful advice.'
  };

  return `${basePrompt} ${styleInstructions[style]} 
  
  Requirements:
  - Maximum 8-12 words
  - No quotes or punctuation
  - Simple, clear language
  - Zen-like and calming
  - Personal and direct (use "you" or imperatives)
  
  Examples:
  - "Trust the process and embrace the journey"
  - "Your focus shapes tomorrow's possibilities"
  - "Be present with what matters most"
  
  Generate one message:`;
}

function getDefaultWisdom(activity: string, style: 'motivational' | 'philosophical' | 'practical'): string {
  const defaultMessages: Record<string, Record<string, string[]>> = {
    reading: {
      motivational: [
        "Every page opens new worlds",
        "Reading is thinking with someone else's mind",
        "Knowledge flows through patient attention"
      ],
      philosophical: [
        "In stillness words become understanding",
        "Books are mirrors of infinite souls", 
        "Read with the heart of a beginner"
      ],
      practical: [
        "Focus on one paragraph at a time",
        "Understanding deepens with slow reading",
        "Take notes with your heart"
      ]
    },
    working: {
      motivational: [
        "Your work is your path forward",
        "Focus transforms effort into art",
        "Trust the process embrace the journey"
      ],
      philosophical: [
        "Work is love made visible",
        "In focused effort find your flow",
        "Purpose emerges through patient practice"
      ],
      practical: [
        "One task complete focus now",
        "Break large goals into small steps",
        "Progress not perfection matters most"
      ]
    },
    coding: {
      motivational: [
        "Each line shapes tomorrow's world",
        "Code with courage and clarity",
        "Your logic builds the future"
      ],
      philosophical: [
        "Programs are thoughts made manifest",
        "In code find order from chaos",
        "Every bug teaches deeper wisdom"
      ],
      practical: [
        "Write tests think then code",
        "Simple solutions often work best",
        "Read more code than you write"
      ]
    },
    writing: {
      motivational: [
        "Your words matter to the world",
        "Write from the heart edit with mind",
        "Every sentence moves you forward"
      ],
      philosophical: [
        "Writing is thinking made visible",
        "Words are bridges between souls",
        "Truth emerges through honest expression"
      ],
      practical: [
        "Start messy polish later always",
        "One clear sentence at a time",
        "Write for one person first"
      ]
    },
    learning: {
      motivational: [
        "Curiosity is your greatest strength",
        "Every mistake teaches something valuable",
        "Growth happens outside comfort zones"
      ],
      philosophical: [
        "Learning never ends only deepens",
        "Beginner's mind sees infinite possibilities",
        "Wisdom grows through humble questions"
      ],
      practical: [
        "Teach others to learn better yourself",
        "Connect new ideas to old knowledge",
        "Practice until understanding becomes natural"
      ]
    }
  };

  const activityMessages = defaultMessages[activity] || defaultMessages.working;
  const styleMessages = activityMessages[style] || activityMessages.motivational;
  
  return styleMessages[Math.floor(Math.random() * styleMessages.length)];
}

// Client-side function to check if OpenRouter API is available
export function checkApiAvailability(): boolean {
  return typeof window !== 'undefined' && navigator.onLine;
}
