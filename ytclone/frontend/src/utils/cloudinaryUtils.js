/**
 * Transforms a Cloudinary video URL to a specific quality/resolution.
 * @param {string} url - The original Cloudinary URL.
 * @param {string} quality - 'Auto', '1080p', '720p', '480p', '360p'.
 * @returns {string} - The transformed URL.
 */
export const transformVideoUrl = (url, quality) => {
    if (!url || !url.includes('cloudinary.com')) return url;

    const mapping = {
        'Auto': 'f_auto,q_auto',
        '1080p': 'w_1920,h_1080,c_limit,q_auto:best',
        '720p': 'w_1280,h_720,c_limit,q_auto:eco',
        '480p': 'w_854,h_480,c_limit,q_auto:low',
        '360p': 'w_640,h_360,c_limit,q_auto:low',
    };

    const transform = mapping[quality] || mapping['Auto'];

    // Cloudinary URL structure: https://res.cloudinary.com/<cloud_name>/video/upload/v<version>/<public_id>.<ext>
    // We want to insert the transformation string after /upload/
    const parts = url.split('/upload/');
    if (parts.length === 2) {
        return `${parts[0]}/upload/${transform}/${parts[1]}`;
    }

    return url;
};
