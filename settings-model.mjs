import {cleanText} from './inquiries-model.mjs';
export const MAX_FAQ=30;
const initial={
 contact:{
  email:{value:'rosaledastudio@gmail.com',visible:true},
  whatsapp:{value:'+524491832180',visible:true},
  instagram:{value:'rosaledastudio',visible:true}
 },
 faq:{
  title:{es:'Preguntas frecuentes',en:'Frequently asked questions'},
  items:[
   {id:'cotizacion',visible:true,es:{question:'¿Qué necesito para solicitar una cotización?',answer:'Comparte la fecha aproximada, la ciudad o el lugar, el número de invitados y lo que imaginas para tu celebración. Lo que siga por definir puede quedar pendiente.'},en:{question:'What do I need to request a proposal?',answer:'Share your approximate date, city or venue, guest count and what you imagine for your celebration. Anything you have not decided yet can be left open.'}},
   {id:'propuesta',visible:true,es:{question:'¿Qué puede incluir una propuesta de Rosaleda?',answer:'Cada propuesta se desarrolla según el proyecto. El alcance del diseño, la planeación y la producción se revisa con el estudio y se detalla en la cotización.'},en:{question:'What can a Rosaleda proposal include?',answer:'Every proposal is developed around the project. The scope of design, planning and production is discussed with the studio and detailed in the proposal.'}},
   {id:'fecha',visible:true,es:{question:'¿Cómo se confirma la fecha de mi celebración?',answer:'Enviar una solicitud no reserva la fecha. Rosaleda confirmará la disponibilidad y compartirá los pasos y las condiciones para formalizar el proyecto.'},en:{question:'How is my celebration date confirmed?',answer:'Sending an enquiry does not reserve a date. Rosaleda will confirm availability and explain the next steps and conditions for booking your project.'}}
  ]
 },
 notifications:{enabled:false,email:''}
};
export const cloneSettings=v=>structuredClone(v??initial);
export const initialSettings=()=>({draft:cloneSettings(),approved:cloneSettings(),revision:0,approvedRevision:0,updatedAt:null,approvedAt:null});
const checkBool=(v,label)=>{if(typeof v!=='boolean')throw Error(label+' no válido.');return v};
const emailPattern=/^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/;
export function normalizeContact(kind,value,required=false){
 let v=cleanText(value,kind==='whatsapp'?'WhatsApp':kind==='instagram'?'Instagram':'Correo electrónico',254,required);
 if(!v)return '';
 if(kind==='email'){if(!emailPattern.test(v))throw Error('Revisa el correo electrónico.');return v}
 if(kind==='whatsapp'){
  if(!/^\+[0-9(). -]+$/.test(v))throw Error('Escribe el número de WhatsApp con el código de país, por ejemplo +52.');
  v='+'+v.replace(/\D/g,'');if(!/^\+[1-9]\d{7,14}$/.test(v))throw Error('Revisa el número de WhatsApp.');return v;
 }
 if(kind==='instagram'){v=v.replace(/^@/,'').toLowerCase();if(!/^[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?$/.test(v)||v.includes('..'))throw Error('Escribe el usuario de Instagram, sin URL.');return v}
 throw Error('Tipo de contacto no válido.');
}
export function contactLink(kind,value){
 if(!value)return '';
 try{const v=normalizeContact(kind,value);if(kind==='email')return 'mailto:'+encodeURIComponent(v).replace('%40','@');if(kind==='whatsapp')return 'https://wa.me/'+v.slice(1);return 'https://www.instagram.com/'+v+'/'}catch{return ''}
}
export function newFaq(id){return {id,visible:false,es:{question:'',answer:''},en:{question:'',answer:''}}}
export function validateSettings(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||!d.contact||!d.faq||!d.notifications)throw Error('Configuración no válida.');
 const contact={};
 for(const k of ['email','whatsapp','instagram']){
  const item=d.contact[k];if(!item||typeof item!=='object')throw Error('Revisa los datos de contacto.');
  const visible=checkBool(item.visible,'Visibilidad del contacto');contact[k]={visible,value:normalizeContact(k,item.value,visible)};
 }
 const title={es:cleanText(d.faq.title?.es,'Título en español',120,true),en:cleanText(d.faq.title?.en,'Título en inglés',120,true)};
 if(!Array.isArray(d.faq.items)||d.faq.items.length>MAX_FAQ)throw Error('Puedes guardar hasta '+MAX_FAQ+' preguntas.');
 const ids=new Set(),items=d.faq.items.map((item,i)=>{
  if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(item.id)||ids.has(item.id))throw Error('Identificador de pregunta no válido o duplicado.');
  ids.add(item.id);const visible=checkBool(item.visible,'Visibilidad de la pregunta'),out={id:item.id,visible};
  for(const l of ['es','en']){const label='pregunta '+(i+1)+' en '+(l==='es'?'español':'inglés');out[l]={question:cleanText(item[l]?.question,label,220,visible),answer:cleanText(item[l]?.answer,'respuesta de la '+label,2000,visible)}}
  return out;
 });
 const enabled=checkBool(d.notifications.enabled,'Preferencias de avisos'),email=normalizeContact('email',d.notifications.email,enabled);
 return {contact,faq:{title,items},notifications:{enabled,email}};
}
// Explicit allowlist: the notification destination is private and never part
// of future public settings. Draft or hidden entries are never exposed.
export function publicSettings(approved){
 const contact={};for(const [k,x] of Object.entries(approved.contact))if(x.visible)contact[k]={value:x.value,url:contactLink(k,x.value)};
 return {contact,faq:{title:{...approved.faq.title},items:approved.faq.items.filter(x=>x.visible).map(x=>({id:x.id,es:{...x.es},en:{...x.en}}))}};
}
