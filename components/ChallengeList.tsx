import React from 'react';
import { Challenge, ChallengeStatus } from '../types';
import ChallengeCard from './ChallengeCard';

interface ChallengeListProps {
  challenges: Challenge[];
  updateChallengeStatus: (id: string, status: ChallengeStatus) => void;
}

const ChallengeList: React.FC<ChallengeListProps> = ({ challenges, updateChallengeStatus }) => {
  const pendingChallenges = challenges.filter(c => c.status === ChallengeStatus.Pending);
  const completedChallenges = challenges.filter(c => c.status === ChallengeStatus.Completed);
  
  if (challenges.length === 0) {
    return (
       <div className="text-center bg-white p-12 rounded-2xl shadow-lg">
          <h3 className="text-xl font-bold text-slate-800">No challenges yet!</h3>
          <p className="text-slate-500 mt-2">Use the form above to create your first Tiny Win for your child.</p>
       </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
         <h2 className="text-2xl font-bold text-slate-800 mb-4">Active Challenges</h2>
         {pendingChallenges.length > 0 ? (
            <div className="space-y-4">
              {pendingChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} updateChallengeStatus={updateChallengeStatus} />
              ))}
            </div>
         ) : (
            <p className="text-slate-500 italic">No active challenges. Time to create a new one!</p>
         )}
      </div>
      {completedChallenges.length > 0 && (
        <div>
           <h2 className="text-2xl font-bold text-slate-800 mb-4">Completed Wins!</h2>
           <div className="space-y-4">
              {completedChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} updateChallengeStatus={updateChallengeStatus} />
              ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default ChallengeList;
