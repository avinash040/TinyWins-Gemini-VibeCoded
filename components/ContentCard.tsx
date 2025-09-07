import React from 'react';

interface ContentCardProps {
  title: string;
  subtitle: string;
  content: string;
  icon: React.ReactNode;
  color: 'sky' | 'amber';
}

const ContentCard: React.FC<ContentCardProps> = ({ title, subtitle, content, icon, color }) => {
    const colors = {
        sky: {
            bg: 'bg-sky-100',
            border: 'border-sky-200',
            text: 'text-sky-800',
            iconBg: 'bg-sky-200',
            iconText: 'text-sky-600',
        },
        amber: {
            bg: 'bg-amber-100',
            border: 'border-amber-200',
            text: 'text-amber-800',
            iconBg: 'bg-amber-200',
            iconText: 'text-amber-600',
        }
    };
    const theme = colors[color];

  return (
    <div className={`w-full max-w-sm rounded-2xl shadow-lg overflow-hidden ${theme.bg} border-4 ${theme.border}`}>
        <div className="p-6">
            <div className="flex items-center mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${theme.iconBg} ${theme.iconText} mr-4`}>
                    {icon}
                </div>
                <div>
                    <h3 className={`text-xs font-bold uppercase ${theme.text}`}>{subtitle}</h3>
                    <h2 className={`text-2xl font-extrabold ${theme.text}`}>{title}</h2>
                </div>
            </div>
            <p className="text-slate-700 whitespace-pre-wrap">{content}</p>
        </div>
    </div>
  );
};

export default ContentCard;
