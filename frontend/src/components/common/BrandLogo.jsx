import React from 'react';
import { GraduationCap } from 'lucide-react';

export default function BrandLogo({ size = 'md', showText = true }) {
  const boxClass =
    size === 'lg' ? 'h-10 w-10 rounded-xl' : size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const iconClass = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const textClass = size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${boxClass} bg-gradient-to-br from-teal-400 to-teal-600 text-white flex items-center justify-center shadow-sm`}
      >
        <GraduationCap className={iconClass} />
      </span>
      {showText && <span className={`${textClass} font-bold tracking-tight text-slate-900`}>EduSave</span>}
    </span>
  );
}
