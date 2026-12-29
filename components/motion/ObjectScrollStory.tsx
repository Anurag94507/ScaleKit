'use client';
import { useEffect, useRef, useState } from 'react';

const scenes: Record<string, {heading:string; items:string[]; detail:string[]; image:string}> = {
 gyms:{heading:'Build your strength.',items:['20 kg','60 kg','100 kg','140 kg'],detail:['The bar is ready.','First pair of plates locks in.','More resistance, more focus.','Fully loaded. Start your trial.'],image:''},
 medinova:{heading:'From shelf to doorstep.',items:['Select product','Scan batch','Pack order','Invoice ready'],detail:['Find the product in stock.','Match an available batch and expiry.','Review the order and prescription where required.','Generate an invoice and update inventory.'],image:'/assets/demos/pharmacy/hero.jpg'},
 aurevia:{heading:'From application to campus.',items:['Explore campus','Application','Admission pass','Student portal'],detail:['Explore programmes.','Submit an application.','An administrator reviews the application.','Access attendance and marks.'],image:'/assets/demos/university/hero.jpg'},
 restaurants:{heading:'From menu to table.',items:['Menu','Select','Kitchen','Serve'],detail:['Explore dishes.','Choose your favourites.','Prepare the order.','Your table is ready.'],image:'/assets/demos/restaurant/hero.jpg'},
 salons:{heading:'A complete salon visit.',items:['Discover','Select','Book','Confirm'],detail:['Explore services.','Pick a treatment.','Choose a time.','Your appointment is ready.'],image:'/assets/demos/salon/hero.jpg'},
 'real-estate':{heading:'Find your next address.',items:['Explore','Shortlist','Tour','Enquire'],detail:['Discover homes.','Compare properties.','Arrange a viewing.','Connect with the agent.'],image:'/assets/demos/real-estate/hero.jpg'},
 education:{heading:'A path to learning.',items:['Discover','Choose','Register','Learn'],detail:['Explore courses.','Select a programme.','Register interest.','Start learning.'],image:'/assets/demos/education/hero.jpg'},
 ecommerce:{heading:'From discovery to delivery.',items:['Browse','Cart','Checkout','Track'],detail:['Explore products.','Add favourites to cart.','Review the order.','Track the shipment.'],image:'/assets/demos/ecommerce/hero.jpg'}
};
export default function ObjectScrollStory({slug,onExplore}:{slug:string;onExplore?:()=>void}) {
 const story=scenes[slug];
 const ref=useRef<HTMLElement>(null), stage=useRef<HTMLDivElement>(null), stepRef=useRef(0), audio=useRef<AudioContext|null>(null), soundRef=useRef(false);
 const [step,setStep]=useState(0),[sound,setSound]=useState(false);
 const [enhanced,setEnhanced]=useState(false);
 useEffect(()=>{
  const el=ref.current; if(!el||!story)return;
  setEnhanced(true); const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hit=()=>{const ctx=audio.current;if(!soundRef.current||!ctx||ctx.state!=='running')return;
   const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain(); o.type='triangle';o.frequency.setValueAtTime(145,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.22,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.24);
  };
  const update=()=>{const r=el.getBoundingClientRect(); const stickyTop=stage.current?parseFloat(getComputedStyle(stage.current).top)||60:60;const travel=Math.max(1,r.height-(stage.current?.offsetHeight||400));const p=reduce.matches?1:Math.min(1,Math.max(0,(stickyTop-r.top)/travel)); const next=Math.min(3,Math.floor(p*3.999));stage.current?.style.setProperty('--story-progress',String(p));if(next!==stepRef.current){if(next>stepRef.current&&slug==='gyms'&&r.bottom>0&&r.top<innerHeight)hit();stepRef.current=next;setStep(next)}};
  update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update,{passive:true});reduce.addEventListener('change',update);return()=>{removeEventListener('scroll',update);removeEventListener('resize',update);reduce.removeEventListener('change',update)};
 },[slug,story]);
 useEffect(()=>()=>{void audio.current?.close()},[]);
 if(!story)return null;
 async function toggle(){if(sound){soundRef.current=false;setSound(false);return}try{audio.current??=new AudioContext();await audio.current.resume();soundRef.current=true;setSound(true)}catch{setSound(false)}}
 return <section ref={ref} className={'sk-object-story sk-object-'+slug+(enhanced?' sk-story-ready':'')} aria-label={story.heading}>
  <div ref={stage} className="sk-object-stage" data-step={step}>
    <div className="sk-object-copy"><p>INTERACTIVE SCROLL EXPERIENCE</p><h2>{story.heading}</h2><p>Scroll to follow the transformation.</p><div className="sk-story-steps" aria-label="Animation chapters">{story.items.map((item,i)=><button key={item} type="button" aria-pressed={step===i} onClick={()=>{const el=ref.current;if(!el)return;const top=stage.current?parseFloat(getComputedStyle(stage.current).top)||60:60;const travel=Math.max(1,el.offsetHeight-(stage.current?.offsetHeight||400));window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-top+travel*(i===3?0.93:i/4+.02),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}}>{item}</button>)}</div>
      <div className="sk-object-status"><strong>{story.items[step]}</strong><span>{story.detail[step]}</span></div>
      {onExplore&&<button className="sk50-story-cta" type="button" onClick={()=>{onExplore();window.scrollTo({top:0,behavior:'smooth'})}}>{slug==='aurevia'?'Open student portal':'Explore Pharmacy OS'} ↗</button>}
      {slug==='gyms'&&<button type="button" className="sk-sound-toggle" onClick={toggle} aria-pressed={sound}>{sound?'Sound on — mute':'Enable weight impact sound'}</button>}
    </div>
    <div className="sk-object-visual">
      {slug==='gyms'?<div className="sk-barbell" aria-hidden="true"><div className="sk-bar"/><div className="sk-sleeve left"/><div className="sk-sleeve right"/>{[0,1,2].map(n=><div key={n} className={'sk-plate-pair '+(step>n?'loaded':'')} style={{'--plate':n} as React.CSSProperties}><i className="left"><span>20 KG</span></i><i className="right"><span>20 KG</span></i></div>)}<div className="sk-collar left"/><div className="sk-collar right"/></div>:
      slug==='medinova'?<div className="sk50-pharmacy-scene" aria-hidden="true"><div className="sk50-scene-orbit"/><div className="sk50-counter"/><div className="sk50-product"><div className="sk50-product-face"><span>MEDINOVA · SAMPLE</span><strong>CARE<br/>ESSENTIALS</strong><b>✚</b><div className="sk50-barcode"/></div></div><div className="sk50-scanner"><span>SCAN</span><i/></div><div className="sk50-scan-result"><b>Batch verified ✓</b><small>Stock · expiry checked</small></div><div className="sk50-parcel"><div/><b>MediNova</b><small>DEMO ORDER</small></div><div className="sk50-receipt"><b>ORDER RECEIPT</b><span>Batch recorded</span><span>Stock updated</span><strong>Ready ✓</strong></div></div>:
      slug==='aurevia'?<div className="sk50-campus-scene" aria-hidden="true"><div className="sk50-scene-orbit"/><div className="sk50-campus-frame"><img src="/assets/demos/university/campus.jpg" alt="" loading="lazy"/><div><b>AUREVIA</b><small>YOUR CAMPUS TOUR</small></div></div><div className="sk50-application-sheet"><b>APPLICATION</b><span>Programme selected</span><i/><i/><i/><strong>Submitted ✓</strong></div><div className="sk50-pass"><div className="sk50-pass-photo">A</div><div><b>STUDENT PASS</b><small>AVS · DEMO</small><span>Admitted ✓</span></div></div><div className="sk50-student-device"><b>Student portal</b><div><small>Attendance</small><strong>86%</strong><i/></div><div><small>Academic progress</small><strong>Semester 1</strong></div><span>Timetable · Results · Services</span></div></div>:<div className="sk-workflow-object" aria-hidden="true"><div className="sk-workflow-frame"><img src={story.image} alt="" loading="lazy"/><div className="sk-scan-line"/><div className="sk-workflow-label">{story.items[step]}</div></div><div className="sk-workflow-cards">{story.items.map((item,i)=><div key={item} className={step>=i?'active':''}><span>{step>=i?'✓':'○'}</span>{item}</div>)}</div></div>}
      <div className="sk-object-progress" aria-hidden="true">{story.items.map((item,i)=><span key={item} className={step>=i?'active':''}/>)}</div>
    </div>
  </div>
 </section>
}
