import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, RotateCcw, Star } from 'lucide-react';
import { previewURL } from '../content/preview';
import type { AgeBand, LessonDefinition, LessonId } from '../types';

export function LabDialog({children,label,onClose,className=''}:{
  children:ReactNode; label:string; onClose:()=>void; className?:string;
}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog className={'lab-dialog '+className} aria-label={label} ref={ref}
    onCancel={onClose} onClick={event=>{if(event.target===ref.current)onClose();}}>
    {children}
  </dialog>;
}

export function DiscoveryBook({lessons,age,bands,completed,onOpen}:{
  lessons:LessonDefinition[];
  age:AgeBand;
  bands:readonly AgeBand[];
  completed:Record<string,boolean>;
  onOpen:(id:LessonId,age:AgeBand)=>void;
}) {
  const restored=location.hash==="#/discoveries" ? history.state?.book : undefined;
  const [band,setBand]=useState<AgeBand>(()=>bands.includes(restored?.band) ? restored.band : age);
  const [filter,setFilter]=useState<'all'|'earned'>(()=>restored?.filter==='earned'?'earned':'all');
  useEffect(()=>{
    if(location.hash==="#/discoveries")history.replaceState({...history.state,book:{band,filter}},"");
  },[band,filter]);
  const earned=(id:string,a:AgeBand)=>completed[id+':'+a]===true;
  const count=(a:AgeBand)=>lessons.filter(item=>earned(item.id,a)).length;
  const stars=count(band);
  const ordered=lessons.filter(item=>filter==='all'||earned(item.id,band))
    .sort((a,b)=>Number(earned(b.id,band))-Number(earned(a.id,band)));
  return <div className="discovery-book">
    <span className="small-label">好奇心的足迹</span>
    <h2 id="modal-title">我的发现收藏</h2>
    <div className="book-age" role="group" aria-label="按年龄查看发现星">
      {bands.map(a=><button key={a} aria-pressed={a===band} onClick={()=>setBand(a)}>
        <b>{a.replace('-','–')} 岁</b><span><Star size={15} fill="currentColor"/>{count(a)} 颗</span>
      </button>)}
    </div>
    <div className="book-selector">
      <p role="status">已发现 <b>{stars}</b> / {lessons.length} 课</p>
      <button aria-pressed={filter==='earned'} onClick={()=>setFilter(filter==='all'?'earned':'all')}>
        {filter==='earned'?'看全部课程':'只看点亮的'}
      </button>
    </div>
    <progress value={stars} max={lessons.length} aria-label="本年龄段获得的发现星"/>
    <div className="book-list" key={band+filter}>
      {ordered.map(lesson=>{
        const lit=earned(lesson.id,band);
        return <button key={lesson.id} onClick={()=>onOpen(lesson.id,band)}
          aria-label={(lit?'再试一次':'去探索')+'，'+lesson.title+'，'+band+'岁'}>
          <img src={previewURL(lesson.id)} loading="lazy" alt=""/>
          <span><b>{lesson.title}</b>
            <small>{lit?<><Star size={14} fill="currentColor"/> 已点亮</>:lesson.subtitle}</small>
          </span>
          {lit?<RotateCcw size={18}/>:<ArrowRight size={19}/>}
        </button>;
      })}
      {!ordered.length && <div className="book-empty">
        <Star size={32} strokeWidth={1.5}/>
        <h3>第一颗发现星在等你</h3>
        <button onClick={()=>setFilter('all')}>挑一个好奇的问题 →</button>
      </div>}
    </div>
    <p className="fine-print">进度按年龄分开，保存在这台设备的浏览器里。</p>
  </div>;
}
