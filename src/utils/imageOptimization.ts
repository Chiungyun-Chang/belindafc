/**
 * Cloudinary image optimization utilities
 * Transforms Cloudinary URLs to serve optimized images based on device/context
 */

/**
 * Get optimized Cloudinary image URL with transformations
 * @param url - Original Cloudinary URL
 * @param options - Transformation options
 * @returns Transformed URL or original if not a Cloudinary URL
 */
export const getOptimizedImageUrl = (
    url: string,
    options: {
        width?: number;
        quality?: number | 'auto';
        format?: 'auto' | 'webp' | 'jpg' | 'png';
    } = {}
): string => {
    if (!url) return url;

    // Check if it's a Cloudinary URL
    if (!url.includes('cloudinary.com')) {
        return url;
    }

    const { width = 800, quality = 'auto', format = 'auto' } = options;

    // Build transformation string
    const transforms = [
        `w_${width}`,
        `q_${quality}`,
        `f_${format}`,
        'c_limit', // Limit to max width without upscaling
    ].join(',');

    // Insert transformations into URL
    // Cloudinary URL pattern: .../upload/... -> .../upload/transforms/...
    const transformedUrl = url.replace(
        '/upload/',
        `/upload/${transforms}/`
    );

    return transformedUrl;
};

/**
 * Get thumbnail URL for gallery grid
 * Uses smaller size for faster loading
 */
export const getThumbnailUrl = (url: string): string => {
    return getOptimizedImageUrl(url, {
        width: 600,    // Good for 3-column grid on most devices
        quality: 'auto',
        format: 'auto',
    });
};

/**
 * Get full-size optimized URL for detail pages
 */
export const getFullSizeUrl = (url: string): string => {
    return getOptimizedImageUrl(url, {
        width: 1200,   // Good for detail view
        quality: 'auto',
        format: 'auto',
    });
};
