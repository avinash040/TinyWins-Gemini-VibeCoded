import React, { useState, useEffect } from 'react';
import ParentDashboard from './components/ParentDashboard';
import ChildView from './components/ChildView';
import { UserRole, Challenge, ChallengeStatus, ChildFacingContentType, VideoCartoonContent } from './types';
import { checkVideoStatus } from './services/geminiService';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>(() => {
      const savedRole = localStorage.getItem('tinyWinsUserRole');
      return (savedRole as UserRole) || UserRole.Parent;
  });

  const [challenges, setChallenges] = useState<Challenge[]>(() => {
      const savedChallenges = localStorage.getItem('tinyWinsChallenges');
      try {
        const parsed = savedChallenges ? JSON.parse(savedChallenges) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
  });

  useEffect(() => {
      localStorage.setItem('tinyWinsChallenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
      localStorage.setItem('tinyWinsUserRole', userRole);
  }, [userRole]);

  // Polling for video generation status
  useEffect(() => {
    const poll = async () => {
      const pendingVideos = challenges.filter(c =>
        c.mode === 'child-facing' &&
        c.childContentMode === ChildFacingContentType.VideoCartoon &&
        c.aiContent && 'operation' in c.aiContent && !(c.aiContent as VideoCartoonContent).videoUrl && (c.aiContent as VideoCartoonContent).operation?.done === false
      );
      
      if (pendingVideos.length === 0) return;

      for (const challenge of pendingVideos) {
        const content = challenge.aiContent as VideoCartoonContent;
        if(content.operation) {
          const updatedOp = await checkVideoStatus(content.operation);
          
          if (updatedOp.done) {
            const videoUri = updatedOp.response?.generatedVideos?.[0]?.video?.uri;
            const videoUrl = videoUri ? `${videoUri}&key=${process.env.API_KEY}` : 'error';

            updateChallenge({
              ...challenge,
              aiContent: { ...content, videoUrl, operation: updatedOp }
            });

          } else if (JSON.stringify(updatedOp) !== JSON.stringify(content.operation)) {
             updateChallenge({
              ...challenge,
              aiContent: { ...content, operation: updatedOp }
            });
          }
        }
      }
    };

    const intervalId = setInterval(poll, 10000); // Check every 10 seconds
    return () => clearInterval(intervalId);
  }, [challenges]);


  const addChallenge = (challenge: Challenge) => {
    setChallenges(prev => [challenge, ...prev]);
  };

  const updateChallenge = (updatedChallenge: Challenge) => {
    setChallenges(prev =>
      prev.map(c => (c.id === updatedChallenge.id ? updatedChallenge : c))
    );
  };

  const updateChallengeStatus = (id: string, status: ChallengeStatus) => {
    const challenge = challenges.find(c => c.id === id);
    if (challenge) {
      updateChallenge({ ...challenge, status });
    }
  };
  
  const RoleSwitcher: React.FC = () => (
     <div className="fixed bottom-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-lg border border-slate-200 z-50">
        <div className="flex gap-1">
            <button 
                onClick={() => setUserRole(UserRole.Parent)}
                className={`px-4 py-2 text-sm font-bold rounded-full transition ${userRole === UserRole.Parent ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
            >
                Parent View
            </button>
             <button 
                onClick={() => setUserRole(UserRole.Child)}
                className={`px-4 py-2 text-sm font-bold rounded-full transition ${userRole === UserRole.Child ? 'bg-amber-500 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
            >
                Child View
            </button>
        </div>
     </div>
  )

  return (
    <>
      <RoleSwitcher />
      {userRole === UserRole.Parent ? (
        <ParentDashboard
          challenges={challenges}
          addChallenge={addChallenge}
          updateChallengeStatus={updateChallengeStatus}
        />
      ) : (
        <ChildView challenges={challenges} />
      )}
    </>
  );
};

export default App;
