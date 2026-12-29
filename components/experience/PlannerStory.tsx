'use client';
import { useEffect, useRef } from 'react';

const stages=[
 {title:'Define the outcome',copy:'What should the website, app or campaign achieve? Identify the audience and the most important action.',img:'/assets/work/office-900.webp'},
 {title:'Shape the experience',copy:'Choose screens, features, content, integrations and the journey your customers should follow.',img:'/assets/demos/shots/aurevia-desktop.webp'},
 {title:'Build the roadmap',copy:'Review your selected features and launch priorities, then discuss a tailored proposal.',img:'/assets/work/dash-900.webp'},
];
export default function PlannerStory(){
 const outer=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=outer.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let frame=0;
  const paint=()=>{frame=0;const r=el.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));el.style.setProperty('--planner-p',p.toFixed(4));};
  const queue=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  queue();window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)}
 },[]);
 return <section className="sk45-planner-story" ref={outer}><div className="xp-shell"><div className="sk45-section-head"><div><p className="sk45-kicker">Your project roadmap</p><h2>From idea to launch.</h2></div><p>Scroll through the three stages, then build your project brief below.</p></div><div className="sk45-roadmap">{stages.map((s,i)=><article key={s.title} style={{'--step':i} as React.CSSProperties}><img src={s.img} alt={s.title+' concept'} width="720" height="430" loading="lazy"/><div><small>Step {i+1}</small><h3>{s.title}</h3><p>{s.copy}</p></div></article>)}</div></div></section>
}
