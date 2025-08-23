import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LaunchPageProps {
  onStartFocus: () => void;
  onViewCollection: () => void;
}

export default function LaunchPage({ onStartFocus, onViewCollection }: LaunchPageProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-zen-white relative">
      {/* App title */}
      <motion.div
        className="text-center mb-20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-3xl font-light text-zen-black mb-4">Zen Focus</h1>
        <p className="text-zen-ash text-sm">Pay complete attention</p>
      </motion.div>

      {/* Main focus button with water ripple animation */}
      <div className="relative">
        {/* Ripple animations */}
        <motion.div
          className="absolute inset-0 rounded-full bg-zen-orange opacity-20"
          animate={{
            scale: [1, 1.4, 1.8],
            opacity: [0.3, 0.15, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
        <motion.div
          className="absolute inset-0 rounded-full bg-zen-orange opacity-30"
          animate={{
            scale: [1, 1.2, 1.5],
            opacity: [0.4, 0.2, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeOut",
            delay: 0.5
          }}
        />
        <motion.div
          className="absolute inset-0 rounded-full bg-zen-orange opacity-40"
          animate={{
            scale: [1, 1.1, 1.3],
            opacity: [0.5, 0.25, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: 1
          }}
        />

        {/* Main button */}
        <motion.button
          onClick={onStartFocus}
          className="relative w-32 h-32 bg-zen-orange rounded-full shadow-lg flex items-center justify-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <span className="text-white text-lg font-medium">Focus</span>
        </motion.button>
      </div>

      {/* Subtle guidance text */}
      <motion.p
        className="text-zen-ash text-xs text-center mt-20 max-w-xs leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1 }}
      >
        Find your flow through mindful attention.<br />
        Receive wisdom as you focus.
      </motion.p>

      {/* Collection button at bottom */}
      <motion.button
        onClick={onViewCollection}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-2 px-6 py-3 rounded-full bg-zen-gray bg-opacity-10 hover:bg-opacity-20 transition-all duration-200 border border-zen-gray border-opacity-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        <Sparkles className="text-zen-orange" size={16} />
        <span className="text-zen-black text-sm font-medium">My Collection</span>
      </motion.button>
    </div>
  );
}
