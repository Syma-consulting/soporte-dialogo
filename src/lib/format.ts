export const formatDate=(value?:string|null)=>value?new Intl.DateTimeFormat('es-CL',{dateStyle:'short',timeStyle:'short',timeZone:'America/Santiago'}).format(new Date(value)):'—';
export const initials=(name:string)=>name.split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase();
