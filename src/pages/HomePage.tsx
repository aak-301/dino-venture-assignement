import React, { useMemo, useState } from 'react';
import { DATASET } from '../data';
import { Zap, Search } from 'lucide-react';
import { VirtualizedSection } from '../components/VirtualizedSection';
import type { CategoryData } from '../types';

export const HomePage: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredCategories: CategoryData[] = useMemo(() => {
        if (!normalizedQuery) return DATASET.categories;

        return DATASET.categories
            .map((catInfo) => {
                const categoryMatches =
                    catInfo.category.name.toLowerCase().includes(normalizedQuery) ||
                    catInfo.category.slug.toLowerCase().includes(normalizedQuery);

                const matchingVideos = catInfo.contents.filter((video) =>
                    video.title.toLowerCase().includes(normalizedQuery)
                );

                if (categoryMatches) {
                    // If category matches, show all its videos
                    return catInfo;
                }

                if (matchingVideos.length > 0) {
                    // Otherwise show only videos whose titles match
                    return { ...catInfo, contents: matchingVideos };
                }

                return null;
            })
            .filter((item): item is CategoryData => item !== null);
    }, [normalizedQuery]);

    return (
        <div className="min-h-screen pb-24 bg-gray-950 text-white">
            <header className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur-md px-4 py-3 border-b border-gray-800 flex items-center gap-2">
                <div className="bg-red-600 p-1.5 rounded-lg">
                    <Zap className="w-5 h-5 text-white fill-white" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">DinoStream</h1>
            </header>

            <div className="p-4 space-y-8">
                <div className="max-w-md">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by category or video title..."
                            className="w-full rounded-full bg-gray-900 border border-gray-700 py-2 pl-9 pr-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        />
                    </div>
                </div>

                {filteredCategories.length === 0 && (
                    <p className="text-sm text-gray-400">No videos found for this search.</p>
                )}

                {filteredCategories.map((catInfo) => (
                    <VirtualizedSection key={catInfo.category.slug} catInfo={catInfo} />
                ))}
            </div>
        </div>
    );
};
