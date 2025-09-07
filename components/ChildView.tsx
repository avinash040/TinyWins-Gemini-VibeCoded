import React from 'react';
import { Challenge, ChallengeMode, ChildFacingContent, ChildFacingContentType, GeneratedGameContent } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';

const renderAdventure = (content: ChildFacingContent) => {
    switch(content.type) {
        case ChildFacingContentType.Comic:
             return <img src={`data:image/png;base64,${content.imageUrl}`} alt={content.title} className="rounded-2xl border-8 border-white shadow-xl max-w-lg w-full" />;
        case ChildFacingContentType.VideoCartoon:
            if (content.videoUrl && content.videoUrl !== 'error') {
                return <video src={content.videoUrl} controls className="rounded-2xl border-8 border-white shadow-xl max-w-lg w-full"></video>;
            }
            return <div className="text-center p-12 bg-white rounded-3xl shadow-xl"><h2 className="text-2xl font-bold text-slate-700 animate-pulse">Your cartoon is being created...</h2></div>;
        case ChildFacingContentType.VideoGame:
            const gameContent = content as GeneratedGameContent;
            return (
                <div className="w-full h-full bg-slate-800 rounded-2xl shadow-xl border-8 border-white overflow-hidden">
                    <iframe
                        srcDoc={gameContent.htmlContent}
                        title={gameContent.title}
                        sandbox="allow-scripts"
                        className="w-full h-full border-0"
                    />
                </div>
            );
        default:
            return null;
    }
}

interface ChildViewProps {
  challenges: Challenge[];
}

const ChildView: React.FC<ChildViewProps> = ({ challenges }) => {
  const activeChallenges = challenges.filter(c => c.status === 'pending' && c.mode === ChallengeMode.ChildFacing);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
       <header className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-white rounded-full p-4 mb-4 shadow-lg">
          <SparklesIcon className="w-12 h-12 text-yellow-400" />
        </div>
        <h1 className="text-5xl font-extrabold text-slate-800">Your Adventures!</h1>
      </header>
      
      {activeChallenges.length > 0 ? (
        <div className="space-y-12 w-full flex flex-col items-center">
            {activeChallenges.map(challenge => {
                const content = challenge.aiContent as ChildFacingContent;
                if (!content) return null;
                return (
                    <div key={challenge.id} className="flex flex-col items-center gap-6 w-full max-w-md">
                        <h2 className="text-3xl font-bold text-center text-slate-700">Your Challenge: <br/> <span className="text-amber-600">{challenge.text}</span></h2>
                        <div className="w-full aspect-[4/5]">
                            {renderAdventure(content)}
                        </div>
                    </div>
                );
            })}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-3xl shadow-xl">
            <h2 className="text-3xl font-bold text-slate-800">All Done!</h2>
            <p className="text-slate-500 mt-2 text-lg">You've completed all your adventures. Great job!</p>
        </div>
      )}
    </div>
  );
};

export default ChildView;