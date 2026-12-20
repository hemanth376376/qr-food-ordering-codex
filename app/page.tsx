import Link from 'next/link';
import { ArrowRight, Radio, Zap } from 'lucide-react';
import StationScene from '@/components/station-scene';
import BayPreview from '@/components/bay-preview';
export default function Home(){
  return <div className="home-container">
    <section className="hero">
      <StationScene/>
      <div className="hero-copy">
        <div className="hero-kicker"><span className="kicker-icon"><Zap size={14} fill="currentColor"/></span> CONNECTED EV EXPERIENCE</div>
        <h1>Charge up.<br/><em>Eat well.</em></h1>
        <p>Scan your bay’s QR code to browse café and nearby restaurant menus. Your food comes to your parking bay.</p>
        <div className="hero-actions"><Link href="/customer" className="btn primary">Browse food menu <ArrowRight size={18}/></Link></div>
      </div>
      <div className="hero-bottom"><span><Radio size={14}/> Connected station</span><i/><span>San Francisco, CA</span></div>
    </section>
    <BayPreview/>
  </div>;
}
