import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Book, Brain, PenTool, Dumbbell, Coffee, Plus } from 'lucide-react';

interface SetupPageProps {
  onStartSession: (duration: number, activity: string) => void;
  onBack: () => void;
}

const timeOptions = [5, 10, 15, 25, 30, 45, 60, 90, 120];

const activities = [
  { id: 'reading', name: 'Reading', icon: Book },
  { id: 'meditation', name: 'Meditation', icon: Brain },
  { id: 'writing', name: 'Writing', icon: PenTool },
  { id: 'exercise', name: 'Exercise', icon: Dumbbell },
];

export default function SetupPage({ onStartSession, onBack }: SetupPageProps) {
  const [selectedTime, setSelectedTime] = useState(5);
  const [selectedActivity, setSelectedActivity] = useState('');
  const [customActivity, setCustomActivity] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Ensure no activity is pre-selected on component mount
  React.useEffect(() => {
    setSelectedActivity('');
    setCustomActivity('');
    setShowCustomInput(false);
  }, []);

  const handleStartSession = () => {
    const activity = showCustomInput ? customActivity : selectedActivity;
    if (activity.trim()) {
      onStartSession(selectedTime, activity);
    }
  };

  const canStart = showCustomInput ? customActivity.trim() : selectedActivity;

  return (
    <div className="min-h-screen flex flex-col px-6 py-8 bg-zen-white">


      {/* Time Selection */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <h3 className="text-lg font-medium text-zen-black mb-4 text-center">
          How long focus? <span className="text-zen-orange">{selectedTime} minutes</span>
        </h3>
        
        <div className="relative px-4">
          <input
            type="range"
            min="0"
            max={timeOptions.length - 1}
            value={timeOptions.indexOf(selectedTime)}
            onChange={(e) => setSelectedTime(timeOptions[parseInt(e.target.value)])}
            className="w-full h-2 bg-zen-gray rounded-lg appearance-none cursor-pointer zen-slider"
          />
          
          {/* Time markers */}
          <div className="flex justify-between mt-2 px-1">
            {[5, 15, 30, 60, 120].map((time) => (
              <span key={time} className="text-xs text-zen-ash">{time}m</span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Activity Selection */}
      <motion.div
        className="mb-8 flex-1"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h3 className="text-lg font-medium text-zen-black mb-6 text-center">
          What do you want to do?
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          {activities.map((activity, index) => {
            const IconComponent = activity.icon;
            const isSelected = selectedActivity === activity.id && !showCustomInput;
            
            return (
              <motion.button
                key={activity.id}
                onClick={() => {
                  setSelectedActivity(activity.id);
                  setShowCustomInput(false);
                  setCustomActivity('');
                }}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  isSelected 
                    ? 'border-zen-orange bg-zen-orange bg-opacity-10' 
                    : 'border-zen-gray hover:border-zen-orange hover:border-opacity-50'
                }`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <IconComponent 
                  size={20} 
                  className={`mx-auto mb-2 ${
                    isSelected ? 'text-zen-orange' : 'text-zen-ash'
                  }`} 
                />
                <p className={`text-xs font-medium ${
                  isSelected ? 'text-zen-orange' : 'text-zen-black'
                }`}>
                  {activity.name}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Custom activity option */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          {!showCustomInput ? (
            <button
              onClick={() => setShowCustomInput(true)}
              className="w-full p-4 border-2 border-dashed border-zen-gray rounded-xl hover:border-zen-orange hover:border-opacity-50 transition-all duration-200"
            >
              <Plus size={20} className="mx-auto mb-2 text-zen-ash" />
              <p className="text-xs text-zen-ash">Something else?</p>
            </button>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="What will you focus on?"
                value={customActivity}
                onChange={(e) => setCustomActivity(e.target.value)}
                className="w-full p-4 border-2 border-zen-orange rounded-xl text-center placeholder-zen-ash focus:outline-none focus:ring-2 focus:ring-zen-orange focus:ring-opacity-50"
                autoFocus
              />
              <button
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomActivity('');
                }}
                className="text-sm text-zen-ash underline mx-auto block"
              >
                Choose from icons instead
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Bottom buttons */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <button
          onClick={handleStartSession}
          disabled={!canStart}
          className={`w-full py-4 rounded-xl font-medium text-lg transition-all duration-200 ${
            canStart
              ? 'bg-zen-orange text-white hover:bg-opacity-90 active:scale-98'
              : 'bg-zen-gray text-zen-ash cursor-not-allowed'
          }`}
        >
          Start Focus
        </button>
        
        <button
          onClick={onBack}
          className="w-full py-3 text-zen-ash hover:text-zen-black transition-colors duration-200"
        >
          Back
        </button>
      </motion.div>
    </div>
  );
}
