import {videoPattern,isVideo} from './video-model.mjs';
import {collectionBaselines} from './collections-baseline.mjs';
import {defaultImages,mediaPattern} from './home-model.mjs';
export const collectionTypes=['portfolio','team'];
export const statuses=['draft','visible','hidden'];
const initialImages=new Set([...defaultImages,...collectionBaselines.portfolio.items.flatMap(x=>x.gallery.map(g=>g.src)),...collectionBaselines.team.items.map(x=>x.src)]);
export const collectionImageAllowed=v=>typeof v==='string'&&(initialImages.has(v)||mediaPattern.test(v));
export const cloneCollection=v=>structuredClone(v);
export function initialCollection(kind){return{draft:cloneCollection(collectionBaselines[kind]),approved:cloneCollection(collectionBaselines[kind]),revision:0,approvedRevision:0,updatedAt:null,approvedAt:null}}
export const collectionRefs=(kind,v)=>kind==='portfolio'?v.items.flatMap(x=>x.gallery.map(g=>g.src)):[v.groupSrc,...v.items.map(x=>x.src)].filter(Boolean);
export const visibleCount=v=>v.items.filter(x=>x.status==='visible').length;
export const coverOf=x=>x.gallery.find(g=>g.id===x.coverId&&g.visible&&!isVideo(g))?.src||x.gallery.find(g=>g.visible&&!isVideo(g))?.src||x.gallery.find(g=>!isVideo(g))?.src||'';
function check(x,m){if(!x)throw new Error(m)}
function text(v,max,required,label){check(typeof v==='string'&&v.length<=max&&(!required||v.trim()),'Revisa '+label+'.');return v.trim()}
function id(v){check(typeof v==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(v),'Identificador inválido.');return v}
function bool(v){check(typeof v==='boolean','Visibilidad inválida.');return v}
function image(v,required=false){if(!v&&!required)return '';check(collectionImageAllowed(v),'La fotografía no es válida.');return v}
function localized(o,fields,required=true){const out={};for(const l of ['es','en']){out[l]={};for(const [field,max] of Object.entries(fields))out[l][field]=text(o?.[l]?.[field],max,required,field+' ('+l.toUpperCase()+')')}return out}
export function validateCollection(kind,v){
 check(collectionTypes.includes(kind)&&v&&Array.isArray(v.items),'Contenido inválido.');
 const portfolio=kind==='portfolio';check(v.items.length<=(portfolio?60:40),'Se superó el límite de elementos.');
 const result={...localized(v,portfolio?{title:160,description:600}:{title:160,visionTitle:100,vision:900})};
 if(!portfolio){result.groupSrc=image(v.groupSrc);result.visionVisible=bool(v.visionVisible);if(result.visionVisible)check(result.groupSrc,'Agrega la fotografía de la sección de visión.')}
 result.items=v.items.map(x=>{
  check(x&&statuses.includes(x.status),'Estado inválido.');
  const active=x.status==='visible';const item={id:id(x.id),status:x.status,...localized(x,portfolio?{name:120,description:900}:{name:100,role:100,description:900},active)};
  check(item.es.name,'Escribe un nombre en español.');
  if(portfolio){
   check(Array.isArray(x.gallery)&&x.gallery.length<=40,'Cada boda admite hasta 40 fotos o videos.');
   item.gallery=x.gallery.map(g=>{
    const type=g.type===undefined?'image':g.type;check(type==='image'||type==='video','Tipo de archivo inválido.');
    if(type==='video')check(typeof g.src==='string'&&videoPattern.test(g.src),'El video no es válido.');
    return {id:id(g.id),type,src:type==='video'?g.src:image(g.src,true),visible:bool(g.visible)};
   });
   check(new Set(item.gallery.map(g=>g.id)).size===item.gallery.length,'No repitas fotografías en la galería.');
   item.coverId=x.coverId===''?'':id(x.coverId);
   if(item.coverId)check(item.gallery.some(g=>g.id===item.coverId&&g.visible&&!isVideo(g)),'Selecciona una portada visible.');
   if(active)check(item.gallery.some(g=>g.visible&&!isVideo(g))&&item.coverId,'Una boda visible requiere una fotografía de portada visible.');
  }else item.src=image(x.src,active);
  return item;
 });
 check(new Set(result.items.map(x=>x.id)).size===result.items.length,'No se permiten elementos duplicados.');
 return result;
}
export function newCollectionItem(kind,id,name=''){
 const localized={es:{name,description:'',...(kind==='team'?{role:''}:{})},en:{name,description:'',...(kind==='team'?{role:''}:{})}};
 return {id,status:'draft',...localized,...(kind==='portfolio'?{gallery:[],coverId:''}:{src:''})};
}
