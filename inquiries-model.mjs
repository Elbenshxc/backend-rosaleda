export const statuses=Object.freeze({new:'Nuevas',following:'En seguimiento',confirmed:'Confirmadas',archived:'Archivadas'});
export const statusNames=Object.freeze({new:'Nueva',following:'En seguimiento',confirmed:'Confirmada',archived:'Archivada'});
export const sources=Object.freeze({web:'Formulario web',whatsapp:'WhatsApp',instagram:'Instagram',email:'Correo',other:'Otro'});
export const PAGE_SIZE=20;
const has=(o,k)=>Object.hasOwn(o,k);
export function cleanText(value,label,max,required=false){
 if(value==null)value='';
 if(typeof value!=='string')throw Error(label+' no válido.');
 const v=value.trim();if(v.length>max||required&&!v)throw Error('Revisa '+label.toLowerCase()+'.');return v;
}
function optionalNumber(value,label,min,max,integer=false){
 if(value==null||value==='')return null;
 if(!['string','number'].includes(typeof value)||(typeof value==='string'&&!/^\d+(?:\.\d+)?$/.test(value.trim())))throw Error(label+' no válido.');
 const n=Number(value);if(!Number.isFinite(n)||n<min||n>max||integer&&!Number.isInteger(n))throw Error('Revisa '+label.toLowerCase()+'.');return n;
}
export function validateInquiry(input,{publicForm=false}={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Solicitud inválida.');
 const name=cleanText(input.name,'Nombre',120,true),email=cleanText(input.email,'Correo electrónico',254,publicForm),phone=cleanText(input.phone,'Teléfono',30,publicForm);
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Revisa el correo electrónico.');
 if(phone&&(!/^[+0-9() .-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))throw Error('Revisa el teléfono.');
 if(!email&&!phone)throw Error('Indica un correo o teléfono de contacto.');
 const date=cleanText(input.date,'Fecha',10);
 if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T12:00:00Z'))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date))throw Error('Fecha no válida.');
 const source=publicForm?'web':(input.source||'other');if(!has(sources,source)||!publicForm&&source==='web')throw Error('Origen de solicitud no válido.');
 if(publicForm&&(input.consent!==true||input.website))throw Error('Verifica el formulario y acepta el aviso de privacidad.');
 return {name,email,phone,date,guests:optionalNumber(input.guests,'Número de invitados',1,10000,true),budget:optionalNumber(input.budget,'Presupuesto',0,1000000000),city:cleanText(input.city,'Ciudad',160),venue:cleanText(input.venue,'Lugar',200),message:cleanText(input.message,'Idea del evento',3000),source,lang:publicForm&&input.lang==='en'?'en':'es'};
}
export function validateStatus(v){if(!has(statuses,v))throw Error('Estado no válido.');return v}
export function validateNote(v){return cleanText(v,'Nota',2000,true)}
export function readFilters(searchParams){
 const status=searchParams.get('status')||'all';if(status!=='all')validateStatus(status);
 const q=cleanText(searchParams.get('q')||'','Búsqueda',120);
 const page=Number(searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>10000)throw Error('Página no válida.');
 return {status,q,page};
}
export function countInquiries(items){const counts={all:items.length,new:0,following:0,confirmed:0,archived:0};for(const x of items)if(has(statuses,x.status))counts[x.status]++;return counts}
export function filterInquiries(items,{status,q,page}){
 const query=q.toLowerCase();const list=items.filter(x=>(status==='all'||x.status===status)&&(!query||[x.name,x.email,x.phone,x.city,x.venue].some(v=>String(v||'').toLowerCase().includes(query)))).sort((a,b)=>b.created_at-a.created_at||String(b.id).localeCompare(String(a.id)));
 return {items:list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(({notes,...x})=>x),counts:countInquiries(items),total:list.length,page,pageSize:PAGE_SIZE};
}
export function demoInquiries(){
 const t=Date.now(),day=86400000;
 const rows=[
 ['Sofía y Daniel','sofia.daniel@example.invalid','', '2027-05-22',140,180000,'Aguascalientes','Jardín por definir','Queremos una boda íntima al aire libre, con flores blancas y una mesa muy especial.','web','new',0],
 ['Mariana y Pablo','mariana.pablo@example.invalid','','2027-09-18',220,250000,'León','Hacienda','Una celebración en una hacienda, con una atmósfera cálida y velas.','instagram','following',2],
 ['Valeria y Andrés','valeria.andres@example.invalid','','2027-07-10',85,120000,'San Miguel de Allende','','Buscamos una propuesta elegante para cenar bajo las estrellas.','whatsapp','confirmed',8],
 ['Isabel y José','isabel.jose@example.invalid','','',100,null,'Guadalajara','','Nos gustaría conocer las opciones de diseño y producción.','web','archived',17]
 ];
 return rows.map((r,i)=>({id:'demo-inquiry-'+(i+1),name:r[0],email:r[1],phone:r[2],date:r[3],guests:r[4],budget:r[5],city:r[6],venue:r[7],message:r[8],source:r[9],lang:'es',status:r[10],created_at:t-r[11]*day,updated_at:t-r[11]*day,revision:1,notes:i===1?[{id:'demo-note-1',body:'Se envió una propuesta inicial. Pendiente confirmar disponibilidad y fecha.',author:'Administración Rosaleda',created_at:t-day}]:[]}));
}
