import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, Sparkles, Crown, Star } from 'lucide-react';

interface WisdomCard {
  id: string;
  date: Date;
  activity: string;
  duration: number;
  wisdom: string;
  completed: boolean;
}

interface WisdomCollectionProps {
  onBack: () => void;
}

export default function WisdomCollection({ onBack }: WisdomCollectionProps) {
  const [cards, setCards] = useState<WisdomCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<WisdomCard | null>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Load saved wisdom cards from localStorage
  useEffect(() => {
    const loadWisdomCards = () => {
      if (typeof window === 'undefined') return;
      try {
        const savedCards = localStorage.getItem('zen-wisdom-cards');
        if (savedCards) {
          const parsed = JSON.parse(savedCards).map((card: any) => ({
            ...card,
            date: new Date(card.date)
          }));
          setCards(parsed.sort((a: WisdomCard, b: WisdomCard) => b.date.getTime() - a.date.getTime()));
        }
      } catch (error) {
        console.error('Failed to load wisdom cards:', error);
      }
    };

    loadWisdomCards();
  }, []);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  const getActivityEmoji = (activity: string): string => {
    const emojis: Record<string, string> = {
      reading: '📚',
      meditation: '🧘',
      writing: '✍️',
      exercise: '💪',
      work: '💼',
      study: '📖',
      relax: '🌸'
    };
    return emojis[activity.toLowerCase()] || '🎯';
  };

  const totalMinutes = cards.reduce((sum, card) => sum + (card.completed ? card.duration : 0), 0);
  const completedSessions = cards.filter(card => card.completed).length;

  return (
    <div className="min-h-screen bg-zen-white">
      {/* Header */}
      <div className="px-6 py-8 border-b border-zen-gray border-opacity-20">
        <div className="flex items-center justify-between mb-6">
          <motion.button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-zen-gray hover:bg-opacity-20 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="text-zen-ash" size={20} />
          </motion.button>
          
          <motion.button
            onClick={() => setShowPremiumModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-zen-orange to-amber-500 text-white rounded-xl text-sm font-medium shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Crown size={16} />
            <span>Premium</span>
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-3xl font-light text-zen-black mb-3">Wisdom Collection</h1>
          <p className="text-zen-ash text-sm">Your journey of mindful focus</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 gap-4 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="bg-zen-gray bg-opacity-10 rounded-2xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="text-zen-orange" size={16} />
              <span className="text-zen-ash text-xs font-medium">Total Focus</span>
            </div>
            <p className="text-2xl font-light text-zen-black">{totalMinutes}<span className="text-sm text-zen-ash ml-1">min</span></p>
          </div>
          
          <div className="bg-zen-gray bg-opacity-10 rounded-2xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="text-zen-orange" size={16} />
              <span className="text-zen-ash text-xs font-medium">Sessions</span>
            </div>
            <p className="text-2xl font-light text-zen-black">{completedSessions}</p>
          </div>
        </motion.div>
      </div>

      {/* Cards Grid */}
      <div className="px-6 py-6">
        {cards.length === 0 ? (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="w-20 h-20 bg-zen-gray bg-opacity-20 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Sparkles className="text-zen-ash opacity-50" size={32} />
            </div>
            <h3 className="text-xl font-light text-zen-black mb-3">Begin Your Journey</h3>
            <p className="text-zen-ash text-sm max-w-sm mx-auto leading-relaxed">
              Complete your first focus session to start collecting wisdom cards. Each session rewards you with personalized insights.
            </p>
          </motion.div>
        ) : (
          <motion.div
            className="grid gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {cards.map((card, index) => (
              <motion.div
                key={card.id}
                className={`bg-white rounded-3xl p-6 border border-zen-gray border-opacity-20 cursor-pointer ${
                  card.completed ? 'shadow-sm' : 'opacity-60'
                }`}
                style={{
                  boxShadow: card.completed ? "0 8px 20px rgba(0,0,0,0.08)" : "none"
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={card.completed ? { scale: 1.02, y: -2 } : {}}
                whileTap={card.completed ? { scale: 0.98 } : {}}
                onClick={() => card.completed && setSelectedCard(card)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-zen-gray bg-opacity-20 rounded-2xl flex items-center justify-center">
                      <span className="text-xl">{getActivityEmoji(card.activity)}</span>
                    </div>
                    <div>
                      <h3 className="font-medium text-zen-black capitalize">{card.activity}</h3>
                      <div className="flex items-center space-x-2 text-xs text-zen-ash">
                        <Calendar size={12} />
                        <span>{formatDate(card.date)}</span>
                        <span>•</span>
                        <span>{card.duration} min</span>
                      </div>
                    </div>
                  </div>
                  
                  {card.completed && (
                    <div className="w-6 h-6 bg-zen-orange rounded-full flex items-center justify-center">
                      <Star className="text-white" size={12} />
                    </div>
                  )}
                </div>

                {card.completed ? (
                  <p className="text-zen-black text-sm leading-relaxed font-light italic">
                    "{card.wisdom}"
                  </p>
                ) : (
                  <p className="text-zen-ash text-sm italic">
                    Session incomplete
                  </p>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Card Detail Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-6 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 max-w-sm w-full relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Decorative elements */}
              <div className="absolute top-6 right-6 w-2 h-2 bg-zen-orange rounded-full opacity-30"></div>
              <div className="absolute bottom-6 left-6 w-1 h-1 bg-zen-orange rounded-full opacity-20"></div>

              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-zen-gray bg-opacity-20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl">{getActivityEmoji(selectedCard.activity)}</span>
                </div>
                <h3 className="text-xl font-light text-zen-black capitalize mb-2">{selectedCard.activity}</h3>
                <div className="flex items-center justify-center space-x-2 text-xs text-zen-ash">
                  <Calendar size={12} />
                  <span>{formatDate(selectedCard.date)}</span>
                  <span>•</span>
                  <span>{selectedCard.duration} minutes</span>
                </div>
              </div>

              <div className="mb-8">
                <p className="text-lg font-light text-zen-black leading-relaxed tracking-wide text-center">
                  "{selectedCard.wisdom}"
                </p>
              </div>

              <div className="w-12 h-px bg-zen-orange mx-auto opacity-30 mb-6"></div>

              <button
                onClick={() => setSelectedCard(null)}
                className="w-full py-3 text-zen-ash text-sm font-light hover:text-zen-black transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Modal */}
      <AnimatePresence>
        {showPremiumModal && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-6 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPremiumModal(false)}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 max-w-sm w-full"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-zen-orange to-amber-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                  <Crown className="text-white" size={24} />
                </div>
                
                <h3 className="text-xl font-medium text-zen-black mb-3">Premium Features</h3>
                <p className="text-zen-ash text-sm mb-6 leading-relaxed">
                  Unlock advanced analytics, personalized wisdom, custom activities, and more mindful features.
                </p>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center space-x-3 text-sm text-zen-black">
                    <Star className="text-zen-orange" size={16} />
                    <span>Advanced focus analytics</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-zen-black">
                    <Star className="text-zen-orange" size={16} />
                    <span>AI-powered personalized wisdom</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-zen-black">
                    <Star className="text-zen-orange" size={16} />
                    <span>Custom activities & goals</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-zen-black">
                    <Star className="text-zen-orange" size={16} />
                    <span>Export & sync your collection</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button className="w-full py-3 bg-gradient-to-r from-zen-orange to-amber-500 text-white rounded-xl font-medium opacity-50 cursor-not-allowed">
                    Coming Soon
                  </button>
                  <button
                    onClick={() => setShowPremiumModal(false)}
                    className="w-full py-3 text-zen-ash text-sm font-light hover:text-zen-black transition-colors"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

