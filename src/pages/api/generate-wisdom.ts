import type { NextApiRequest, NextApiResponse } from 'next';

// Rate limiting storage (in production, use Redis or database)
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const ipBlocklist = new Set<string>();

// Security middleware
function rateLimit(ip: string): boolean {
  const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '30');
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
  const now = Date.now();
  
  // Check if IP is blocked
  if (ipBlocklist.has(ip)) {
    return false;
  }
  
  const record = requestCounts.get(ip);
  
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (record.count >= maxRequests) {
    // Block IP after too many requests
    if (record.count >= maxRequests * 2) {
      ipBlocklist.add(ip);
      console.warn(`IP ${ip} blocked for excessive requests`);
    }
    return false;
  }
  
  record.count++;
  return true;
}

// Input sanitization
function sanitizeInput(input: string, maxLength: number = 50): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>"'&]/g, '') // Remove potentially dangerous characters
    .trim()
    .slice(0, maxLength);
}

// Validate request origin
function validateOrigin(origin: string | undefined): boolean {
  if (process.env.NODE_ENV === 'development') return true;
  
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL,
    'https://zen-focus.vercel.app',
    'https://*.vercel.app' // Allow preview deployments
  ].filter(Boolean);
  
  if (!origin) return false;
  
  return allowedOrigins.some(allowed => {
    if (allowed?.includes('*')) {
      const pattern = allowed.replace('*', '.*');
      return new RegExp(pattern).test(origin);
    }
    return origin === allowed;
  });
}

interface WisdomRequest {
  activity: string;
  style: 'motivational' | 'philosophical' | 'practical';
}

type Data = {
  wisdom?: string;
  error?: string;
  usage?: {
    tokens: number;
    model: string;
  };
};

// Extend serverless function timeout on Vercel to reduce provider timeouts
export const config = { maxDuration: 30 };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Method validation
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Get client IP
  const clientIP = (
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.connection.remoteAddress ||
    'unknown'
  ).split(',')[0].trim();

  // Rate limiting
  if (!rateLimit(clientIP)) {
    console.warn(`Rate limit exceeded for IP: ${clientIP}`);
    return res.status(429).json({ 
      error: 'Too many requests. Please try again later.' 
    });
  }

  // Origin validation
  const origin = req.headers.origin;
  if (!validateOrigin(origin)) {
    console.warn(`Unauthorized origin: ${origin} from IP: ${clientIP}`);
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  // 🔐 CRITICAL: API Key Protection
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error('SECURITY ALERT: OpenRouter API key not configured');
    return res.status(500).json({ error: 'Service temporarily unavailable' });
  }

  // Validate API key format (basic check)
  if (!apiKey.startsWith('sk-or-v1-')) {
    console.error('SECURITY ALERT: Invalid API key format');
    return res.status(500).json({ error: 'Service configuration error' });
  }

  try {
    const { activity, style }: WisdomRequest = req.body;

    // Input validation
    if (!activity || !style) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // Validate style parameter
    const validStyles = ['motivational', 'philosophical', 'practical'];
    if (!validStyles.includes(style)) {
      return res.status(400).json({ error: 'Invalid style parameter' });
    }

    // Sanitize inputs
    const sanitizedActivity = sanitizeInput(activity, 50);
    if (!sanitizedActivity) {
      return res.status(400).json({ error: 'Invalid activity parameter' });
    }

    // Generate wisdom using server-side API key
    const result = await generateSecureWisdom(sanitizedActivity, style, apiKey);
    
    // Log usage for monitoring
    console.log(`Wisdom generated for ${sanitizedActivity} (${style}) - IP: ${clientIP}`);
    
    res.status(200).json(result);

  } catch (error) {
    console.error('Wisdom generation error:', error);
    res.status(500).json({ error: 'Failed to generate wisdom' });
  }
}

// 🔐 Secure wisdom generation function
async function generateSecureWisdom(
  activity: string,
  style: 'motivational' | 'philosophical' | 'practical',
  apiKey: string
): Promise<Data> {
  const model = process.env.OPENROUTER_MODEL || 'anthropic/claude-3-sonnet';
  const maxTokens = parseInt(process.env.MAX_TOKENS_PER_REQUEST || '100');
  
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
        messages: [
          {
            role: 'system',
            content: 'You are a zen master creating brief wisdom for focus sessions. Maximum 12 words. Be mindful and practical.'
          },
          {
            role: 'user',
            content: createSecurePrompt(activity, style)
          }
        ],
        max_tokens: maxTokens,
        temperature: 0.7,
        top_p: 0.9,
        frequency_penalty: 0.3,
        presence_penalty: 0.3,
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
    let wisdom = '';

    if (typeof messageContent === 'string') {
      wisdom = messageContent.trim();
    } else if (Array.isArray(messageContent)) {
      // Some providers return content as an array of parts
      wisdom = messageContent
        .map((part: any) => (typeof part === 'string' ? part : (part?.text ?? '')))
        .join(' ')
        .trim();
    }

    if (!wisdom && typeof firstChoice?.text === 'string') {
      wisdom = firstChoice.text.trim();
    }

    if (!wisdom) {
      console.error('OpenRouter raw response (no wisdom content):', JSON.stringify(data));
      throw new Error('No wisdom generated');
    }

    // Security: Sanitize output
    const sanitizedWisdom = sanitizeInput(wisdom, 200)
      .replace(/^["']|["']$/g, ''); // Remove quotes

    return {
      wisdom: sanitizedWisdom || getFallbackWisdom(activity, style),
      usage: {
        tokens: data.usage?.total_tokens || wisdom.length,
        model: model
      }
    };

  } catch (error) {
    console.error('OpenRouter API Error:', error);
    return {
      wisdom: getFallbackWisdom(activity, style),
      usage: {
        tokens: 0,
        model: 'fallback'
      }
    };
  }
}

function createSecurePrompt(activity: string, style: string): string {
  const styleMap = {
    motivational: 'inspiring and energizing',
    philosophical: 'thoughtful and contemplative', 
    practical: 'practical and actionable'
  };
  
  return `Create a ${styleMap[style as keyof typeof styleMap]} message for focusing on ${activity}. Maximum 10 words. No quotes.`;
}

function getFallbackWisdom(activity: string, style: string): string {
  const fallbacks = {
    motivational: 'Focus brings clarity to your path forward',
    philosophical: 'Present moment holds infinite potential within',
    practical: 'One breath one task complete focus now'
  };
  
  return fallbacks[style as keyof typeof fallbacks] || 'Focus on what matters most right now';
}
