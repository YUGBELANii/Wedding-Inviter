"use client";

import { FormEvent, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type EventItem = { id:string; title:string; event_type:string; starts_at:string|null; ends_at:string|null; is_all_day:boolean; venue_name:string|null; description:string|null; sort_order:number };
const TYPES = [
  ["engagement","Engagement"],["haldi","Haldi"],["mehendi","Mehendi"],["sangeet","Sangeet"],
  ["cocktail","Cocktail"],["wedding","Wedding"],["reception","Reception"],["custom","Custom"]
];
const TIMEZONES = ["Asia/Kolkata","Asia/Dubai","Asia/Singapore","Europe/London","America/New_York","America/Los_Angeles"];
function localInputToUtc(value:string, timezone:string) {
  if(!value) return null;
  const [datePart,timePart="00:00"] = value.split("T");
  const [year,month,day] = datePart.split("-").map(Number);
  const [hour,minute] = timePart.split(":").map(Number);
  const target = Date.UTC(year,month-1,day,hour,minute);
  let guess = target;
  for(let i=0;i<3;i++) {
    const parts = new Intl.DateTimeFormat("en-GB",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));
    const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value||0);
    const represented=Date.UTC(get("year"),get("month")-1,get("day"),get("hour"),get("minute"));
    guess += target-represented;
  }
  return new Date(guess).toISOString();
}
function utcToLocalInput(value:string|null, timezone:string) {
  if(!value)return "";
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(value));
  const get=(type:string)=>parts.find(p=>p.type===type)?.value||"00";
  return get("year")+"-"+get("month")+"-"+get("day")+"T"+get("hour")+":"+get("minute");
}
function calendarUrl(event:EventItem,timezone:string) {
  const start=event.starts_at?new Date(event.starts_at):null;
  if(!start)return "#";
  const end=event.ends_at?new Date(event.ends_at):new Date(start.getTime()+60*60*1000);
  const fmt=(d:Date)=>new Intl.DateTimeFormat("sv-SE",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(d).replace(/[-:]/g,"").replace(" ","T");
  const dates=event.is_all_day?fmt(start).slice(0,8)+"/"+fmt(new Date(end.getTime()+86400000)).slice(0,8):fmt(start)+"/"+fmt(end);
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(event.title)+"&dates="+dates+"&ctz="+encodeURIComponent(timezone)+"&location="+encodeURIComponent(event.venue_name||"")+"&details="+encodeURIComponent(event.description||"");
}
export default function WeddingFunctionsManager({weddingId,initialTimezone,events,onEventsChange,onNotice}:{weddingId:string;initialTimezone:string;events:EventItem[];onEventsChange:(events:EventItem[])=>void;onNotice:(message:string)=>void}) {
  const [timezone,setTimezone]=useState(initialTimezone);
  const [editing,setEditing]=useState<string|null>(null);
  const [title,setTitle]=useState("");
  const [type,setType]=useState("custom");
  const [start,setStart]=useState("");
  const [end,setEnd]=useState("");
  const [allDay,setAllDay]=useState(false);
  const [venue,setVenue]=useState("");
  const [description,setDescription]=useState("");
  const [busy,setBusy]=useState(false);
  const sorted=useMemo(()=>[...events].sort((a,b)=>a.starts_at&&b.starts_at?new Date(a.starts_at).getTime()-new Date(b.starts_at).getTime():a.starts_at?-1:b.starts_at?1:a.sort_order-b.sort_order),[events]);
  function reset(){setEditing(null);setTitle("");setType("custom");setStart("");setEnd("");setAllDay(false);setVenue("");setDescription("");}
  function load(e:EventItem){setEditing(e.id);setTitle(e.title);setType(e.event_type||"custom");setStart(utcToLocalInput(e.starts_at,timezone));setEnd(utcToLocalInput(e.ends_at,timezone));setAllDay(!!e.is_all_day);setVenue(e.venue_name||"");setDescription(e.description||"");}
  async function save(e:FormEvent){e.preventDefault();if(!supabase)return;if(end&&start&&new Date(end)<=new Date(start)){onNotice("End time must be later than the start time.");return;}setBusy(true);const payload={wedding_id:weddingId,title:title.trim(),event_type:type,starts_at:allDay?localInputToUtc(start.slice(0,10)+"T00:00",timezone):localInputToUtc(start,timezone),ends_at:allDay?null:localInputToUtc(end,timezone),is_all_day:allDay,venue_name:venue.trim()||null,description:description.trim()||null,sort_order:events.length};const result=editing?await supabase.from("wedding_events").update(payload).eq("id",editing).select().single():await supabase.from("wedding_events").insert(payload).select().single();if(result.error)onNotice(result.error.message);else{onEventsChange(editing?events.map(v=>v.id===editing?result.data:v):[...events,result.data]);onNotice(editing?"Function updated.":"Function added to the schedule.");reset();}setBusy(false);}
  async function remove(id:string){if(!supabase||!confirm("Delete this wedding function?"))return;const {error}=await supabase.from("wedding_events").delete().eq("id",id);if(error)onNotice(error.message);else{onEventsChange(events.filter(e=>e.id!==id));if(editing===id)reset();onNotice("Function deleted.");}}
  async function duplicate(e:EventItem){if(!supabase)return;const {id,...copy}=e;const {data,error}=await supabase.from("wedding_events").insert({...copy,wedding_id:weddingId,title:e.title+" (copy)",sort_order:events.length}).select().single();if(error)onNotice(error.message);else{onEventsChange([...events,data]);onNotice("Function duplicated. Update its date and details.");}}
  async function updateTimezone(value:string){setTimezone(value);if(!supabase)return;const {error}=await supabase.from("weddings").update({timezone:value}).eq("id",weddingId);if(error)onNotice(error.message);else onNotice("Wedding timezone updated.");}
  return <><div className="page-heading"><div><p className="eyebrow">THE DAY, IN CHAPTERS</p><h2>Wedding functions</h2><p>Plan every ceremony and celebration, from the first gathering to the reception.</p></div></div>
    <div className="event-timezone admin-card"><label>Wedding timezone<select value={timezone} onChange={e=>updateTimezone(e.target.value)}>{TIMEZONES.map(z=><option key={z} value={z}>{z.replace("_"," ")}</option>)}</select></label><small>Dates and times are saved and shown in this timezone, regardless of where a guest opens the invitation.</small></div>
    <div className="guest-layout"><section className="admin-card"><p className="eyebrow">{editing?"EDIT FUNCTION":"BUILD THE CELEBRATION"}</p><h3>{editing?"Update function":"Add a wedding function"}</h3><form className="stack-form" onSubmit={save}>
      <label>Function category<select value={type} onChange={e=>{setType(e.target.value);if(!title.trim())setTitle(TYPES.find(t=>t[0]===e.target.value)?.[1]||"");}}>{TYPES.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label>
      <label>Function title<input required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Family welcome dinner"/></label>
      <label className="event-check"><input type="checkbox" checked={allDay} onChange={e=>setAllDay(e.target.checked)}/> This is an all-day function</label>
      <label>{allDay?"Date":"Start date & time"}<input required type={allDay?"date":"datetime-local"} value={start} onChange={e=>setStart(e.target.value)}/></label>
      {!allDay&&<label>End date & time (optional)<input type="datetime-local" value={end} min={start||undefined} onChange={e=>setEnd(e.target.value)}/></label>}
      <label>Venue (optional)<input value={venue} onChange={e=>setVenue(e.target.value)} placeholder="Garden lawn, hotel ballroom…"/></label>
      <label>Notes for guests (optional)<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} placeholder="Dress code, instructions, or a short note…"/></label>
      <button className="primary-cta" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Add function to schedule"}</button>{editing&&<button type="button" className="plain-action" onClick={reset}>Cancel editing</button>}
    </form></section>
    <section className="admin-card"><div className="card-heading"><div><p className="eyebrow">YOUR CELEBRATION TIMELINE</p><h3>{events.length} functions</h3></div></div>{sorted.length?sorted.map((ev,index)=><article className="function-manage-row" key={ev.id}><div className="function-date">{ev.starts_at?new Date(ev.starts_at).toLocaleDateString("en-IN",{day:"2-digit",month:"short",timeZone:timezone}):"TBA"}</div><div className="function-content"><span className="function-category">{TYPES.find(t=>t[0]===ev.event_type)?.[1]||"Custom"}</span><b>{ev.title}</b><small>{ev.starts_at?(ev.is_all_day?"All day":new Date(ev.starts_at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit",timeZone:timezone})):"Date to be announced"}{ev.ends_at?" – "+new Date(ev.ends_at).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",timeZone:timezone}):""}</small>{ev.venue_name&&<small>{ev.venue_name}</small>}{ev.description&&<small>{ev.description}</small>}<a href={calendarUrl(ev,timezone)} target="_blank" rel="noreferrer">Add to Google Calendar ↗</a></div><div className="function-actions"><button onClick={()=>load(ev)}>Edit</button><button onClick={()=>duplicate(ev)}>Duplicate</button><button className="danger-link" onClick={()=>remove(ev.id)}>Delete</button></div></article>):<p className="empty-state">Your schedule is waiting. Add the first ceremony or celebration.</p>}</section></div>
  </>;
}
