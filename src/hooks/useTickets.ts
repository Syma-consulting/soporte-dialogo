'use client';
import {useCallback,useEffect,useState} from 'react';
import {listTickets,updateTicket} from '@/services/tickets';
import type {Ticket,Estado} from '@/types/ticket';
export function useTickets(){const [tickets,setTickets]=useState<Ticket[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [updated,setUpdated]=useState('');const reload=useCallback(async()=>{setLoading(true);setError('');try{setTickets(await listTickets());setUpdated(new Date().toLocaleTimeString('es-CL'));}catch(e){setError(e instanceof Error?e.message:'Error al cargar');}finally{setLoading(false);}},[]);useEffect(()=>{void reload()},[reload]);async function change(numero:string,estado:Estado){await updateTicket(numero,estado);setTickets(old=>old.map(t=>t.numero===numero?{...t,estado,resuelto_en:estado==='resuelto'?new Date().toISOString():null}:t));}return {tickets,loading,error,updated,reload,change};}
