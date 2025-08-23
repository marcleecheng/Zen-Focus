# Zen Focus 🧠

A pure focus app that helps you pay complete attention to what you should be doing through elegant, zen-inspired design.

## Features

- **Mindful Focus Sessions**: Choose from reading, working, coding, writing, or learning
- **Personalized Wisdom**: AI-generated insights that appear character by character
- **Offline-First**: Works without internet, connects only for fresh wisdom
- **PWA Ready**: Install on any phone like a native app
- **Local Diary**: Automatically saves completed sessions
- **Zen Design**: Clean white background, black typography, orange accents

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Open on your phone**:
   - Visit `http://localhost:3000` on your phone
   - Tap "Install App" when prompted
   - Use like a native app!

## Testing on Mobile

1. **Local Network**: Use your computer's IP address
   ```bash
   # Find your IP
   ipconfig getifaddr en0  # macOS
   # Visit http://YOUR_IP:3000 on phone
   ```

2. **Deploy to Vercel** (recommended):
   ```bash
   npm run build
   # Deploy to Vercel for instant mobile testing
   ```

## OpenRouter API (Optional)

For fresh AI-generated wisdom, add your OpenRouter API key:

1. Get API key from [OpenRouter](https://openrouter.ai)
2. The app works perfectly without an API key using default wisdom
3. API is only used when user wants fresh personalized messages

## Project Structure

```
src/
├── components/          # React components
│   ├── ActivitySelector.tsx
│   ├── FocusSession.tsx
│   ├── WisdomCursor.tsx
│   └── ZenLayout.tsx
├── lib/                # Utilities
│   ├── storage.ts      # Local storage
│   └── openrouter.ts   # AI integration
├── pages/              # Next.js pages
├── styles/             # Zen design system
└── types/              # TypeScript types
```

## Core Philosophy

> Focus means paying complete attention to what you should do. The app rewards sustained attention with personalized wisdom and beautiful art, transforming focus time from avoiding distractions to receiving meaningful, meditative rewards.

## Why This Works

- ✅ **No distractions**: Pure, minimal interface
- ✅ **No social pressure**: Personal journey, not competitive  
- ✅ **Beautiful design**: Makes focus easier, not harder
- ✅ **Meaningful rewards**: Wisdom, not points or badges
- ✅ **Works offline**: Focus anywhere, anytime

## Development Notes

- **PWA**: Auto-installs on mobile devices
- **Offline-first**: All core features work without internet
- **Local storage**: Sessions and diary saved locally
- **Responsive**: Optimized for mobile use
- **Performance**: Fast loading, smooth animations

## License

MIT License - Build focus apps and spread mindfulness! 🧘‍♀️
