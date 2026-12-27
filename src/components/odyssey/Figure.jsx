import React from 'react';
import { odysseyUrl } from '../../assetPaths';

// An image with a caption: src is a file in public/assets/odyssey, url a full address. Without either it renders a dashed placeholder box of the given aspect ratio.
const Figure = ({ figure, ar = "4/3" }) => {
    const ratio = figure.ar || ar;

    return (
        <figure className="fig">
            {figure.src || figure.url ? (
                <img src={figure.url || odysseyUrl(figure.src)} alt={figure.caption || ""} loading="lazy" />
            ) : (
                <div className="ph" style={{ "--ar": ratio }} data-ar={ratio.replace("/", ":")}>
                    <span className="mono">Image</span>
                </div>
            )}
            {figure.caption && <figcaption className="mono">{figure.caption}</figcaption>}
        </figure>
    );
};

export default Figure;
