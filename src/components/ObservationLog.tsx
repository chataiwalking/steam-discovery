import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { ExperimentDefinition } from '../content/experiments';
import type { AgeBand } from '../types';
import type { Evidence } from '../learning';

interface RecordProps {
  experiment: ExperimentDefinition;
  age: AgeBand;
  completed: Evidence['experimentResults'];
  challenge: boolean;
  ready: boolean;
  paused: boolean;
  running: boolean;
  onRepeat: (value:number, option:number) => void;
  onResume: () => void;
}

/** Only finished trials appear here. Selecting an earlier setup restores its
 * inputs; credit is still granted exclusively by the scene's completion event. */
export function ObservationLog({experiment, age, completed, challenge, ready, paused, running, onRepeat, onResume}:RecordProps) {
  const last = completed.at(-1);
  const match = last && completed.find(r=>r.value!==last.value && r.option===last.option);
  const previous = match || completed.at(-2);
  const observations = [previous,last].filter((r): r is NonNullable<typeof r> => Boolean(r));
  let question = '';
  if(challenge && !ready && last && !running) {
    if(age === '4-5') {
      const next = last.value === experiment.targetValue ? experiment.initial : experiment.targetValue;
      question = `保持“${experiment.options[last.option]}”，把${experiment.parameterLabel}从 ${last.value} 调到 ${next}，再试一次。`;
    }
    if(age === '6-8') {
      const instruction = last.option !== experiment.targetOption
        ? `选“${experiment.options[experiment.targetOption]}”`
        : `把${experiment.parameterLabel}调到 ${experiment.targetValue}`;
      question = `再试一下，${instruction}，然后点“${experiment.actionLabel}”。`;
    }
  }
  return <div className="trial-log">
    {running && paused && <button type="button" className="resume-run" onClick={onResume}>继续这次观察 <ArrowRight size={16}/></button>}
    {last && <div className="trial-log-top">
      <small className="control-note">已完成 {completed.length} 次观察</small>
      {match && <small><CheckCircle2 size={14}/> 可以比较了</small>}
    </div>}
    {observations.length>0 && <div className="trials" aria-label="最近的实验条件">
      {observations.map((row,i)=>
        <button type="button" key={i} disabled={running}
          aria-label={`重用条件，${experiment.options[row.option]}，${experiment.parameterLabel} ${row.value}`}
          onClick={()=>onRepeat(row.value,row.option)}>
          <span>{experiment.options[row.option]}</span>
          <strong>{row.value}</strong><RotateCcw size={14} />
        </button>)}
    </div>}
    {question && <p className="next-observation" role="status">{question}</p>}
  </div>;
}

type Trip = { id:string; place:string; destination:string; title:string; hint:string };

export function useFieldTrip(id:string) {
  const [trip,setTrip] = useState<Trip>();
  useEffect(()=>{
    // Independent classroom builds do not require the host site.
    if (import.meta.env.BASE_URL !== "/steam/") return;
    const controller = new AbortController();
    fetch("/assets/portal/field-trips.json", { signal:controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then((records:Trip[])=>{
        if (controller.signal.aborted || !Array.isArray(records)) return;
        setTrip(records.find(item=>item.id===id && /^\d{6}-(city|a|b)$/.test(item.place)));
      }).catch(()=>{ /* The local discovery still counts when a trip is offline. */ });
    return ()=>controller.abort();
  },[id]);
  return trip?.id === id ? trip : undefined;
}

export function FieldTrip({trip}:{trip:Trip | undefined}) {
  if(!trip) return null;
  const {id}=trip;
  return <a className="field-trip" href={`/china/?trail=${id}#/place/${trip.place}`}>
    <img src={`/china/previews/${trip.place}.jpg`} alt=""/>
    <span><b>下一站 · {trip.destination}</b>{trip.hint}</span><ArrowRight size={19} />
  </a>;
}
