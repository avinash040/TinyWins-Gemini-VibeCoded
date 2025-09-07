import React from 'react';

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-7.19c-2.66 1.683-5.84 2.404-9.042 2.404a.75.75 0 01-.748-.676l-.002-.001A.752.752 0 010 16.5c0-1.32.261-2.593.748-3.752A9.753 9.753 0 013 9.75c0-1.32.261-2.593.748-3.752a.75.75 0 01.748-.676l.003.001c3.202 0 6.382.721 9.042 2.404V7.584z"
      clipRule="evenodd"
    />
  </svg>
);
