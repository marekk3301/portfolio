import React from 'react';
import { odysseyUrl } from '../../assetPaths';

// Technical drawing from a file in public/assets/odyssey: an image (.png, .jpg, .svg) or a .pdf.
const Drawing = ({ drawing }) => {
    const url = odysseyUrl(drawing.src);
    const isPdf = /\.pdf$/i.test(drawing.src);

    return (
        <figure className="drawing">
            <div className={`sheet${isPdf ? " sheet--pdf" : ""}`}>
                {isPdf ? (
                    <object data={url} type="application/pdf" aria-label={drawing.caption || "Technical drawing"}>
                        <p className="mono">This browser can't show the PDF here. <a href={url} target="_blank" rel="noopener noreferrer">Open the drawing</a></p>
                    </object>
                ) : (
                    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open the drawing at full size">
                        <img src={url} alt={drawing.caption || "Technical drawing"} loading="lazy" />
                    </a>
                )}
            </div>
            <figcaption className="mono dim">
                <span>{drawing.caption}</span>
                <a href={url} target="_blank" rel="noopener noreferrer">{isPdf ? "Open PDF" : "Full size"} ↗</a>
            </figcaption>
        </figure>
    );
};

export default Drawing;
