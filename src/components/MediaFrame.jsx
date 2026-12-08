import React from 'react';

import { hackathonGalleryUrl } from '../assetPaths';

// Local files are given relative to public/assets/hackathon_galleries; full URLs are used as-is.
const resolveSource = (solution) =>
    /^https?:\/\//.test(solution) ? solution : hackathonGalleryUrl(solution);

// The project's main result: an image, a video file or a YouTube embed ("none" shows nothing).
const MediaFrame = ({ solution, solution_display_type, title }) => {
    if (!solution || solution_display_type === "none") {
        return null;
    }
    if (solution_display_type === "image") {
        return (
            <div className="media">
                <img src={resolveSource(solution)} alt={title} />
            </div>
        );
    }
    if (solution_display_type === "video") {
        return (
            <div className="media media--screen">
                <video src={resolveSource(solution)} controls />
            </div>
        );
    }
    if (solution_display_type === "youtube") {
        return (
            <div className="media media--screen media--embed">
                <iframe
                    src={solution}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
            </div>
        );
    }
    return null;
};

export default MediaFrame;
