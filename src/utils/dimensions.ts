/**
 * Parses dimension string to extract width and height.
 * Assumes format "Height * Width" based on user context:
 * "72.5*60.5" -> Portrait (Tall) -> H=72.5, W=60.5
 * "60.5*72.5" -> Landscape (Wide) -> H=60.5, W=72.5
 */
export const getAspectRatio = (dimensions: string | null): number => {
    if (!dimensions) return 3 / 4; // Default portrait
    const parts = dimensions.split('*').map(p => parseFloat(p.trim()));
    if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return 3 / 4;
    return parts[1] / parts[0]; // Width / Height
};

export const getAspectRatioStyle = (dimensions: string | null): React.CSSProperties => {
    if (!dimensions) return { aspectRatio: '4/5' }; // Default fallback (e.g., Portrait-ish or Square?)

    // Regex to match "Number * Number". Handles spaces and special asterisk.
    const match = dimensions.match(/(\d+\.?\d*)\s*[\*xX∗]\s*(\d+\.?\d*)/);

    if (match) {
        const val1 = parseFloat(match[1]); // Height
        const val2 = parseFloat(match[2]); // Width

        // Safety check
        if (!isNaN(val1) && !isNaN(val2) && val1 > 0) {
            // CSS aspect-ratio is Width / Height
            return { aspectRatio: `${val2} / ${val1}` };
        }
    }

    return { aspectRatio: '4/5' }; // Default fallback
};

export const isLandscape = (dimensions: string | null): boolean => {
    if (!dimensions) return false;
    // Regex matches "Number * Number" with standard or special asterisk
    const match = dimensions.match(/(\d+\.?\d*)\s*[\*xX∗]\s*(\d+\.?\d*)/);
    if (match) {
        const height = parseFloat(match[1]);
        const width = parseFloat(match[2]);
        // If Width > Height -> Landscape
        return width > height;
    }
    return false;
};
