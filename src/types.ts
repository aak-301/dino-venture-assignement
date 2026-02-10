export interface Video {
    title: string;
    mediaUrl: string;
    mediaType: 'YOUTUBE' | 'MP4'; // Adjusted for flexibility, though assignment says MP4
    thumbnailUrl: string;
    slug: string;
    description?: string;
    duration?: string;
}

export interface Category {
    slug: string;
    name: string;
    iconUrl: string;
}

export interface CategoryData {
    category: Category;
    contents: Video[];
}

export interface Dataset {
    categories: CategoryData[];
}
