
import React from 'react';
import { Paragraph } from '../types';

interface ParagraphCardProps {
  paragraph: Paragraph;
  onSpeak: (text: string) => void;
}

const ParagraphCard: React.FC<ParagraphCardProps> = ({ paragraph, onSpeak }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
      <div className="p-6 space-y-4">
        {paragraph.sentences.map((sentence, index) => (
          <div key={index} className="group relative border-l-2 border-transparent hover:border-indigo-300 pl-4 transition-colors">
            {/* English Sentence */}
            <div className="flex justify-between items-start gap-3">
              <p className="text-lg text-slate-800 font-medium leading-relaxed">
                {sentence.en}
              </p>
              <button
                onClick={() => onSpeak(sentence.en)}
                className="opacity-0 group-hover:opacity-100 flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                title="聆聽英文發音"
              >
                <i className="fa-solid fa-volume-high text-xs"></i>
              </button>
            </div>
            
            {/* Chinese Translation */}
            <p className="mt-1 text-slate-500 text-base italic font-normal">
              {sentence.zh}
            </p>
          </div>
        ))}

        {/* Key Point Summary */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 mb-2">
            <i className="fa-solid fa-lightbulb text-sm"></i>
            <span className="text-xs font-bold uppercase tracking-wider">段落重點摘要</span>
          </div>
          <div className="bg-indigo-50/50 p-4 rounded-xl text-slate-700 text-sm leading-relaxed border border-indigo-100/50">
            {paragraph.keyPoint}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParagraphCard;
