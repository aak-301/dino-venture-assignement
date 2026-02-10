import type { Video } from '../types';
import { DATASET } from '../data';

/** Returns the next video in the same category, or null if current is last. */
export function getNextVideoInCategory(current: Video): Video | null {
    for (const cat of DATASET.categories) {
        const idx = cat.contents.findIndex((v) => v.slug === current.slug);
        if (idx === -1) continue;
        const next = cat.contents[idx + 1];
        return next ?? null;
    }
    return null;
}
