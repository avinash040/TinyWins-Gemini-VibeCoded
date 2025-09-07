import React, { useState, useEffect } from 'react';
import { Challenge, ChallengeMode, ChallengeStatus, ChildFacingContent, ParentFacingContent, ChildFacingContentType, ComicContent, VideoCartoonContent, GeneratedGameContent, ParentFacingContentType, ExpertPlanContent, ParentGameIdeaContent, ParentStoryContent, ParentSongContent } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { SparklesIcon } from './icons/SparklesIcon';

// Video Loading Component
const videoLoadingMessages = [
    "Our magical elves are drawing your cartoon...",
    "Stirring the colors and adding some sparkle...",
    "Animating your adventure, please wait!",
    "The director is yelling 'Action!'...",
    "Just a few more moments of movie magic..."
];

const VideoLoader: React.FC = () => {
    const [message, setMessage] = useState(videoLoadingMessages[0]);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setMessage(prev => {
                const currentIndex = videoLoadingMessages.indexOf(prev);
                const nextIndex = (currentIndex + 1) % videoLoadingMessages.length;
                return videoLoadingMessages[nextIndex];
            });
        }, 3000);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="text-center p-4 bg-slate-50 rounded-lg">
            <SparklesIcon className="w-8 h-8 text-yellow-400 mx-auto mb-2 animate-pulse" />
            <p className="text-slate-600 font-semibold text-sm">{message}</p>
        </div>
    );
};

// Child Content Renderers
const renderComic = (content: ComicContent) => (
    <div>
        <h4 className="font-bold text-sky-700 mb-2">{content.title}</h4>
        <img src={`data:image/png;base64,${content.imageUrl}`} alt={content.title} className="rounded-lg border-4 border-white shadow-md w-full" />
    </div>
);

const renderVideoCartoon = (content: VideoCartoonContent) => {
    if (content.videoUrl && content.videoUrl !== 'error') {
        return (
            <div>
                <h4 className="font-bold text-sky-700 mb-2">{content.title}</h4>
                <video src={content.videoUrl} controls className="w-full rounded-lg border-4 border-white shadow-md"></video>
            </div>
        );
    }
    if (content.videoUrl === 'error') {
        return <p className="text-red-500 text-sm">Sorry, there was an error creating the video.</p>;
    }
    return <VideoLoader />;
};

const renderGeneratedGame = (content: GeneratedGameContent) => {
    return (
        <div className="bg-sky-50 p-3 rounded-lg border border-sky-200">
            <h4 className="font-bold text-sky-700">Generated Game:</h4>
            <p className="text-slate-600 italic">"{content.title}"</p>
            <p className="text-xs text-slate-400 mt-2">The playable game will appear in the Child View.</p>
        </div>
    );
};

const renderChildContent = (content: ChildFacingContent) => {
    switch (content.type) {
        case ChildFacingContentType.Comic: return renderComic(content as ComicContent);
        case ChildFacingContentType.VideoCartoon: return renderVideoCartoon(content as VideoCartoonContent);
        case ChildFacingContentType.VideoGame: return renderGeneratedGame(content as GeneratedGameContent);
        default: return <p className="text-slate-500">Unknown content type.</p>;
    }
};

// Parent Content Renderers
const renderExpertPlan = (content: ExpertPlanContent) => (
  <div className="space-y-4">
    <div>
      <h4 className="font-bold text-indigo-700 mb-2">Expert Tips</h4>
      <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
        {content.tips.map((tip, index) => <li key={index}>{tip}</li>)}
      </ul>
    </div>
    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
      <h4 className="font-bold text-indigo-700 mb-1">{content.activity.name}</h4>
      <p className="text-slate-600 text-sm whitespace-pre-wrap">{content.activity.description}</p>
    </div>
     <div>
      <h4 className="font-bold text-indigo-700 mb-1">Conversation Script</h4>
      <p className="text-slate-600 text-sm italic border-l-4 border-indigo-200 pl-3 whitespace-pre-wrap">"{content.script}"</p>
    </div>
  </div>
);

