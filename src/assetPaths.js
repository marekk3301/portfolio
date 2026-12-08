// URLs for files in public/assets. Keep folder names here so a future move is a one-line change.
const base = `${process.env.PUBLIC_URL}/assets`;

export const assetUrl = (path) => `${base}/${path}`;

export const hackathonGalleryUrl = (path) => `${base}/hackathon_galleries/${path}`;
export const hackathonIconUrl = (file) => `${base}/hackathon_project_icons/${file}`;
export const eventLogoUrl = (file) => `${base}/event_logos/${file}`;
export const awardUrl = (file) => `${base}/awards/${file}`;
export const craftToolUrl = (file) => `${base}/craft_tools/${file}`;
export const odysseyUrl = (path) => `${base}/odyssey/${path}`;
