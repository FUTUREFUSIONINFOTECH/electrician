import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 border border-slate-200 text-slate-500 p-4 text-center ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-1.5 text-slate-400" />
        <span className="text-xs font-medium text-slate-600">{fallbackLabel || alt}</span>
      </div>
    );
  }

  const resolvedSrc =
    src && src.startsWith('/assets/') && import.meta.env.BASE_URL !== '/'
      ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}`
      : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
