import type { NextApiRequest, NextApiResponse } from 'next';

// Rate limiting storage
const requestCounts = new Map<string, { count: number; resetTime: number }>();

function rateLimit(ip: string): boolean {
  const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '50');
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
  const now = Date.now();
  
  const record = requestCounts.get(ip);
  
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (record.count >= maxRequests) {
    return false;
  }
  
  record.count++;
  return true;
}

function sanitizeInput(input: string, maxLength: number = 200): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>"'&]/g, '')
    .trim()
    .slice(0, maxLength);
}

interface StopConversationRequest {
  userInput: string;
  activity: string;
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  isFirstMessage: boolean;
}

interface StopConversationResponse {
  response: string;
  shouldAllowStop: boolean;
  reasonCategory: 'emergency' | 'legitimate' | 'distraction' | 'unclear';
  followUpNeeded: boolean;
  error?: string;
}

// Extend serverless function timeout on Vercel to reduce provider timeouts
export const config = { maxDuration: 30 };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StopConversationResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      response: '', 
      shouldAllowStop: false, 
      reasonCategory: 'unclear', 
      followUpNeeded: false, 
      error: 'Method not allowed' 
    });
  }

  // Rate limiting
  const clientIP = (
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.connection.remoteAddress ||
    'unknown'
  ).split(',')[0].trim();

  if (!rateLimit(clientIP)) {
    return res.status(429).json({ 
      response: '', 
      shouldAllowStop: false, 
      reasonCategory: 'unclear', 
      followUpNeeded: false, 
      error: 'Too many requests' 
    });
  }

  // API Key check
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ 
      response: 'I apologize, but the conversation service is temporarily unavailable.', 
      shouldAllowStop: true, 
      reasonCategory: 'legitimate', 
      followUpNeeded: false, 
      error: 'API key not configured' 
    });
  }

  try {
    const { userInput, activity, conversationHistory, isFirstMessage }: StopConversationRequest = req.body;

    // Input validation
    if (!userInput || !activity) {
      return res.status(400).json({ 
        response: '', 
        shouldAllowStop: false, 
        reasonCategory: 'unclear', 
        followUpNeeded: false, 
        error: 'Missing required parameters' 
      });
    }

    // Sanitize inputs
    const sanitizedInput = sanitizeInput(userInput, 300);
    const sanitizedActivity = sanitizeInput(activity, 50);

    if (!sanitizedInput) {
      return res.status(400).json({ 
        response: "I didn't catch that. Could you tell me more clearly why you want to stop?", 
        shouldAllowStop: false, 
        reasonCategory: 'unclear', 
        followUpNeeded: true 
      });
    }

    // Call LLM for conversation
    const result = await generateStopConversationResponse(
      sanitizedInput, 
      sanitizedActivity, 
      conversationHistory || [], 
      isFirstMessage, 
      apiKey
    );

    console.log(`Stop conversation for ${sanitizedActivity} - IP: ${clientIP}`);
    res.status(200).json(result);

  } catch (error) {
    console.error('Stop conversation error:', error);
    res.status(500).json({ 
      response: 'Let me understand - what exactly is making you want to stop right now?', 
      shouldAllowStop: false, 
      reasonCategory: 'unclear', 
      followUpNeeded: true, 
      error: 'Processing error' 
    });
  }
}

async function generateStopConversationResponse(
  userInput: string,
  activity: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  isFirstMessage: boolean,
  apiKey: string
): Promise<StopConversationResponse> {
  
  const model = process.env.OPENROUTER_MODEL || 'tngtech/deepseek-r1t2-chimera:free';
  const maxTokens = parseInt(process.env.MAX_TOKENS_PER_REQUEST || '150');

  // Build conversation context
  const messages = [
    {
      role: 'system',
      content: createStopConversationSystemPrompt(activity)
    },
    ...conversationHistory,
    {
      role: 'user',
      content: userInput
    }
  ];

  try {
    const referer =
      (process.env.NEXT_PUBLIC_APP_URL && process.env.NEXT_PUBLIC_APP_URL.startsWith('http')
        ? process.env.NEXT_PUBLIC_APP_URL
        : undefined) ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://zen-focus.vercel.app');

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': referer,
        'X-Title': process.env.NEXT_PUBLIC_APP_NAME || 'Zen Focus',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        max_tokens: maxTokens,
        temperature: 0.8,
        top_p: 0.9,
        frequency_penalty: 0.3,
        presence_penalty: 0.4,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`API request failed: ${response.status}${errorText ? ` - ${errorText}` : ''}`);
    }

    const data = await response.json();

    // Surface OpenRouter provider errors explicitly
    if ((data as any)?.error) {
      console.error('OpenRouter error payload:', JSON.stringify((data as any).error));
      throw new Error(`OpenRouter error: ${JSON.stringify((data as any).error)}`);
    }

    // Robust parsing across provider variants
    const firstChoice: any = (data as any)?.choices?.[0] || {};
    const messageContent = firstChoice?.message?.content;
    let llmResponse = '';

    if (typeof messageContent === 'string') {
      llmResponse = messageContent.trim();
    } else if (Array.isArray(messageContent)) {
      // Some providers return content as an array of parts
      llmResponse = messageContent
        .map((part: any) => (typeof part === 'string' ? part : (part?.text ?? '')))
        .join(' ')
        .trim();
    }

    if (!llmResponse && typeof firstChoice?.text === 'string') {
      llmResponse = firstChoice.text.trim();
    }

    if (!llmResponse) {
      console.error('OpenRouter raw response (no content):', JSON.stringify(data));
      throw new Error('No response generated');
    }

    // Parse the LLM response to extract decision
    const analysis = analyzeLLMResponse(llmResponse, userInput);
    
    return {
      response: sanitizeInput(llmResponse, 300),
      shouldAllowStop: analysis.shouldAllowStop,
      reasonCategory: analysis.reasonCategory,
      followUpNeeded: analysis.followUpNeeded
    };

  } catch (error) {
    console.error('LLM API Error:', error);
    
    // Fallback to simple analysis
    return getFallbackStopResponse(userInput, activity);
  }
}

