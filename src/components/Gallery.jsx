import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FullscreenImage from './FullscreenImage';
import LoadingImage from './LoadingImage';
import { galleryImages } from '../assets/galleries';

const Frame = () => (
    <div className="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
);

// gallery: the "gallery" field from hackathons.json (see assets/galleries.js)
const Gallery = ({ gallery }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const imageList = galleryImages(gallery);

    // The open image lives in history state, so the browser's Back button closes it
    // instead of leaving the project page.
    const fullscreenImage = location.state?.fullscreenImage;

    const openImage = (image) => {
        navigate(location.pathname, { state: { fullscreenImage: image } });
    };

    // Replaces the entry, so Back still closes the photo after going through several
    const changeImage = (image) => {
        navigate(location.pathname, { replace: true, state: { fullscreenImage: image } });
    };

    const closeImage = () => {
        navigate(-1);
    };

    return (
        <>
            <div className="gallery">
                {imageList.map((image, index) => (
                    <button
                        key={index}
                        type="button"
                        className="shot"
                        onClick={() => openImage(image)}
                        aria-label={`Open photo ${index + 1} of ${imageList.length}`}
                    >
                        <Frame />
                        <LoadingImage src={image} loading="lazy" />
                    </button>
                ))}
            </div>
            {fullscreenImage && <FullscreenImage images={imageList} image={fullscreenImage} onChange={changeImage} onClose={closeImage} />}
        </>
    );
};

export default Gallery;
