import React, { useState } from 'react';
import { Challenge, ChallengeMode, AIContent, ChallengeStatus, ChildFacingContentType, ParentFacingContentType } from '../types';
import { generateExpertPlan, generateComic, startVideoCartoonGeneration, generateGameCode, generateParentGame, generateParentStory, generateParentSong } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';

// Child-Facing Icons
const ComicIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M7 3.5A1.5 1.5 0 018.5 2h3A1.5 1.5 0 0113 3.5v1.586a.75.75 0 00.22.53l4.25 4.25a.75.75 0 000 1.06l-4.25 4.25a.75.75 0 00-.22.53V16.5A1.5 1.5 0 0111.5 18h-3A1.5 1.5 0 017 16.5v-1.586a.75.75 0 00-.22-.53L2.53 10.12a.75.75 0 000-1.06l4.25-4.25a.75.75 0 00.22-.53V3.5z" /></svg>;
const VideoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M3.5 2.75a.75.75 0 00-1.5 0v14.5a.75.75 0 001.5 0v-4.887a2.25 2.25 0 011.834-2.235l5.433-.905a2.25 2.25 0 012.433 2.065l.334 3.005a2.25 2.25 0 01-2.235 2.566l-5.433.905A2.25 2.25 0 013.5 12.637V2.75z" /></svg>;
const GameIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10 2a.75.75 0 01.75.75v.784c.484.095.95.24 1.386.43l.71-.71a.75.75 0 011.06 1.06l-.71.71c.19.435.335.901.43 1.385h.785a.75.75 0 010 1.5h-.785a5.495 5.495 0 01-.43 1.386l.71.71a.75.75 0 11-1.06 1.06l-.71-.71a5.495 5.495 0 01-1.386.43v.785a.75.75 0 01-1.5 0v-.785a5.495 5.495 0 01-1.386-.43l-.71.71a.75.75 0 11-1.06-1.06l.71-.71a5.495 5.495 0 01-.43-1.386H4.25a.75.75 0 010-1.5h.785c.095-.484.24-.95.43-1.386l-.71-.71a.75.75 0 011.06-1.06l.71.71c.436-.19.902-.335 1.386-.43V2.75A.75.75 0 0110 2zM8.5 7.5a.75.75 0 00-1.5 0v5a.75.75 0 001.5 0v-5zM11.5 7.5a.75.75 0 00-1.5 0v5a.75.75 0 001.5 0v-5z" /></svg>;

// Parent-Facing Icons
const ExpertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-5.5-2.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM10 12a5.99 5.99 0 00-4.793 2.39A6.483 6.483 0 0010 16.5a6.483 6.483 0 004.793-2.11A5.99 5.99 0 0010 12z" clipRule="evenodd" /></svg>;
const ParentGameIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M15.5 2.75a.75.75 0 00-1.5 0v1.256a.75.75 0 01-.53.707l-7 2.5A.75.75 0 006 8v3.856a.75.75 0 00.97.74L14 11.21v2.04a.75.75 0 001.5 0V2.75z" /><path d="M4 11.5A2.5 2.5 0 001.5 14v1.5A2.5 2.5 0 004 18h12a2.5 2.5 0 002.5-2.5v-1.5a2.5 2.5 0 00-2.5-2.5h-3.528l-6.17-2.204A2.25 2.25 0 004 9.356V11.5z" /></svg>;
const ParentStoryIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
const SongIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" /></svg>;


const adventureTypes = [
    { type: ChildFacingContentType.VideoGame, label: 'Dynamic Game', icon: <GameIcon /> },
    { type: ChildFacingContentType.Comic, label: 'Comic Strip', icon: <ComicIcon /> },
    { type: ChildFacingContentType.VideoCartoon, label: 'Video Cartoon', icon: <VideoIcon /> },
];

const parentResourceTypes = [
    { type: ParentFacingContentType.ExpertPlan, label: 'Expert Plan', icon: <ExpertIcon /> },
    { type: ParentFacingContentType.GameIdea, label: 'Game Idea', icon: <ParentGameIcon /> },
    { type: ParentFacingContentType.Story, label: 'Fun Story', icon: <ParentStoryIcon /> },
    { type: ParentFacingContentType.Song, label: 'Simple Song', icon: <SongIcon /> }
];

interface ChallengeFormProps {
  addChallenge: (challenge: Challenge) => void;
}

