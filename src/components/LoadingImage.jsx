import React, { useEffect, useRef, useState } from 'react';

// <img> that shows a spinner until the file has loaded (gallery photos are full-size, uncompressed).
// The image fades in once it's ready; a broken image just hides the spinner.
const LoadingImage = ({ src, alt = "", className = "", ...props }) => {
    const ref = useRef(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        // Cached images can finish before React attaches onLoad
        setLoaded(Boolean(ref.current && ref.current.complete && ref.current.naturalWidth));
    }, [src]);

    return (
        <>
            {!loaded && <span className="spinner" role="status" aria-label="Loading photo" />}
            <img
                ref={ref}
                src={src}
                alt={alt}
                className={`${className} img-load${loaded ? " is-loaded" : ""}`.trim()}
                onLoad={() => setLoaded(true)}
                onError={() => setLoaded(true)}
                {...props}
            />
        </>
    );
};

export default LoadingImage;
