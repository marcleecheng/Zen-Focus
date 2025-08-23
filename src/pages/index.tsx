import { useState } from 'react';
import ZenLayout from '@/components/ZenLayout';
import LaunchPage from '@/components/ActivitySelector'; // Actually LaunchPage now
import SetupPage from '@/components/WisdomCursor'; // Actually SetupPage now  
import FocusPage from '@/components/FocusSession'; // Actually FocusPage now
import WisdomCollection from '@/components/WisdomCollection';

type AppState = 'launch' | 'setup' | 'focus' | 'collection';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('launch');
  const [sessionConfig, setSessionConfig] = useState({ duration: 5, activity: '' });

  const handleStartFocus = () => {
    setAppState('setup');
  };

  const handleViewCollection = () => {
    setAppState('collection');
  };

  const handleStartSession = (duration: number, activity: string) => {
    setSessionConfig({ duration, activity });
    setAppState('focus');
  };

  const handleComplete = () => {
    setAppState('launch');
  };

  const handleExit = () => {
    setAppState('launch');
  };

  const handleBack = () => {
    setAppState('launch');
  };

  const handleBackToSetup = () => {
    setAppState('setup');
  };

  return (
    <ZenLayout title="Zen Focus" description="Pure focus through mindful attention">
      {appState === 'launch' && (
        <LaunchPage 
          onStartFocus={handleStartFocus}
          onViewCollection={handleViewCollection}
        />
      )}

      {appState === 'collection' && (
        <WisdomCollection onBack={handleBack} />
      )}

      {appState === 'setup' && (
        <SetupPage 
          key="setup-page" 
          onStartSession={handleStartSession}
          onBack={handleBack}
        />
      )}

      {appState === 'focus' && (
        <FocusPage 
          duration={sessionConfig.duration}
          activity={sessionConfig.activity}
          onComplete={handleComplete}
          onExit={handleExit}
          onBack={handleBackToSetup}
        />
      )}
    </ZenLayout>
  );
}
