export const parseLocalDate = (dateString: string | null | undefined): Date | null => {
    if (!dateString) return null;
    // Handle "YYYY-MM-DD" format
    const parts = dateString.split('-');
    if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(parts[2], 10);
        return new Date(year, month, day);
    }
    return new Date(dateString); // Fallback
};

export const formatROCDate = (date: Date): string => {
    const rocYear = date.getFullYear() - 1911;
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `民國${rocYear}年${month}月${day}日`;
};
