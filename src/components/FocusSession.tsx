import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pause, Play, Square, X } from 'lucide-react';

interface FocusPageProps {
  duration: number; // in minutes
  activity: string;
  onComplete: () => void;
  onExit: () => void;
  onBack: () => void;
}

// Wisdom messages based on activity
const getWisdomMessage = (activity: string): string => {
  const messages: Record<string, string[]> = {
    reading: [
      "Every word opens a new world",
      "Knowledge flows through patient attention",
      "In stillness, understanding emerges"
    ],
    meditation: [
      "Breathe and find your center",
      "This moment is all that exists",
      "Peace comes from within"
    ],
    writing: [
      "Words are bridges to truth",
      "Your thoughts deserve expression",
      "Write from the heart"
    ],
    exercise: [
      "Your body is your temple",
      "Strength grows with every breath",
      "Movement is medicine"
    ],
    relax: [
      "Rest is not a luxury",
      "Gentle moments restore the soul",
      "Allow yourself to simply be"
    ],
    default: [
      "Focus is your superpower",
      "This moment deserves your attention",
      "Trust the process of deep work"
    ]
  };

  const activityMessages = messages[activity.toLowerCase()] || messages.default;
  return activityMessages[Math.floor(Math.random() * activityMessages.length)];
};

export default function FocusPage({ duration, activity, onComplete, onExit, onBack }: FocusPageProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [wisdomMessage] = useState(() => getWisdomMessage(activity));
  const [isComplete, setIsComplete] = useState(false);
  
  // Stop dialog states
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [userReason, setUserReason] = useState('');
  const [llmResponse, setLlmResponse] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAshesPage, setShowAshesPage] = useState(false);
  const [conversationStarted, setConversationStarted] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Array<{role: 'user' | 'assistant'; content: string}>>([]);

  const typingSpeed = Math.max(100, (duration * 60 * 1000) / wisdomMessage.length);

  // Real LLM conversation for stop dialog
  const analyzeStopReason = async (reason: string) => {
    setIsAnalyzing(true);
    setShowOptions(false);
    
    try {
      const isFirstMessage = conversationHistory.length === 0;
      
      const response = await fetch('/api/stop-conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userInput: reason,
          activity: activity,
          conversationHistory: conversationHistory,
          isFirstMessage: isFirstMessage
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get LLM response');
      }

      const data = await response.json();
      
      // Add user input and LLM response to conversation history
      const newHistory = [
        ...conversationHistory,
        { role: 'user' as const, content: reason },
        { role: 'assistant' as const, content: data.response }
      ];
      setConversationHistory(newHistory);
      
      setLlmResponse(data.response);
      
      if (data.shouldAllowStop) {
        // LLM determined this is a legitimate reason
        setShowAshesPage(true);
      } else {
        // Continue the conversation
        setUserReason('');
        setShowOptions(false);
      }
      
    } catch (error) {
      console.error('LLM conversation error:', error);
      // Fallback response
      setLlmResponse("I want to understand your situation better. Could you tell me more about what's happening?");
      setUserReason('');
    }
    
    setIsAnalyzing(false);
  };

  const handleStopAttempt = () => {
    // Don't pause the timer - keep it running during the stop dialog
    setShowStopDialog(true);
    setConversationStarted(false);
    setLlmResponse('');
    setUserReason('');
    setShowOptions(false);
    setConversationHistory([]); // Reset conversation history
  };

  const handleStayFocus = () => {
    setShowStopDialog(false);
    setUserReason('');
    setLlmResponse('');
    setShowOptions(false);
    setShowAshesPage(false);
    setConversationStarted(false);
    setConversationHistory([]); // Reset conversation history
    // Timer is already running, no need to restart it
  };

  const handleStopFocus = async () => {
    if (showAshesPage) {
      // Only stop the timer when actually exiting to ashes page
      setIsRunning(false);
      onExit();
      return;
    }
    
    // First time - start the magical conversation
    if (!conversationStarted) {
      setConversationStarted(true);
    }
    
    // Analyze the reason when user clicks "Stop Focus"
    await analyzeStopReason(userReason.trim());
  };

  // Auto-enable options when user types
  const handleReasonChange = (text: string) => {
    setUserReason(text);
    if (text.trim()) {
      setShowOptions(true);
    } else {
      setShowOptions(false);
    }
  };

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsComplete(true);
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining]);

  // Typing animation
  useEffect(() => {
    if (!isRunning || currentCharIndex >= wisdomMessage.length) return;

    const timeout = setTimeout(() => {
      setDisplayedText(prev => prev + wisdomMessage[currentCharIndex]);
      setCurrentCharIndex(prev => prev + 1);
    }, typingSpeed);

    return () => clearTimeout(timeout);
  }, [isRunning, currentCharIndex, wisdomMessage, typingSpeed]);

  // Save wisdom card when session completes
  useEffect(() => {
    if (isComplete) {
      // Save to wisdom collection
      const saveWisdomCard = () => {
        if (typeof window === 'undefined') return;
        try {
          const wisdomCard = {
            id: `${Date.now()}-${activity}`,
            date: new Date(),
            activity,
            duration,
            wisdom: wisdomMessage,
            completed: true
          };

          const existingCards = localStorage.getItem('zen-wisdom-cards');
          const cards = existingCards ? JSON.parse(existingCards) : [];
          cards.push(wisdomCard);
          
          localStorage.setItem('zen-wisdom-cards', JSON.stringify(cards));
        } catch (error) {
          console.error('Failed to save wisdom card:', error);
        }
      };

      saveWisdomCard();

      setTimeout(() => {
        onComplete();
      }, 2000);
    }
  }, [isComplete, onComplete, activity, duration, wisdomMessage]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeRemaining) / (duration * 60)) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-zen-white">
      <AnimatePresence mode="wait">
        {isComplete ? (
          <motion.div
            key="complete"
            className="flex-1 flex flex-col items-center justify-center px-6 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="w-20 h-20 bg-zen-orange rounded-full mx-auto mb-6 flex items-center justify-center">
              <span className="text-white text-2xl">✓</span>
            </div>
            
            <h2 className="text-2xl font-light text-zen-black mb-4">Focus Complete</h2>
            <div className="bg-zen-gray rounded-2xl p-6 mb-8 max-w-sm">
              <p className="text-lg font-light text-zen-black italic">"{wisdomMessage}"</p>
            </div>
            <p className="text-zen-ash text-sm">Your wisdom for {activity}</p>
          </motion.div>
        ) : (
          <motion.div
            key="focus"
            className="flex-1 flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header */}
            <div className="px-6 py-8 text-center">
              <h2 className="text-xl font-medium text-zen-black mb-2 capitalize">{activity}</h2>
              <p className="text-zen-ash text-sm">{duration} minute focus session</p>
            </div>

            {/* Wisdom text - Higher Position */}
            <div className="px-6 py-6 flex items-center justify-center">
              <div className="text-center max-w-md">
                {isRunning ? (
                  <p className="text-2xl font-light text-zen-black leading-relaxed">
                    {displayedText}
                    {currentCharIndex < wisdomMessage.length && (
                      <span className="text-zen-orange animate-pulse">|</span>
                    )}
                  </p>
                ) : (
                  <p className="text-zen-ash italic text-lg">Begin your focus journey</p>
                )}
              </div>
            </div>

            {/* Timer Circle - With Breathing Effect */}
            <div className="flex items-center justify-center px-6 py-6">
              <motion.div 
                className="relative"
                animate={{
                  scale: isRunning ? [1, 1.02, 1] : 1,
                }}
                transition={{
                  duration: 4,
                  repeat: isRunning ? Infinity : 0,
                  ease: "easeInOut"
                }}
              >
                <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#f5f5f5" strokeWidth="2" />
                  <motion.circle
                    cx="50" cy="50" r="45" fill="none" stroke="#ff6b35" strokeWidth="2"
                    strokeLinecap="round" strokeDasharray="283"
                    strokeDashoffset={283 - (283 * progress) / 100}
                    transition={{ duration: 0.5 }}
                  />
                </svg>

                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div 
                    className="text-center"
                    animate={{
                      opacity: isRunning ? [0.8, 1, 0.8] : 1,
                    }}
                    transition={{
                      duration: 4,
                      repeat: isRunning ? Infinity : 0,
                      ease: "easeInOut"
                    }}
                  >
                    <div className="text-3xl font-light text-zen-black mb-2">
                      {formatTime(timeRemaining)}
                    </div>
                    {isRunning && (
                      <motion.div 
                        className="w-2 h-2 bg-zen-orange rounded-full mx-auto"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.6, 1, 0.6]
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      />
                    )}
                  </motion.div>
                </div>
              </motion.div>
            </div>

            {/* Controls */}
            <div className="px-6 pb-8">
              <div className="flex justify-center space-x-6">
                {!isRunning ? (
                  <motion.button
                    onClick={() => setIsRunning(true)}
                    className="w-16 h-16 bg-zen-orange rounded-full flex items-center justify-center shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Play className="text-white ml-1" size={24} />
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={handleStopAttempt}
                    className="w-16 h-16 bg-zen-ash rounded-full flex items-center justify-center shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Square className="text-white" size={20} />
                  </motion.button>
                )}
              </div>
              
              {/* Small Cancel Button - Only before starting */}
              {!isRunning && (
                <motion.div 
                  className="flex justify-center mt-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <motion.button
                    onClick={onBack}
                    className="text-zen-ash text-xs px-4 py-2 rounded-full hover:bg-zen-gray hover:bg-opacity-10 transition-all duration-200 flex items-center space-x-1"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X size={12} />
                    <span>Cancel</span>
                  </motion.button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stop Dialog Modal */}
      <AnimatePresence>
        {showStopDialog && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-6 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {showAshesPage ? (
                <div className="text-center">
                  <div className="text-4xl mb-4">💨</div>
                  <h3 className="text-xl font-medium text-zen-black mb-4">Focus Dissolved</h3>
                  <p className="text-zen-ash mb-6">Your intention has turned to ash. Come back when you're ready to commit.</p>
                  <button
                    onClick={() => onExit()}
                    className="w-full py-3 bg-zen-ash text-white rounded-xl"
                  >
                    Return When Ready
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Magical conversation display */}
                  <div className="space-y-3">
                    {/* Initial question - only show if conversation hasn't started */}
                    <AnimatePresence>
                      {!conversationStarted && (
                        <motion.div 
                          className="flex items-start space-x-3"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.4 }}
                        >
                          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1 relative">
                            <div className="w-8 h-8 border border-zen-orange border-opacity-20 rounded-full absolute"></div>
                            <div className="w-6 h-6 border border-zen-orange border-opacity-40 rounded-full absolute"></div>
                            <div className="w-4 h-4 bg-zen-orange rounded-full"></div>
                          </div>
                          <div className="flex-1">
                            <p className="text-zen-black text-sm leading-relaxed">
                              Why do you want to stop focusing?
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* LLM Response - magical appearance */}
                    <AnimatePresence>
                      {llmResponse && (
                        <motion.div 
                          className="flex items-start space-x-3"
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                        >
                          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1 relative">
                            <div className="w-8 h-8 border border-zen-orange border-opacity-20 rounded-full absolute"></div>
                            <div className="w-6 h-6 border border-zen-orange border-opacity-40 rounded-full absolute"></div>
                            <div className="w-4 h-4 bg-zen-orange rounded-full"></div>
                          </div>
                          <div className="flex-1">
                            <motion.p 
                              className="text-zen-black text-sm leading-relaxed"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.2, duration: 0.4 }}
                            >
                              {llmResponse}
                            </motion.p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* User input area */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1 relative">
                        <div className="w-6 h-6 border border-zen-ash border-opacity-30 rounded-full absolute"></div>
                        <div className="w-4 h-4 border border-zen-ash border-opacity-50 rounded-full absolute"></div>
                        <div className="w-2 h-2 border border-zen-ash rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={userReason}
                          onChange={(e) => handleReasonChange(e.target.value)}
                          placeholder="Share your thoughts..."
                          className="w-full p-3 border-2 border-zen-gray rounded-xl resize-none h-20 text-sm focus:outline-none focus:border-zen-orange transition-colors"
                          autoFocus
                        />
                      </div>
                    </div>
                    
                    {isAnalyzing && (
                      <motion.div 
                        className="flex items-center justify-center space-x-2 text-zen-ash py-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <motion.div 
                          className="w-2 h-2 bg-zen-orange rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        />
                        <motion.div 
                          className="w-2 h-2 bg-zen-orange rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                        />
                        <motion.div 
                          className="w-2 h-2 bg-zen-orange rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                        />
                        <span className="text-xs ml-2">pondering...</span>
                      </motion.div>
                    )}
                  </div>
                  
                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={handleStayFocus}
                      className={`py-3 rounded-xl font-medium transition-all ${
                        showOptions
                          ? 'bg-zen-orange text-white hover:bg-opacity-90 shadow-sm'
                          : 'bg-zen-gray text-zen-ash cursor-not-allowed'
                      }`}
                      disabled={!showOptions}
                    >
                      Stay Focus
                    </button>
                    <button
                      onClick={handleStopFocus}
                      disabled={!showOptions || isAnalyzing}
                      className={`py-3 rounded-xl font-medium transition-all ${
                        showOptions && !isAnalyzing
                          ? 'bg-zen-ash text-white hover:bg-opacity-90 shadow-sm'
                          : 'bg-zen-gray text-zen-ash cursor-not-allowed'
                      }`}
                    >
                      Stop Focus
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
