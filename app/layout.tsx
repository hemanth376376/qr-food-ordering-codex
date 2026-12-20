import type { Metadata } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { StationProvider } from '@/components/app-provider';
import { Shell } from '@/components/shell';
export const metadata:Metadata={title:'Charge & Dine | EV Station Food Platform',description:'Order fresh food to your parked EV at a connected charging station.'};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body><StationProvider><Shell>{children}</Shell></StationProvider></body></html>;
}
