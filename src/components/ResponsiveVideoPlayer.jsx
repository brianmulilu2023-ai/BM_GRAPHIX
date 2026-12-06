import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { resolveSafeVideoUrl } from '../utils/videoHelper';

/**
 * ResponsiveVideoPlayer
 * Universal mobile-responsive video player with TikTok-style lazy streaming:
 * - Employs IntersectionObserver to only load video buffers when within viewport.
 * - Auto-pauses when scrolled out of view to preserve CPU, battery and bandwidth.
 * - Displays instant high-resolution poster frame with zero layout shift.
 * - Resolves base64 data URLs to Blob URLs so WebKit/iOS does not refuse playback.
 */
export default function ResponsiveVideoPlayer({
  src,
  poster,
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
  className = '',
  playsInline = true,
  aspectRatio = 'auto',
  onEnded
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const attemptedAutoPlaySrcRef = useRef('');
  const [resolvedSrc, setResolvedSrc] = useState('');
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsMuted(muted);
  }, [muted]);

  // Lazy loading observer: only buffer media when within 250px of viewport
  useEffect(() => {
    if (!containerRef.current) return;

    // Fallback if IntersectionObserver is not supported
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
          } else {
            // When scrolled out of view, pause playback to save resources (TikTok standard)
            if (videoRef.current && !videoRef.current.paused) {
              videoRef.current.pause();
              setIsPlaying(false);
            }
          }
        });
      },
      { rootMargin: '250px 0px' } // Preload when 250px away
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Safely resolve the video URL whenever src changes
  useEffect(() => {
    setHasError(false);
    setIsLoading(Boolean(src));
    attemptedAutoPlaySrcRef.current = '';

    if (!src) {
      setResolvedSrc('');
      setIsLoading(false);
      return;
    }

    try {
      const safe = resolveSafeVideoUrl(src);
      setResolvedSrc(safe);
    } catch (err) {
      console.warn('Error resolving video source:', err);
      setResolvedSrc(src);
    }
  }, [src]);

  // Reliable programmatic autoplay when visible & resolvedSrc is ready
  useEffect(() => {
    const el = videoRef.current;
    if (!autoPlay || !isInView || !resolvedSrc || !el || hasError) return;
    if (attemptedAutoPlaySrcRef.current === resolvedSrc) return;

    attemptedAutoPlaySrcRef.current = resolvedSrc;

    const tryAutoPlay = () => {
      if (!videoRef.current) return;
      if (autoPlay) {
        videoRef.current.muted = true;
        setIsMuted(true);
      }
      const playPromise = videoRef.current.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setIsLoading(false);
          })
          .catch(() => {
            // Gracefully fall back to muted autoplay if browser policy blocked sound
            if (!videoRef.current) return;
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current
              .play()
              .then(() => {
                setIsPlaying(true);
                setIsLoading(false);
              })
              .catch(() => {
                setIsPlaying(false);
              });
          });
      }
    };

    // Call play() immediately to initiate stream fetch & playback, plus retry on canplay
    tryAutoPlay();
    const onCanPlayRetry = () => {
      if (videoRef.current && videoRef.current.paused) {
        tryAutoPlay();
      }
    };
    el.addEventListener('canplay', onCanPlayRetry, { once: true });
    return () => el.removeEventListener('canplay', onCanPlayRetry);
  }, [autoPlay, isInView, resolvedSrc, hasError]);

  const handleLoadedData = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleCanPlay = () => {
    setIsLoading(false);
  };

  const handleWaiting = () => {
    if (isInView && !hasError) setIsLoading(true);
  };

  const handleError = (e) => {
    setIsLoading(false);
    setHasError(true);
    setErrorMessage('Media playback unavailable on this device or format not supported.');
    console.warn('Video playback error for source:', resolvedSrc, e);
  };

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch((err) => {
        console.warn('Play prevented by browser policy:', err);
      });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleRetry = (e) => {
    e.stopPropagation();
    setHasError(false);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-xl bg-black flex items-center justify-center ${className}`}
      style={{ aspectRatio }}
    >
      {/* Video Element — mounts and connects stream only when in viewport */}
      {resolvedSrc && isInView && !hasError && (
        <video
          ref={videoRef}
          key={resolvedSrc}
          src={resolvedSrc}
          poster={poster || undefined}
          controls={controls}
          autoPlay={autoPlay}
          muted={isMuted}
          loop={loop}
          playsInline={playsInline}
          webkit-playsinline="true"
          x5-playsinline="true"
          preload="auto"
          onLoadedData={handleLoadedData}
          onCanPlay={handleCanPlay}
          onWaiting={handleWaiting}
          onPlaying={() => {
            setIsLoading(false);
            setIsPlaying(true);
          }}
          onError={handleError}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={onEnded}
          className="w-full h-full max-h-[75vh] object-contain rounded-xl"
        />
      )}

      {/* Instant poster placeholder while waiting for viewport entry */}
      {!isInView && poster && (
        <img
          src={poster}
          alt="Video Preview"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover filter brightness-90"
        />
      )}

      {/* Loading state indicator */}
      {isLoading && isInView && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
          <div className="w-8 h-8 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Graceful Error Fallback for Mobile */}
      {hasError && (
        <div className="p-6 text-center max-w-sm mx-auto flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-8 h-8 text-[#D4AF37]" />
          <p className="text-xs text-[#F5F1E8] font-medium leading-relaxed">
            {errorMessage}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#D4AF37] text-black hover:brightness-110 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
            {resolvedSrc && (
              <a
                href={resolvedSrc}
                target="_blank"
                rel="noreferrer"
                download="video-asset.mp4"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white hover:bg-white/20 transition"
              >
                <span>Download File</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
