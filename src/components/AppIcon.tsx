import { useState } from 'react';
import { isSafeAssetUrl } from '../types';

interface AppIconProps {
  src?: string;
  name: string;
  sizeClass?: string;
  textClass?: string;
}

export function AppIcon({
  src,
  name,
  sizeClass = 'w-14 h-14',
  textClass = 'text-lg',
}: AppIconProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && isSafeAssetUrl(src) ? src : '';

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'AK';

  if (!validSrc || failed) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#0F172A] flex items-center justify-center font-display font-bold text-white shadow-sm ${textClass} select-none`}
        aria-hidden="true"
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={`${name} icon`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-2xl object-cover bg-slate-100 border border-slate-200/80 shadow-xs`}
    />
  );
}
