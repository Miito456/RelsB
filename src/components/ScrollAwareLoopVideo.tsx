import { useEffect, useRef } from 'react';

export interface ScrollAwareLoopVideoProps {
  src: string;
  poster: string;
  className?: string;
  priority?: boolean;
  ariaLabel?: string;
}

export function ScrollAwareLoopVideo({
  src,
  poster,
  className = 'w-full h-full object-cover object-center',
  priority = false,
  ariaLabel,
}: ScrollAwareLoopVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure muted state is set imperatively so Safari/Chrome always allow silent autoplay
    video.muted = true;
    video.defaultMuted = true;

    const tryPlay = () => {
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          // Ignore transient autoplay rejection before tab focus / decode
        });
      }
    };

    if (priority) {
      tryPlay();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          tryPlay();
        } else {
          video.pause();
        }
      },
      {
        rootMargin: '250px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [priority, src]);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload={priority ? 'auto' : 'metadata'}
      poster={poster}
      aria-hidden={!ariaLabel}
      aria-label={ariaLabel}
      className={className}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
