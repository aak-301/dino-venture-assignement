import React from 'react';
import { VideoCard } from './VideoCard';
import { useInView } from '../hooks/useInView';
import type { CategoryData } from '../types';

interface VirtualizedSectionProps {
    catInfo: CategoryData;
}

/** Renders section content only when in view (virtualization for large feeds). */
export const VirtualizedSection: React.FC<VirtualizedSectionProps> = ({ catInfo }) => {
    const { ref, inView } = useInView({ rootMargin: '400px' });

    return (
        <section ref={ref}>
            {inView ? (
                <>
                    <div className="flex items-center gap-3 mb-4">
                        <img
                            src={catInfo.category.iconUrl}
                            alt=""
                            className="w-8 h-8 rounded-full bg-gray-800"
                        />
                        <h2 className="text-lg font-bold">{catInfo.category.name}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-4">
                        {catInfo.contents.map((video) => (
                            <VideoCard
                                key={video.slug}
                                video={video}
                                categoryName={catInfo.category.name}
                            />
                        ))}
                    </div>
                </>
            ) : (
                <div className="flex items-center gap-3 mb-4 min-h-[200px]">
                    <div className="w-8 h-8 rounded-full bg-gray-800 animate-pulse" />
                    <div className="h-6 w-32 bg-gray-800 rounded animate-pulse" />
                </div>
            )}
        </section>
    );
};
