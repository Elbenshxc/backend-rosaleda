import {videoPattern,isVideo} from './video-model.mjs';
// Approved Rosaleda homepage, ES/EN, extracted from the last approved site.
// All public website changes remain disconnected until deliberately integrated.
const filenames=['img-8442-2160','64058919-1025','img-9517-1280','img-0747-2160','img-0758-1280','img-2628-2160','img-2602-1080','img-8462-1280'];
export const defaultImages=[...filenames.map(f=>'assets/home/'+f+'.webp'),'assets/home/IMG_0058.webp'];
export const baseline={
 hero:filenames.map((f,i)=>({id:'original-'+(i+1),type:'image',src:'assets/home/'+f+'.webp',visible:true})),
 team:{visible:true,src:'assets/home/IMG_0058.webp',es:{kicker:'El estudio',title:'Detrás de cada detalle, una mirada',description:'Conoce a las personas que dan forma a cada celebración',link:'Conoce al equipo'},en:{kicker:'The studio',title:'Behind every detail, a vision',description:'Meet the people who bring each celebration to life',link:'Meet the team'}},
 portfolio:{visible:true,es:{title:'Cada historia, su propio escenario',link:'Explora las celebraciones'},en:{title:'Every story, its own setting',link:'Explore the celebrations'},items:[
 {id:'velas-y-tonos-vino',src:'assets/home/64058919-1025.webp',visible:true,es:{name:'Karla y Darío',description:'Una mesa de carácter íntimo reúne a los invitados entre la luz de las velas y una puesta en escena envolvente'},en:{name:'Karla & Darío',description:'An intimate table brings guests together in candlelight and an immersive setting'}},
 {id:'carpa-en-olivo',src:'assets/home/img-0747-2160.webp',visible:true,es:{name:'Fer y Armando',description:'Una celebración bajo una carpa, con una atmósfera cálida que invita a compartir la mesa'},en:{name:'Fer & Armando',description:'A celebration under a tent, with a warm atmosphere inviting guests to share the table'}}
 ]},
 invitation:{visible:true,es:{kicker:'Tu próxima celebración',title:'Empecemos por imaginarlo',description:'Cuéntanos lo que tienes en mente'},en:{kicker:'Your next celebration',title:'Let’s begin with an idea',description:'Tell us what you have in mind'}}
};
export const cloneHome=(v=baseline)=>structuredClone(v);
export const mediaPattern=/^\/api\/media\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const imageAllowed=v=>typeof v==='string'&&(defaultImages.includes(v)||mediaPattern.test(v));
export const homeImageRefs=v=>[...v.hero.filter(x=>!isVideo(x)).map(x=>x.src),v.team.src,...v.portfolio.items.map(x=>x.src)];
export const homeVideoRefs=v=>v.hero.filter(isVideo).map(x=>x.src);
export const initialHome=()=>({draft:cloneHome(),approved:cloneHome(),revision:0,approvedRevision:0,updatedAt:null,approvedAt:null});
function check(b,message){if(!b)throw new Error(message)}
const bool=v=>{check(typeof v==='boolean','Estado de visibilidad inválido.');return v};
const img=v=>{check(imageAllowed(v),'Fotografía no válida.');return v};
function localized(v,fields){const result={};for(const l of ['es','en']){result[l]={};for(const [k,max] of Object.entries(fields)){const t=v?.[l]?.[k];check(typeof t==='string'&&t.trim().length>0&&t.length<=max,'Revisa los textos en español e inglés.');result[l][k]=t.trim()}}return result}
export function validateHome(v){
 check(v&&typeof v==='object','Contenido inválido.');
 check(Array.isArray(v.hero)&&v.hero.length>=1&&v.hero.length<=20,'La portada debe tener de 1 a 20 fotos o videos.');
 const hero=v.hero.map(x=>{check(typeof x?.id==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(x.id),'Identificador inválido.');const type=x.type===undefined?'image':x.type;check(type==='image'||type==='video','Tipo de archivo inválido.');if(type==='video')check(typeof x.src==='string'&&videoPattern.test(x.src),'El video no es válido.');return{id:x.id,type,src:type==='video'?x.src:img(x.src),visible:bool(x.visible)}});
 check(new Set(hero.map(x=>x.id)).size===hero.length,'No se permiten archivos duplicados en el orden.');
 check(hero.some(x=>x.visible),'Deja al menos una foto o un video visible en portada.');
 check(v.team&&v.portfolio&&v.invitation,'Faltan secciones.');
 const team={visible:bool(v.team.visible),src:img(v.team.src),...localized(v.team,{kicker:80,title:160,description:600,link:80})};
 check(Array.isArray(v.portfolio.items)&&v.portfolio.items.length===2,'Los proyectos de Inicio deben conservar los dos proyectos aprobados.');
 const items=v.portfolio.items.map(item=>{const orig=baseline.portfolio.items.find(x=>x.id===item.id);check(orig,'Proyecto no reconocido.');return{id:item.id,src:orig.src,visible:bool(item.visible),...localized(item,{name:100,description:600})}});
 check(new Set(items.map(x=>x.id)).size===2,'No se permiten proyectos repetidos.');
 const portfolio={visible:bool(v.portfolio.visible),...localized(v.portfolio,{title:160,link:100}),items};
 const invitation={visible:bool(v.invitation.visible),...localized(v.invitation,{kicker:100,title:160,description:600})};
 return {hero,team,portfolio,invitation};
}
