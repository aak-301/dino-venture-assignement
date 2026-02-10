import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { useVideo } from '../context/VideoContext';
import { X, Play, Pause, Minimize2, ChevronUp } from 'lucide-react';
import { CustomControls } from './CustomControls';
import { DATASET } from '../data';
import { getNextVideoInCategory } from '../utils/getNextInCategory';
import type { Video } from '../types';

const COUNTDOWN_SECONDS = 2;

/** Extract YouTube video ID from mediaUrl (strips query params). */
function getYouTubeVideoId(mediaUrl: string): string {
    return mediaUrl.split('/').pop()?.split('?')[0] ?? '';
}

// YouTube IFrame API types (loaded from script)
declare global {
    interface Window {
        YT?: { Player: new (el: HTMLElement | string, opts: YTPlayerOptions) => YTPlayerInstance; PlayerState?: { ENDED: number } };
        onYouTubeIframeAPIReady?: () => void;
    }
}
interface YTPlayerOptions {
    videoId?: string;
    playerVars?: Record<string, number | string>;
    events?: { onStateChange?: (event: { data: number }) => void };
}
interface YTPlayerInstance {
    destroy: () => void;
    pauseVideo?: () => void;
    playVideo?: () => void;
}

export const VideoPlayerOverlay: React.FC = () => {
    const { activeVideo, isMinimized, toggleMinimize, closePlayer, playVideo } = useVideo();
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [countdownActive, setCountdownActive] = useState(false);
    const [countdownSeconds, setCountdownSeconds] = useState(COUNTDOWN_SECONDS);
    const [nextVideo, setNextVideo] = useState<Video | null>(null);
    const [isPiPActive, setIsPiPActive] = useState(false);
    const [ytReady, setYtReady] = useState(false);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);
    const activeListItemRef = useRef<HTMLButtonElement | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const ytContainerRef = useRef<HTMLDivElement>(null);
    const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

    // Reset state on new video
    useEffect(() => {
        if (activeVideo) {
            setIsPlaying(true);
            setCurrentTime(0);
            setCountdownActive(false);
            setNextVideo(null);
            setSuggestionsOpen(false);
        }
    }, [activeVideo]);

    // Handle Play/Pause side effects; pause when suggestions overlay is open (Netflix-style)
    useEffect(() => {
        if (!activeVideo) return;
        if (suggestionsOpen) {
            videoRef.current?.pause();
            (ytPlayerRef.current as { pauseVideo?: () => void } | null)?.pauseVideo?.();
            return;
        }
        if (activeVideo.mediaType !== 'YOUTUBE' && videoRef.current) {
            if (isPlaying) {
                videoRef.current.play().catch((e) => console.log('Autoplay prevented', e));
            } else {
                videoRef.current.pause();
            }
            return;
        }
        if (isPlaying) {
            (ytPlayerRef.current as { playVideo?: () => void } | null)?.playVideo?.();
        } else {
            (ytPlayerRef.current as { pauseVideo?: () => void } | null)?.pauseVideo?.();
        }
    }, [isPlaying, activeVideo, suggestionsOpen]);

    // Countdown timer for auto-play next
    useEffect(() => {
        if (!countdownActive || countdownSeconds <= 0 || !nextVideo) return;
        const t = setInterval(() => {
            setCountdownSeconds((s) => {
                if (s <= 1) {
                    clearInterval(t);
                    playVideo(nextVideo);
                    setCountdownActive(false);
                    setNextVideo(null);
                    return COUNTDOWN_SECONDS;
                }
                return s - 1;
            });
        }, 1000);
        return () => clearInterval(t);
    }, [countdownActive, countdownSeconds, nextVideo, playVideo]);

    const handleEnded = useCallback(() => {
        const next = activeVideo ? getNextVideoInCategory(activeVideo) : null;
        if (next) {
            setNextVideo(next);
            setCountdownSeconds(COUNTDOWN_SECONDS);
            setCountdownActive(true);
        }
    }, [activeVideo]);

    const cancelCountdown = useCallback(() => {
        setCountdownActive(false);
        setNextVideo(null);
        setCountdownSeconds(COUNTDOWN_SECONDS);
    }, []);

    const handleTimeUpdate = useCallback(() => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
            setDuration(videoRef.current.duration || 0);
        }
    }, []);

    const handleSeek = useCallback((time: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    }, []);

    const handleDragEnd = useCallback(
        (_: unknown, info: PanInfo) => {
            if (!isMinimized && info.offset.y > 150) {
                toggleMinimize();
            }
        },
        [isMinimized, toggleMinimize]
    );

    const togglePiP = useCallback(async () => {
        if (!videoRef.current) return;
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
                setIsPiPActive(false);
            } else {
                await videoRef.current.requestPictureInPicture();
                setIsPiPActive(true);
            }
        } catch (e) {
            console.warn('PiP not supported or failed', e);
        }
    }, []);

    // Listen for PiP exit from browser UI
    useEffect(() => {
        const onLeavePiP = () => setIsPiPActive(false);
        document.addEventListener('leavepictureinpicture', onLeavePiP);
        return () => document.removeEventListener('leavepictureinpicture', onLeavePiP);
    }, []);

    // Load YouTube IFrame API once (so we get onStateChange and can detect video end for auto-play next)
    useEffect(() => {
        if (typeof window === 'undefined' || window.YT?.Player) {
            setYtReady(true);
            return;
        }
        window.onYouTubeIframeAPIReady = () => setYtReady(true);
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const first = document.getElementsByTagName('script')[0];
        first?.parentNode?.insertBefore(tag, first);
        return () => {
            window.onYouTubeIframeAPIReady = undefined;
        };
    }, []);

    // Create/destroy YouTube player when activeVideo (YouTube) changes; listen for ENDED to trigger auto-play next
    useEffect(() => {
        if (activeVideo?.mediaType !== 'YOUTUBE' || !ytReady || !ytContainerRef.current || !window.YT?.Player) return;

        const videoId = getYouTubeVideoId(activeVideo.mediaUrl);
        if (!videoId) return;

        if (ytPlayerRef.current) {
            ytPlayerRef.current.destroy();
            ytPlayerRef.current = null;
        }

        const player = new window.YT.Player(ytContainerRef.current, {
            videoId,
            playerVars: { autoplay: 1, rel: 0 },
            events: {
                onStateChange(event: { data: number }) {
                    // 0 = ENDED - trigger same auto-play-next flow as native video (same category, countdown, stop at last)
                    if (event.data === 0) handleEnded();
                },
            },
        });
        ytPlayerRef.current = player as unknown as YTPlayerInstance;

        return () => {
            ytPlayerRef.current?.destroy();
            ytPlayerRef.current = null;
        };
    }, [activeVideo?.slug, activeVideo?.mediaType, activeVideo?.mediaUrl, ytReady, handleEnded]);

    // Scroll the currently playing video into view in the horizontal list when it changes
    useEffect(() => {
        if (activeListItemRef.current) {
            activeListItemRef.current.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }, [activeVideo?.slug]);

    if (!activeVideo) return null;

    const relatedVideos =
        DATASET.categories.find((c) => c.contents.some((v) => v.slug === activeVideo.slug))?.contents ?? [];

    // YouTube-like: smooth tween (no bounce). Open = slide up; minimize = smooth shrink to corner.
    const transition = {
        type: 'tween' as const,
        duration: isMinimized ? 0.26 : 0.32,
        ease: [0.32, 0.72, 0, 1] as const, // ease-out
    };

    return (
        <motion.div
            initial={{ y: '100%' }}
            animate={{
                y: 0,
                height: isMinimized ? 'auto' : '100%',
                width: isMinimized ? '35%' : '100%',
                bottom: isMinimized ? 24 : 0,
                right: isMinimized ? 16 : 0,
                top: isMinimized ? 'auto' : 0,
                left: isMinimized ? 'auto' : 0,
                borderRadius: isMinimized ? 12 : 0,
            }}
            drag={isMinimized ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.15}
            onDragEnd={handleDragEnd}
            transition={transition}
            className={`fixed z-50 bg-black shadow-2xl overflow-hidden flex flex-col ${isMinimized ? 'aspect-[9/16] cursor-pointer max-w-[280px]' : ''}`}
        >
            {/* Video Container - fills space when full screen; suggestions overlay sits on top */}
            <div
                className={`relative bg-black ${isMinimized ? 'h-full w-full flex-shrink-0' : 'flex-1 min-h-0 w-full flex flex-col'}`}
                onClick={() => isMinimized && toggleMinimize()}
            >
                {activeVideo.mediaType === 'YOUTUBE' ? (
                    <div className={`w-full bg-black relative ${!isMinimized ? 'flex-1 min-h-0' : 'h-full'}`}>
                        {/* When YT API is ready we use a div + YT.Player so we get onStateChange(ENDED) for auto-play next in same category. Until then, show iframe so video plays immediately. */}
                        {ytReady ? (
                            <div
                                ref={ytContainerRef}
                                id="youtube-player-container"
                                className={`w-full h-full ${isMinimized ? 'pointer-events-none' : ''}`}
                            />
                        ) : (
                            <iframe
                                key={activeVideo.slug}
                                className={`w-full h-full ${isMinimized ? 'pointer-events-none' : ''}`}
                                src={`https://www.youtube.com/embed/${getYouTubeVideoId(activeVideo.mediaUrl)}?autoplay=1&enablejsapi=1&rel=0`}
                                title={activeVideo.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        )}

                        {/* Top bar: Picture-in-App (minimize) + Close - always visible when full screen so user can dock without dragging */}
                        {!isMinimized && (
                            <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-3 bg-gradient-to-b from-black/70 to-transparent z-10 pointer-events-auto">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleMinimize();
                                    }}
                                    className="p-2 text-white hover:bg-white/20 rounded-full"
                                    title="Picture in app (minimize)"
                                >
                                    <Minimize2 className="w-6 h-6" />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        closePlayer();
                                    }}
                                    className="p-2 text-white hover:bg-white/20 rounded-full"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        )}

                        {/* Minimized Overlay Controls */}
                        {isMinimized && (
                            <>
                                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none z-10">
                                    <p className="text-white text-xs font-medium truncate">{activeVideo.title}</p>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px] pointer-events-auto z-20 group">
                                    {/* We can't easily control playback of iframe from outside without API, 
                                        so for minimized state we just show a Close button and maybe a "Restore" hint 
                                        or just make the whole thing a restore button (which the parent div click handler does) */}
                                    <button
                                        className="absolute top-1 right-1 p-1 bg-black/50 rounded-full hover:bg-black/70"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            closePlayer();
                                        }}
                                    >
                                        <X className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                            </>
                        )}

                        {/* Countdown overlay for auto-play next - reusable */}
                        <AnimatePresence>
                            {countdownActive && nextVideo && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-4 p-4 z-30"
                                >
                                    <p className="text-white text-lg font-medium">Up next in {countdownSeconds}</p>
                                    <p className="text-white/90 text-sm text-center line-clamp-2">{nextVideo.title}</p>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            cancelCountdown();
                                        }}
                                        className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full text-white font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className={`w-full flex items-center justify-center bg-gray-900 text-white relative ${!isMinimized ? 'flex-1 min-h-0' : 'h-full'}`}>
                        <video
                            key={activeVideo.slug}
                            ref={videoRef}
                            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                            className="w-full h-full object-contain"
                            playsInline
                            onTimeUpdate={handleTimeUpdate}
                            onLoadedMetadata={handleTimeUpdate}
                            onEnded={handleEnded}
                        />

                        {/* Countdown overlay for auto-play next */}
                        <AnimatePresence>
                            {countdownActive && nextVideo && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-4 p-4"
                                >
                                    <p className="text-white text-lg font-medium">Up next in {countdownSeconds}</p>
                                    <p className="text-white/90 text-sm text-center line-clamp-2">{nextVideo.title}</p>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            cancelCountdown();
                                        }}
                                        className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full text-white font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {!isMinimized && (
                            <CustomControls
                                isPlaying={isPlaying}
                                onPlayPause={() => setIsPlaying(!isPlaying)}
                                onSeek={handleSeek}
                                onSkip={(sec) => handleSeek(currentTime + sec)}
                                currentTime={currentTime}
                                duration={duration}
                                onMinimize={toggleMinimize}
                                onClose={closePlayer}
                                title={activeVideo.title}
                                onPiPRequest={togglePiP}
                                isPiPAvailable={document.pictureInPictureEnabled}
                                isPiPActive={isPiPActive}
                            />
                        )}

                        {isMinimized && (
                            <>
                                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                                    <p className="text-white text-xs font-medium truncate">{activeVideo.title}</p>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] pointer-events-none" />
                                <div className="absolute inset-0 flex items-center justify-center gap-2 pointer-events-auto">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsPlaying(!isPlaying);
                                        }}
                                        className="p-2 bg-black/50 rounded-full hover:bg-black/70"
                                    >
                                        {isPlaying ? (
                                            <Pause className="fill-white text-white w-8 h-8" />
                                        ) : (
                                            <Play className="fill-white text-white w-8 h-8" />
                                        )}
                                    </button>
                                    <button
                                        className="absolute top-1 right-1 p-1 bg-black/50 rounded-full hover:bg-black/70"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            closePlayer();
                                        }}
                                    >
                                        <X className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Netflix-style overlay: pull up to reveal list; when open, video pauses and list overlays video */}
                {!isMinimized && (
                    <>
                        <AnimatePresence>
                            {suggestionsOpen && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute inset-0 bg-black/60 z-20"
                                    onClick={() => setSuggestionsOpen(false)}
                                    aria-hidden
                                />
                            )}
                        </AnimatePresence>

                        <motion.div
                            drag={suggestionsOpen ? 'y' : false}
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.15}
                            onDragEnd={(_, info) => {
                                if (suggestionsOpen && info.offset.y > 80) setSuggestionsOpen(false);
                            }}
                            initial={false}
                            animate={{
                                height: suggestionsOpen ? 'min(70vh, 420px)' : 56,
                                y: 0,
                            }}
                            transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                            className="absolute bottom-0 left-0 right-0 z-30 bg-gray-950 rounded-t-2xl shadow-2xl overflow-hidden flex flex-col"
                        >
                            <button
                                type="button"
                                onClick={() => setSuggestionsOpen((v) => !v)}
                                className="flex items-center justify-center gap-2 py-3 px-4 border-b border-gray-800 text-white font-medium hover:bg-white/5 transition-colors flex-shrink-0 touch-manipulation"
                            >
                                <span>Up next</span>
                                <motion.span
                                    animate={{ rotate: suggestionsOpen ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronUp className="w-5 h-5" />
                                </motion.span>
                            </button>
                            <div className="overflow-x-auto overflow-y-hidden flex-1 min-h-0 py-4">
                                <div className="flex gap-3 px-4 w-max">
                                    {relatedVideos.map((video) => {
                                        const isActive = video.slug === activeVideo.slug;
                                        return (
                                            <button
                                                key={video.slug}
                                                ref={isActive ? activeListItemRef : undefined}
                                                type="button"
                                                onClick={() => {
                                                    playVideo(video);
                                                    setSuggestionsOpen(false);
                                                }}
                                                className={`flex-shrink-0 w-36 text-left rounded-lg overflow-hidden transition-all ${
                                                    isActive
                                                        ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-gray-950 scale-[1.02]'
                                                        : 'hover:ring-2 hover:ring-white/30'
                                                }`}
                                            >
                                                <div className="relative aspect-video bg-gray-800">
                                                    <img
                                                        src={video.thumbnailUrl}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                    {isActive && (
                                                        <div className="absolute inset-0 bg-red-600/20 flex items-center justify-center">
                                                            <span className="text-xs font-medium text-red-400 bg-black/60 px-2 py-0.5 rounded">
                                                                Now playing
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-white text-xs font-medium mt-1.5 line-clamp-2 px-0.5">
                                                    {video.title}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </div>
        </motion.div>
    );
};
