import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, RotateCw, X, Minimize2, PictureInPicture2 } from 'lucide-react';

interface CustomControlsProps {
    isPlaying: boolean;
    onPlayPause: () => void;
    onSeek: (time: number) => void;
    onSkip: (seconds: number) => void;
    currentTime: number;
    duration: number;
    onMinimize: () => void;
    onClose: () => void;
    title: string;
    onPiPRequest?: () => void;
    isPiPAvailable?: boolean;
    isPiPActive?: boolean;
}

export const CustomControls: React.FC<CustomControlsProps> = ({
    isPlaying,
    onPlayPause,
    onSeek,
    onSkip,
    currentTime,
    duration,
    onMinimize,
    onClose,
    title,
    onPiPRequest,
    isPiPAvailable = false,
    isPiPActive = false,
}) => {
    const [showControls, setShowControls] = useState(true);
    const [skipFeedback, setSkipFeedback] = useState<'back' | 'forward' | null>(null);

    useEffect(() => {
        if (isPlaying && showControls) {
            const timer = setTimeout(() => setShowControls(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [isPlaying, showControls]);

    const formatTime = (time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const showSkipFeedback = useCallback((direction: 'back' | 'forward') => {
        setSkipFeedback(direction);
        const t = setTimeout(() => setSkipFeedback(null), 600);
        return () => clearTimeout(t);
    }, []);

    const handleSkipBack = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSkip(-10);
        showSkipFeedback('back');
    };

    const handleSkipForward = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSkip(10);
        showSkipFeedback('forward');
    };

    return (
        <div
            className={`absolute inset-0 bg-black/60 transition-opacity duration-300 flex flex-col justify-between p-4 ${showControls ? 'opacity-100' : 'opacity-0 hover:opacity-100'}`}
            onClick={() => setShowControls(true)}
        >
            {/* Top Bar */}
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onMinimize();
                        }}
                        className="p-2 text-white hover:bg-white/20 rounded-full"
                    >
                        <Minimize2 className="w-6 h-6" />
                    </button>
                    {isPiPAvailable && onPiPRequest && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onPiPRequest();
                            }}
                            className={`p-2 rounded-full ${isPiPActive ? 'bg-red-600 text-white' : 'text-white hover:bg-white/20'}`}
                            title={isPiPActive ? 'Exit Picture-in-Picture' : 'Picture-in-Picture'}
                        >
                            <PictureInPicture2 className="w-6 h-6" />
                        </button>
                    )}
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                    }}
                    className="p-2 text-white hover:bg-white/20 rounded-full"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>

            {/* Center Controls with skip feedback */}
            <div className="absolute inset-0 flex items-center justify-center gap-8 pointer-events-none">
                <div className="pointer-events-auto flex items-center justify-center">
                    <button
                        type="button"
                        onClick={handleSkipBack}
                        className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all active:scale-95"
                    >
                        <RotateCcw className="w-8 h-8 text-white" />
                    </button>
                </div>

                <div className="relative flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        {skipFeedback && (
                            <motion.span
                                key={skipFeedback}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1.2, opacity: 1 }}
                                exit={{ scale: 1.5, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="absolute text-white font-bold text-2xl drop-shadow-lg whitespace-nowrap"
                            >
                                {skipFeedback === 'back' ? '-10' : '+10'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onPlayPause();
                        }}
                        className="pointer-events-auto p-5 bg-white text-black rounded-full hover:scale-110 transition-transform active:scale-95 relative z-10"
                    >
                        {isPlaying ? (
                            <Pause className="w-8 h-8 fill-black" />
                        ) : (
                            <Play className="w-8 h-8 fill-black" />
                        )}
                    </button>
                </div>

                <div className="pointer-events-auto flex items-center justify-center">
                    <button
                        type="button"
                        onClick={handleSkipForward}
                        className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all active:scale-95"
                    >
                        <RotateCw className="w-8 h-8 text-white" />
                    </button>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="flex flex-col gap-2 pb-[env(safe-area-inset-bottom,20px)]">
                <h3 className="text-white font-medium truncate">{title}</h3>
                <div className="flex items-center gap-3 text-sm font-medium text-white/90">
                    <span>{formatTime(currentTime)}</span>
                    <div className="flex-1 h-1 bg-white/30 rounded-full relative group cursor-pointer min-w-0">
                        <input
                            type="range"
                            min={0}
                            max={duration || 100}
                            value={currentTime}
                            onChange={(e) => onSeek(Number(e.target.value))}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div
                            className="h-full bg-red-600 rounded-full absolute top-0 left-0 pointer-events-none"
                            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                        />
                        <div
                            className="w-3 h-3 bg-red-600 rounded-full absolute top-1/2 -translate-y-1/2 -ml-1.5 shadow pointer-events-none"
                            style={{ left: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                        />
                    </div>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>
        </div>
    );
};
