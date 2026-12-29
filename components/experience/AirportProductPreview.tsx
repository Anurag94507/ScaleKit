'use client';
import { useState } from 'react';
const items=[{name:'Handmade jute bag',code:'SHG-101',price:350,stock:24},{name:'Ayodhya souvenir',code:'SHG-102',price:180,stock:16},{name:'Local sweets pack',code:'SHG-103',price:240,stock:8}];
export default function AirportProductPreview({interactive=false}:{interactive?:boolean}){
 const [tab,setTab]=useState<'Dashboard'|'Billing'|'Scanner'>('Dashboard');
 const [qty,setQty]=useState([1,0,0]),[invoice,setInvoice]=useState(false);
 const total=items.reduce((a,x,i)=>a+x.price*qty[i],0);
 return <div className="sk47-airport-ui" aria-label="SHG billing interface sample">
  <div className="sk47-ui-window"><i/><i/><i/><span>SHG Operations / Ayodhya</span><small>Sample data</small></div>
  <div className="sk47-ui-body"><aside><strong>SHG Billing</strong>{(['Dashboard','Billing','Scanner'] as const).map(t=>interactive?<button key={t} type="button" onClick={()=>{setTab(t);setInvoice(false)}} aria-pressed={tab===t}>{t}</button>:<span key={t} className={t===tab?'active':''}>{t}</span>)}<span>Inventory</span><span>Reports</span></aside>
  <div className="sk47-ui-main"><h3>{tab==='Dashboard'?'Dashboard':tab==='Scanner'?'Barcode scanner':'Billing terminal'}</h3><small>{tab==='Dashboard'?'Overview · Products':tab==='Scanner'?'Select a sample product to simulate scanning':'Manage your current invoice'}</small>
  {tab==='Dashboard'?<><div className="sk47-ui-metrics"><div><span>Total invoices</span><b>24</b></div><div><span>Products in stock</span><b>48</b></div><div><span>Sample sales</span><b>₹8,420</b></div></div><h4>Recent invoices</h4>{['SHG-0024','SHG-0023','SHG-0022'].map((id,i)=><div className="sk47-ui-row" key={id}><span>Invoice #{id}</span><strong>₹{[830,350,420][i]}</strong><small>Paid</small></div>)}</>:<><div className="sk47-ui-products">{items.map((x,i)=><div className="sk47-ui-row" key={x.code}><span>{x.name}<small>{x.code} · ₹{x.price}</small></span><strong>{qty[i]}</strong><button type="button" onClick={()=>{setQty(q=>q.map((v,j)=>j===i?Math.min(v+1,x.stock):v));setInvoice(false)}} aria-label={'Add '+x.name}>+</button></div>)}</div><div className="sk47-ui-total"><span>Total</span><b>₹{total.toLocaleString('en-IN')}</b></div><button className="sk47-ui-action" disabled={!total} onClick={()=>setInvoice(true)}>Generate sample invoice</button>{invoice&&<p role="status" className="sk47-ui-confirm">Sample invoice generated · ₹{total.toLocaleString('en-IN')}</p>}</>}
  </div></div></div>
}
