export const videoPattern=/^\/api\/videos\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const videoTypes=['video/mp4','video/webm'];
export const videoMax=30*1024*1024;
export const isVideo=g=>g?.type==='video';
export const galleryOrder=x=>{const visible=x.gallery.filter(g=>g.visible),i=visible.findIndex(g=>g.id===x.coverId);return i>0?[visible[i],...visible.slice(0,i),...visible.slice(i+1)]:visible};
