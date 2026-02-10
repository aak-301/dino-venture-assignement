import React from 'react';
import { Play } from 'lucide-react';
import type { Video } from '../types';
import { useVideo } from '../context/VideoContext';

interface VideoCardProps {
    video: Video;
    categoryName?: string;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, categoryName }) => {
    const { playVideo } = useVideo();

    return (
        <div
            className="group relative flex flex-col gap-2 cursor-pointer pb-6"
            onClick={() => playVideo(video)}
        >
            {/* Thumbnail Container */}
            <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800">
                <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                />

                {/* Play Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full">
                        <Play className="w-6 h-6 text-white fill-white" />
                    </div>
                </div>

                {/* Duration Badge (Mocked since API doesn't have it) */}
                <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium">
                    {video.duration || "05:20"}
                </div>
            </div>

            {/* Meta Info */}
            <div className="flex gap-3 px-1">
                <div className="flex-1">
                    <h3 className="text-white font-semibold line-clamp-2 leading-tight">
                        {video.title}
                    </h3>
                    {categoryName && (
                        <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs text-gray-400 bg-gray-800 px-2 py-0.5 rounded-full">
                                {categoryName}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
