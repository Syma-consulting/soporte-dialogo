import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'Soporte Diálogo | Panel de tickets',description:'Bandeja de soporte operacional'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