const ChallengeForm: React.FC<ChallengeFormProps> = ({ addChallenge }) => {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<ChallengeMode>(ChallengeMode.ChildFacing);
  const [childContentMode, setChildContentMode] = useState<ChildFacingContentType>(ChildFacingContentType.VideoGame);
  const [parentContentMode, setParentContentMode] = useState<ParentFacingContentType>(ParentFacingContentType.ExpertPlan);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      let aiContent: AIContent | null = null;
      if (mode === ChallengeMode.ChildFacing) {
        switch (childContentMode) {
            case ChildFacingContentType.Comic:
                aiContent = { type: childContentMode, ...(await generateComic(text)) };
                break;
            case ChildFacingContentType.VideoGame:
                 aiContent = await generateGameCode(text);
                break;
            case ChildFacingContentType.VideoCartoon:
                const operation = await startVideoCartoonGeneration(text);
                aiContent = {
                    type: ChildFacingContentType.VideoCartoon,
                    title: `A cartoon about ${text}`,
                    operation: operation,
                };
                break;
        }
      } else { // Parent Facing
        switch (parentContentMode) {
            case ParentFacingContentType.ExpertPlan:
                aiContent = { type: parentContentMode, ...(await generateExpertPlan(text)) };
                break;
            case ParentFacingContentType.GameIdea:
                aiContent = { type: parentContentMode, ...(await generateParentGame(text)) };
                break;
            case ParentFacingContentType.Story:
                aiContent = { type: parentContentMode, ...(await generateParentStory(text)) };
                break;
            case ParentFacingContentType.Song:
                aiContent = { type: parentContentMode, ...(await generateParentSong(text)) };
                break;
        }
      }

      if (aiContent) {
          addChallenge({
            id: Date.now().toString(),
            text,
            mode,
            childContentMode: mode === ChallengeMode.ChildFacing ? childContentMode : undefined,
            parentContentMode: mode === ChallengeMode.ParentFacing ? parentContentMode : undefined,
            status: ChallengeStatus.Pending,
            aiContent,
          });
          setText('');
      }

    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred.");
        }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Create a New Challenge</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="challenge-text" className="block text-sm font-semibold text-slate-600 mb-1">Challenge</label>
          <input
            id="challenge-text" type="text" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="e.g., Eat all your broccoli"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
            disabled={isLoading}
          />
        </div>
        <div>
          <span className="block text-sm font-semibold text-slate-600 mb-2">Mode</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button type="button" onClick={() => setMode(ChallengeMode.ChildFacing)}
              className={`p-3 rounded-lg border-2 text-left transition ${mode === ChallengeMode.ChildFacing ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}
              disabled={isLoading}>
              <h3 className="font-bold text-sky-800">Child-Facing</h3>
              <p className="text-sm text-slate-500">AI generates a fun adventure for your child.</p>
            </button>
            <button type="button" onClick={() => setMode(ChallengeMode.ParentFacing)}
              className={`p-3 rounded-lg border-2 text-left transition ${mode === ChallengeMode.ParentFacing ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}
              disabled={isLoading}>
              <h3 className="font-bold text-indigo-800">Parent-Facing</h3>
              <p className="text-sm text-slate-500">AI generates expert tips and activities for you.</p>
            </button>
          </div>
        </div>

        {mode === ChallengeMode.ChildFacing && (
            <div>
                <span className="block text-sm font-semibold text-slate-600 mb-2">Adventure Type</span>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {adventureTypes.map(({ type, label, icon }) => (
                         <button
                            key={type} type="button" onClick={() => setChildContentMode(type)}
                            className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center text-center transition ${childContentMode === type ? 'border-sky-500 bg-sky-100' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                            disabled={isLoading}>
                           <div className="text-sky-600 mb-1">{icon}</div>
                           <span className="text-xs font-bold text-slate-700">{label}</span>
                         </button>
                    ))}
                </div>
            </div>
        )}

        {mode === ChallengeMode.ParentFacing && (
             <div>
                <span className="block text-sm font-semibold text-slate-600 mb-2">Resource Type</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {parentResourceTypes.map(({ type, label, icon }) => (
                         <button
                            key={type} type="button" onClick={() => setParentContentMode(type)}
                            className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center text-center transition ${parentContentMode === type ? 'border-indigo-500 bg-indigo-100' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                            disabled={isLoading}>
                           <div className="text-indigo-600 mb-1">{icon}</div>
                           <span className="text-xs font-bold text-slate-700">{label}</span>
                         </button>
                    ))}
                </div>
            </div>
        )}

        <div>
          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
            disabled={isLoading || !text.trim()}>
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating Tiny Win...
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5 mr-2" />
                Create & Generate Plan
              </>
            )}
          </button>
        </div>
         {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
      </form>
    </div>
  );
};

export default ChallengeForm;
