import React from 'react';
import { Challenge, ChallengeStatus } from '../types';
import ChallengeForm from './ChallengeForm';
import ChallengeList from './ChallengeList';
import { SparklesIcon } from './icons/SparklesIcon';

interface ParentDashboardProps {
  challenges: Challenge[];
  addChallenge: (challenge: Challenge) => void;
  updateChallengeStatus: (id: string, status: ChallengeStatus) => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ challenges, addChallenge, updateChallengeStatus }) => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <header className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-slate-800 rounded-full p-2 mb-4">
          <SparklesIcon className="w-10 h-10 text-yellow-300" />
        </div>
        <h1 className="text-5xl font-extrabold text-slate-800">Tiny Wins Dashboard</h1>
        <p className="text-slate-500 mt-2">Create and manage challenges for your little one.</p>
      </header>
      <main>
        <ChallengeForm addChallenge={addChallenge} />
        <ChallengeList challenges={challenges} updateChallengeStatus={updateChallengeStatus} />
      </main>
    </div>
  );
};

export default ParentDashboard;