const renderParentGameIdea = (content: ParentGameIdeaContent) => (
  <div className="space-y-4">
    <h4 className="font-bold text-indigo-700 mb-1">{content.title}</h4>
    <p className="text-slate-600 text-sm whitespace-pre-wrap">{content.description}</p>
    {content.materials.length > 0 && (
        <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
            <h5 className="font-bold text-indigo-700 mb-1 text-sm">What You'll Need:</h5>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
                {content.materials.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        </div>
    )}
  </div>
);

const renderParentStory = (content: ParentStoryContent) => (
    <div>
      <h4 className="font-bold text-indigo-700 mb-1">{content.title}</h4>
      <p className="text-slate-600 text-sm whitespace-pre-wrap">{content.content}</p>
    </div>
);

const renderParentSong = (content: ParentSongContent) => (
    <div>
        <h4 className="font-bold text-indigo-700 mb-1">{content.title}</h4>
        <p className="text-slate-500 text-xs italic mb-2">(To the tune of "{content.tuneSuggestion}")</p>
        <p className="text-slate-600 text-sm whitespace-pre-wrap">{content.lyrics}</p>
    </div>
);


const renderParentContent = (content: ParentFacingContent) => {
    switch(content.type) {
        case ParentFacingContentType.ExpertPlan: return renderExpertPlan(content as ExpertPlanContent);
        case ParentFacingContentType.GameIdea: return renderParentGameIdea(content as ParentGameIdeaContent);
        case ParentFacingContentType.Story: return renderParentStory(content as ParentStoryContent);
        case ParentFacingContentType.Song: return renderParentSong(content as ParentSongContent);
        default: return <p className="text-slate-500">Unknown content type.</p>;
    }
}


interface ChallengeCardProps {
  challenge: Challenge;
  updateChallengeStatus: (id: string, status: ChallengeStatus) => void;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, updateChallengeStatus }) => {
  const isCompleted = challenge.status === ChallengeStatus.Completed;
  const isChildMode = challenge.mode === ChallengeMode.ChildFacing;
  
  const cardBg = isChildMode ? 'bg-sky-100' : 'bg-indigo-100';
  const headerBg = isChildMode ? 'bg-sky-200' : 'bg-indigo-200';
  const modeText = isChildMode ? 'Child-Facing' : 'Parent-Facing';
  const modeTextColor = isChildMode ? 'text-sky-800' : 'text-indigo-800';

  return (
    <div className={`rounded-xl shadow-md overflow-hidden transition-opacity ${isCompleted ? 'opacity-50' : 'opacity-100'}`}>
      <div className={`${headerBg} p-4`}>
        <div className="flex justify-between items-start">
          <div>
            <span className={`text-xs font-bold uppercase ${modeTextColor}`}>{modeText}</span>
            <h3 className="text-xl font-extrabold text-slate-800">{challenge.text}</h3>
          </div>
          {challenge.status === 'pending' && (
             <button
              onClick={() => updateChallengeStatus(challenge.id, ChallengeStatus.Completed)}
              className="bg-white text-slate-700 hover:bg-green-100 hover:text-green-700 font-semibold py-2 px-3 rounded-lg flex items-center text-sm transition"
            >
              <CheckCircleIcon className="w-5 h-5 mr-1.5" /> Mark Done
            </button>
          )}
           {challenge.status === 'completed' && (
             <div className="bg-green-500 text-white font-bold py-1 px-3 rounded-full flex items-center text-sm">
               <CheckCircleIcon className="w-5 h-5 mr-1.5"/> Completed
             </div>
           )}
        </div>
      </div>
      <div className={`${cardBg} p-4`}>
        <h4 className="text-sm font-bold text-slate-500 mb-2 uppercase">AI Generated Plan</h4>
        {challenge.aiContent ? (
          isChildMode ? renderChildContent(challenge.aiContent as ChildFacingContent) : renderParentContent(challenge.aiContent as ParentFacingContent)
        ) : (
          <p className="text-slate-500">No content generated.</p>
        )}
      </div>
    </div>
  );
};

export default ChallengeCard;