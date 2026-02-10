import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Video } from '../types';

interface VideoContextType {
    activeVideo: Video | null;
    isMinimized: boolean;
    playVideo: (video: Video) => void;
    toggleMinimize: () => void;
    closePlayer: () => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export const VideoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activeVideo, setActiveVideo] = useState<Video | null>(null);
    const [isMinimized, setIsMinimized] = useState(false);

    const playVideo = (video: Video) => {
        setActiveVideo(video);
        setIsMinimized(false); // Always open full screen on new video
    };

    const toggleMinimize = () => {
        setIsMinimized((prev) => !prev);
    };

    const closePlayer = () => {
        setActiveVideo(null);
        setIsMinimized(false);
    };

    return (
        <VideoContext.Provider value={{ activeVideo, isMinimized, playVideo, toggleMinimize, closePlayer }}>
            {children}
        </VideoContext.Provider>
    );
};

export const useVideo = () => {
    const context = useContext(VideoContext);
    if (!context) {
        throw new Error('useVideo must be used within a VideoProvider');
    }
    return context;
};
