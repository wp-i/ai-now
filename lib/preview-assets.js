// Every selected photo has a display copy and a small thumbnail. The original
// is requested only by the zoom viewer, irrespective of device pixel ratio.
export const galleryImage = id => "/preview/" + id + ".webp";
export const thumbnail = cover => cover.replace(/\.webp$/, "-thumb.webp");
export const smallImage = cover => cover.replace(/\.webp$/, "-800.webp");
