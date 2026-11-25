import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { resolveImageUrl } from '../../lib/imageUrl';
import { User } from 'lucide-react';

export interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  fallbackIcon?: React.ReactNode;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'auto';
  containerClassName?: string;
  fallbackContainerClassName?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className,
  fallbackSrc,
  fallbackIcon,
  aspectRatio = 'auto',
  containerClassName,
  fallbackContainerClassName,
  ...props
}) => {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const resolvedSrc = resolveImageUrl(src);

  // Reset load state whenever the source changes so a previously failed (or
  // loaded) URL never bleeds into a newly assigned image.
  useEffect(() => {
    setError(false);
    setLoaded(false);
    // Cached images can complete before React attaches onLoad, which would
    // leave the image stuck at opacity-0 forever. Detect that case directly
    // (naturalWidth > 0 means the decode actually succeeded).
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [resolvedSrc]);

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    auto: '',
  };

  const hasValidSrc = resolvedSrc && resolvedSrc.trim() !== '' && !error;

  // Default neutral backgrounds preserve existing team/media placeholders;
  // callers like PersonAvatar can override to transparent so their own
  // colored background shows through.
  const outerBg = containerClassName ?? 'bg-neutral-100 dark:bg-neutral-800';
  const fallbackBg =
    fallbackContainerClassName ??
    'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500';

  return (
    <div
      className={cn(
        'relative w-full h-full overflow-hidden flex items-center justify-center',
        aspectClasses[aspectRatio],
        outerBg
      )}
    >
      {hasValidSrc ? (
        <img
          ref={imgRef}
          src={resolvedSrc}
          alt={alt || 'Image'}
          onError={() => {
            if (fallbackSrc && resolvedSrc !== fallbackSrc) {
              // try fallback image
            }
            setError(true);
          }}
          onLoad={() => setLoaded(true)}
          className={cn(
            'absolute inset-0 w-full h-full object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          referrerPolicy="no-referrer"
          {...props}
        />
      ) : (
        <div
          className={cn('w-full h-full flex flex-col items-center justify-center p-4', fallbackBg)}
        >
          {fallbackIcon || <User className="w-1/3 h-1/3 max-w-12 max-h-12 opacity-60" />}
        </div>
      )}
    </div>
  );
};
