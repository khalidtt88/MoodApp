import { useState } from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ringClass?: string;
  online?: boolean;
}

export function UserAvatar({
  src,
  name,
  size = 'md',
  ringClass = '',
  online,
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeMap = {
    xs: 'h-7 w-7 text-[11px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-20 w-20 text-xl',
  };

  // Deterministic cool slate/blue gradient for monogram avatars
  const paletteIndex =
    name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
  const monogramBg = [
    'bg-gradient-to-br from-blue-600 to-indigo-700 text-white',
    'bg-gradient-to-br from-emerald-600 to-teal-700 text-white',
    'bg-gradient-to-br from-amber-600 to-orange-700 text-white',
    'bg-gradient-to-br from-slate-600 to-slate-800 text-white',
  ][paletteIndex];

  const ringStyle = ringClass
    ? `ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0B0E14] ${ringClass}`
    : '';

  return (
    <div className="relative inline-flex shrink-0">
      {src && !imgFailed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${sizeMap[size]} ${ringStyle} rounded-full object-cover bg-slate-200 dark:bg-slate-800`}
        />
      ) : (
        <div
          aria-label={name}
          className={`${sizeMap[size]} ${ringStyle} ${monogramBg} rounded-full flex items-center justify-center font-display font-semibold select-none`}
        >
          {initials || 'M'}
        </div>
      )}
      {online && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0B0E14]"
        />
      )}
    </div>
  );
}
