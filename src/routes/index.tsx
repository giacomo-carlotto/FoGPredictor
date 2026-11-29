import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { BatteryFull, Bluetooth, ChevronsRight, House, ChartColumn, Mic, AudioLines, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type DemoScreen } from '@/lib/demo';
import { usePredictions } from '@/lib/predictions';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Gait — Interactive app concept' },
    { name: 'description', content: 'Five reference-faithful screens demonstrating a gait-support application. University prototype with simulated data.' },
    { property: 'og:title', content: 'Gait — Interactive app concept' },
    { property: 'og:description', content: 'Explore Home, Statistics, Voice Check, Cueing Active and Fall Alert in a visual university prototype.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
const screens = [
  { id: 'home', label: 'HOME', Icon: House }, { id: 'statistics', label: 'STATISTICS', Icon: ChartColumn },
  { id: 'voice', label: 'VOICE CHECK', Icon: Mic }, { id: 'cue', label: 'CUEING ACTIVE', Icon: AudioLines },
  { id: 'fall', label: 'FALL ALERT', Icon: TriangleAlert },
] as const;
function Wave({ small = false }: { small?: boolean }) {
  const heights = small ? [3,5,8,12,24,39,58,45,30,17,34,22,12,9,14,28,16,10,6,3,2] : [4,8,13,22,36,58,73,51,31,12,5,4,5,9,17,32,68,106,84,61,37,61,48,29,16,38,54,36,19,9,5,4,5,6,11,24,37,54,40,23,12,7,4];
  return <svg className="ref-wave" viewBox={`0 0 ${heights.length * 8} 116`} aria-label="Audio waveform" role="img">{heights.map((h, i) => <line key={i} className="wave-bar" style={{ animationDelay: `${(i%9)*0.09}s` }} x1={i*8+4} x2={i*8+4} y1={(116-h)/2} y2={(116+h)/2} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />)}</svg>;
}
function Chart({ weekly = false }: { weekly?: boolean }) {
 const values = weekly ? [78,98,100,78,65,111,68] : [30,90,120,60,60,30,0];
 const labels = weekly ? ['M','T','W','T','F','S','S'] : ['08','10','12','14','16','18','20'];
 return <svg className="ref-chart" viewBox="0 0 350 166" role="img" aria-label={weekly ? 'Weekly average events' : 'Today’s events by hour'}>{[8,38,68,98,128].map(y => <line key={y} className="chart-grid" x1="0" x2="350" y1={y} y2={y} />)}{values.map((h,i) => <g key={i}><rect className={`chart-bar ${weekly && i===6 ? 'chart-future' : 'chart-fill'}`} style={{ animationDelay: `${i*0.07}s` }} x={i*50+8} y={128-h} width="31" height={h}><title>{labels[i]}: {Math.round(h/30*10)/10}</title></rect><text className="chart-text" textAnchor="middle" x={i*50+23} y="152">{labels[i]}</text></g>)}</svg>;
}
function useCount(target: number, ms = 900) {
 const [v,setV] = useState(0);
 useEffect(() => { let n=0; const steps=20; const id=setInterval(() => { n++; setV(Math.round(target*(1-Math.pow(1-n/steps,3)))); if(n>=steps) clearInterval(id); }, ms/steps); return () => clearInterval(id); }, [target, ms]);
 return v;
}
function Home() {
 const [walk,setWalk] = useState(45);
 const [bat,setBat] = useState([85,92]);
 useEffect(() => { const a=setInterval(()=>setWalk(w=>w+1),6000); const b=setInterval(()=>setBat(x=>x.map(v=>Math.max(20,v-1))),15000); return () => { clearInterval(a); clearInterval(b); }; }, []);
 const shown = useCount(45, 1000);
 const { episodes } = usePredictions();
 const names = ['Smart Earbuds','Smart Ankle Brace'];
 return <div className="screen-body"><h1 className="rise">Hi Giancarlo</h1><p className="home-subtitle rise d1"><span className="live-dot" />Everything under control</p><section className="devices-block rise d2"><h2 className="ref-label">DEVICES</h2><div className="ref-device-list">{names.map((n,i) => <div className="ref-device" key={n}><div>{n}<br />{bat[i]}%</div><div className="device-readout"><BatteryFull /><Bluetooth className="bt-pulse" /></div></div>)}</div></section><h2 className="ref-label ref-today-label rise d3">TODAY</h2><section className="ref-today rise d3"><div className="ref-counters"><div><strong>{episodes.length}</strong><span>FoG Events</span></div><div><strong>0</strong><span>Falls</span></div></div><div className="ref-walking"><strong key={walk} className="tick">{walk===45 ? shown : walk}</strong><b>min</b><p>Walking · live</p></div></section></div>;
}
function Stats() {
 const avg = useCount(15, 900); const on = useCount(92, 1100);
 return <div className="screen-body"><h1 className="rise">Activity &amp; Freezing</h1><section className="ref-chart-section rise d1"><h2 className="ref-label">TODAY’S EVENTS</h2><Chart /></section><section className="ref-chart-section rise d2"><h2 className="ref-label">WEEKLY AVERAGE</h2><Chart weekly /></section><p className="ref-average rise d3">Average: {(avg/10).toFixed(1)} episodes/day</p><div className="ref-phase rise d3"><span>ON Phase</span><span>{on}%</span></div><div className="ref-progress"><span className="grow-bar" /></div></div>;
}
function Countdown({ called, onDone }: { called: boolean; onDone: () => void }) {
 const [s,setS] = useState(12);
 useEffect(() => { if (called) return; if (s<=0) { onDone(); return; } const t=setTimeout(()=>setS(s-1),1000); return () => clearTimeout(t); }, [s, called, onDone]);
 const dash = (s/12)*377;
 return <><div className="ref-timer"><svg viewBox="0 0 130 130" aria-hidden="true"><circle className="timer-track" cx="65" cy="65" r="60" /><circle className="timer-active" cx="65" cy="65" r="60" strokeDasharray={`${dash} 377`} /></svg><span>{called ? 0 : s}s</span></div><p className="ref-calling">{called ? <>Maria (Caregiver)<br />Call simulated</> : <>Calling Maria (Caregiver)<br />in {s}s...</>}</p></>;
}
function Slide({ onConfirm }: { onConfirm: () => void }) {
 const start = useRef<number | null>(null);
 const [drag, setDrag] = useState(0);
 return <div className="slide-control" role="button" tabIndex={0} aria-label="Slide for YES" onKeyDown={e => { if (e.key==='Enter' || e.key===' ') { e.preventDefault(); onConfirm(); } }} onPointerDown={e => { start.current=e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (start.current !== null) setDrag(Math.max(0,Math.min(e.currentTarget.clientWidth-76,e.clientX-start.current))); }} onPointerUp={e => { if (start.current !== null && (drag>65 || Math.abs(e.clientX-start.current)<8)) onConfirm(); start.current=null; setDrag(0); }} onPointerCancel={() => { start.current=null; setDrag(0); }}><span className="slide-knob" ref={node => { if(node) node.style.transform=`translateX(${drag}px)`; }}><ChevronsRight /></span><span>Slide for YES</span></div>;
}
function Index() {
 const [screen,setScreen] = useState<DemoScreen>('home');
 const [called,setCalled] = useState(false);
 function go(next: DemoScreen) { setScreen(next); setCalled(false); }
 return <main className="presentation">
      <section className={`reference-screen ${screen==='home' ? 'home-view' : screen==='statistics' ? 'stats-view' : screen==='voice' ? 'voice-view' : screen==='cue' ? 'cue-view' : 'fall-view'}`} aria-label={screens.find(s=>s.id===screen)?.label}><div className="screen-anim" key={screen}>
   {screen==='home' && <Home />}
   {screen==='statistics' && <Stats />}
   {screen==='voice' && <><div className="screen-body"><Wave small /><h1>“Are you having<br />a freezing<br />episode?”</h1><p className="ref-hint">Prompt sent to earbuds</p></div><div className="voice-controls"><Slide onConfirm={() => go('cue')} /><p>Or reply by voice</p></div></>}
   {screen==='cue' && <><div className="screen-body"><span className="ref-badge blink">CUEING ACTIVE</span><h1>Unfreezing in progress</h1><p className="ref-bpm"><span className="beat" />112 BPM</p><Wave /><p className="ref-cue-hint">Sound + Vibration active</p></div><div className="ref-actions"><Button className="ref-action" onClick={() => go('home')}>I’M UNFROZEN</Button><Button variant="ghost" className="ref-action ref-stop" onClick={() => go('home')}>Stop</Button></div></>}
   {screen==='fall' && <><div className="screen-body"><svg className="ref-warning" viewBox="0 0 80 74" role="img" aria-label="Fall warning"><path d="M33 8Q40-4 47 8L78 61Q84 74 69 74H11Q-4 74 2 61Z" fill="currentColor" /><path d="M40 26V45" stroke="var(--primary-foreground)" strokeWidth="7" strokeLinecap="round" /><circle cx="40" cy="56" r="4" fill="var(--primary-foreground)" /></svg><p className="ref-sos">SOS · Suspected Fall</p><h1>Did a fall<br />just occur?</h1><Countdown called={called} onDone={() => setCalled(true)} />{called && <p className="ref-notification" role="status">No real call has been made.</p>}</div><div className="ref-actions"><Button variant="outline" className="ref-action ref-outline" onClick={() => go('home')}>CANCEL · I’M OKAY</Button><Button className="ref-action" onClick={() => setCalled(true)} disabled={called}>{called ? 'CALL SIMULATED' : 'CALL NOW'}</Button></div></>}
   </div><nav className="tab-bar" aria-label="Prototype screens">{screens.map(({id,label,Icon}) => <Button variant="ghost" className="tab-item" key={id} aria-label={label} aria-current={screen===id ? 'page' : undefined} onClick={() => go(id)}><Icon /></Button>)}</nav>
    </section><footer className="reference-footer">University prototype · Simulated data · No real calls</footer>
 </main>;
}