function createStopConversationSystemPrompt(activity: string): string {
  return `You are a zen master. A student practicing ${activity} wants to stop.

Listen deeply to their words. Respond with quiet wisdom - no more than 60 words total.

Ask only ONE penetrating question that makes them pause and reflect. Be gentle but direct.

Examples:
"I'm bored" → "What is this restlessness teaching you about yourself?"
"Need to check phone" → "What are you seeking that isn't already here?"
"I'm tired" → "Is your body tired, or is your mind avoiding something?"

Allow stopping only for true emergencies. Guide all else back to practice.`;
}

function analyzeLLMResponse(llmResponse: string, userInput: string): {
  shouldAllowStop: boolean;
  reasonCategory: 'emergency' | 'legitimate' | 'distraction' | 'unclear';
  followUpNeeded: boolean;
} {
  const responseLower = llmResponse.toLowerCase();
  const inputLower = userInput.toLowerCase();
  
  // Emergency indicators
  const emergencyWords = ['emergency', 'urgent', 'pain', 'sick', 'help', 'accident', 'family', 'hospital', 'doctor'];
  const hasEmergency = emergencyWords.some(word => inputLower.includes(word));
  
  // Legitimate need indicators  
  const legitimateWords = ['meeting', 'appointment', 'work', 'bathroom', 'call', 'important', 'deadline'];
  const hasLegitimate = legitimateWords.some(word => inputLower.includes(word));
  
  // Distraction indicators
  const distractionWords = ['bored', 'tired', 'phone', 'social', 'hungry', 'game', 'tv', 'netflix', 'break'];
  const hasDistraction = distractionWords.some(word => inputLower.includes(word));
  
  // Compassionate/understanding responses suggest allowing stop
  const allowingPhrases = ['understand', 'sounds important', 'take care', 'that sounds', 'makes sense'];
  const isAllowing = allowingPhrases.some(phrase => responseLower.includes(phrase));
  
  // Questioning responses suggest more conversation needed
  const questioningPhrases = ['what', 'why', 'how', 'tell me', 'explain', '?'];
  const isQuestioning = questioningPhrases.some(phrase => responseLower.includes(phrase));
  
  if (hasEmergency || (hasLegitimate && isAllowing)) {
    return {
      shouldAllowStop: true,
      reasonCategory: hasEmergency ? 'emergency' : 'legitimate',
      followUpNeeded: false
    };
  }
  
  if (hasDistraction) {
    return {
      shouldAllowStop: false,
      reasonCategory: 'distraction',
      followUpNeeded: true
    };
  }
  
  if (isQuestioning) {
    return {
      shouldAllowStop: false,
      reasonCategory: 'unclear',
      followUpNeeded: true
    };
  }
  
  return {
    shouldAllowStop: false,
    reasonCategory: 'unclear',
    followUpNeeded: true
  };
}

function getFallbackStopResponse(userInput: string, activity: string): StopConversationResponse {
  const inputLower = userInput.toLowerCase();
  
  // Simple keyword analysis for fallback
  const emergencyWords = ['emergency', 'urgent', 'pain', 'sick', 'help', 'accident'];
  const hasEmergency = emergencyWords.some(word => inputLower.includes(word));
  
  if (hasEmergency) {
    return {
      response: "I understand this is urgent. Take care of what you need to.",
      shouldAllowStop: true,
      reasonCategory: 'emergency',
      followUpNeeded: false
    };
  }
  
  const distractionWords = ['bored', 'tired', 'phone', 'social'];
  const hasDistraction = distractionWords.some(word => inputLower.includes(word));
  
  if (hasDistraction) {
    return {
      response: "What would the focused version of yourself say about this choice?",
      shouldAllowStop: false,
      reasonCategory: 'distraction',
      followUpNeeded: true
    };
  }
  
  return {
    response: "Tell me more about what's happening right now. What exactly is pulling your attention?",
    shouldAllowStop: false,
    reasonCategory: 'unclear',
    followUpNeeded: true
  };
}
