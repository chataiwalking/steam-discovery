import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Camera, Download, Images, Trash2, X } from 'lucide-react';
import { getExperiment } from '../content/experiments';
import { lookCloser } from '../content/lookCloser';
import type { WorldState } from '../types';

type Snapshot = { frame:string; caption:string; option:number; value:number };
type Request = { resolve: (frame:string | null)=>void };
export type CaptureQueue = { current: Request | null };

// The renderer finishes at priority 1. Copy that exact frame before the
// browser swaps the buffer, without keeping a second WebGL context alive.
export function SnapshotReader({queue, requestId}:{queue:CaptureQueue; requestId:number}) {
  const invalidate = useThree(state=>state.invalidate);
  useLayoutEffect(()=>{ if(requestId)invalidate(); },[requestId,invalidate]);
  useFrame(({gl})=>{
    const request=queue.current;
    if(!request) return;
    queue.current=null;
    try {
      const source=gl.domElement;
      if (gl.getContext().isContextLost() || !source.width || !source.height) throw Error('Missing frame');
      const output=document.createElement('canvas');
      output.width=Math.min(1024,source.width);
      output.height=Math.round(source.height*output.width/source.width);
      const ctx=output.getContext('2d');
      if(!ctx)throw Error('2D canvas unavailable');
      ctx.drawImage(source,0,0,output.width,output.height);
      request.resolve(output.toDataURL('image/jpeg',.92));
    } catch {request.resolve(null);}
  },2);
  return null;
}

function condition(id:string, state:WorldState) {
  const exp=getExperiment(id);
  if(exp) return `${exp.options[state.experimentOption]} · ${exp.parameterLabel} ${state.experimentValue}`;
  switch(id) {
    case 'day-night': return '地球转角 '+Math.round((state.rotation*180/Math.PI)%360)+'°';
    case 'water-cycle': return ['湖水','蒸发','凝结','降雨'][state.waterStage];
    case 'gears': return `右轮 ${state.gearTeeth} 齿 · ${state.gearRunning?'转动中':'已停下'}`;
    case 'bridge': return [state.deck?'有桥面':'无桥面',state.pier?'有桥墩':'无桥墩',state.braces?'有斜撑':'无斜撑'].join(' · ');
    case 'light': return state.lights.map((n,i)=>['红','绿','蓝'][i]+' '+Math.round(n*100)+'%').join(' · ');
    case 'shapes': return '托盘里有 '+state.shapes.length+' 个物体';
    default:return '实验画面';
  }
}

export function ObservationCamera({id,state,queue,request,onDialog,inactive}:{
  inactive:boolean;
  id:string; state:WorldState; queue:CaptureQueue; request:()=>void; onDialog:(open:boolean)=>void;
}) {
  const [photos,setPhotos]=useState<Snapshot[]>([]);
  const [notice,setNotice]=useState('');
  const [open,setOpen]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const exporting=useRef<Snapshot[]|null>(null);
  const [printState,setPrintState]=useState<'ready'|'saving'|'failed'>('ready');
  async function save() {
    if(!compared || exporting.current===photos) return;
    exporting.current=photos;
    setPrintState('saving');
    try{
      const {saveObservation}=await import('./observationPrint');
      await saveObservation(id,photos,prompt());
      if(exporting.current===photos)setPrintState('ready');
    } catch {
      if(exporting.current===photos)setPrintState('failed');
    } finally {
      if(exporting.current===photos)exporting.current=null;
    }
  }
  const compared=photos.length===2;
  const timer=useRef<number|undefined>(undefined);
  function show(value:boolean){
    setOpen(value);
    onDialog(value);
  }
  useEffect(()=>{
    return ()=>{
      window.clearTimeout(timer.current);
      queue.current=null;
    };
  },[queue]);
  useEffect(()=>{
    const node=dialog.current;
    if(!node || !open)return;
    node.showModal();
    return ()=>node.close();
  },[open]);

  useLayoutEffect(()=>{
    if(inactive){queue.current=null;setNotice('');}
  },[inactive,queue]);
  function prompt() {
    if(!compared) return '第一张拍好了。你想改变什么，再拍一张？';
    const [a,b]=photos;
    if(a.frame===b.frame) return '这两张看起来一样。试着改变一个条件，再拍一次。';
    const experiment=getExperiment(id);
    if(experiment && a.option!==b.option && a.value!==b.value) {
      return `这次同时改了两个条件。保持“${experiment.options[b.option]}”，只改变${experiment.parameterLabel}，再比一次。`;
    }
    if (id==='moon-phases' && a.option===1 && b.option===1) return '从上方看，月球在地球的哪一侧？它走过了轨道的哪一段？';
    if (id==='moon-phases' && a.option!==b.option) return '一张是在看月球位置，一张是在看月亮的亮面。你能分出来吗？';
    if (id==='catapult' && a.option!==b.option) return '压下相同的格数，哪只球让红指针停得更高？';
    return lookCloser[id];
  }
  function capture() {
    if(queue.current)return;
    const caption=condition(id,state);
    queue.current={resolve:frame=>{
      if(!frame){setNotice('暂时没拍到，请再试一次');return;}
      const next=photos.slice(-1).concat({frame,caption,option:state.experimentOption,value:state.experimentValue});
      exporting.current=null;setPrintState('ready');
      setPhotos(next);
      setNotice(next.length===1?'第一张已拍好，换个条件再拍一张。':'');
      window.clearTimeout(timer.current);
      timer.current=window.setTimeout(()=>setNotice(''),3800);
      if(next.length===2)show(true);
    }};
    request();
  }

  // Visiting the narrated introduction hides the camera, but keeps both
  // photos until the learner leaves the lesson, changes age, or clears them.
  if(inactive)return null;
  return <>
    <div className="snapshot-tools">
      {notice && <p role="status">{notice}</p>}
      {photos.length>0 && <button aria-label="看观察照片" onClick={()=>show(true)}>
        <img src={photos[photos.length-1].frame} alt="" /><span>{photos.length}/2</span>
      </button>}
      <button aria-label="拍下这一刻" onClick={capture} title="拍下当前模型画面">
        <Camera size={19}/><span>拍一下</span>
      </button>
    </div>
    {open && <dialog ref={dialog} className="photo-dialog" aria-labelledby="compare-question"
      onCancel={()=>show(false)} onClick={event=>{if(event.target===dialog.current)show(false);}}>
      <div className="compare-header">
        <span><Images size={20}/> 观察照片</span>
        <button autoFocus aria-label="关闭观察照片" onClick={()=>show(false)}><X size={23}/></button>
      </div>
      <h2 id="compare-question">{prompt()}</h2>
      <div className="photo-pair">
        {photos.map((photo,index)=><figure key={index}>
          <img src={photo.frame} alt={`第${index+1}次观察，${photo.caption}`}/>
          <figcaption>{photo.caption}</figcaption>
        </figure>)}
      </div>
      <div className="photo-actions">
        <button onClick={()=>{exporting.current=null;setPrintState('ready');setPhotos([]);setNotice('');show(false);}}><Trash2 size={16}/>清空照片</button>
        {compared && <button className="photo-save" disabled={printState==='saving'} onClick={save}>
          <Download size={17}/>{printState==='saving'?'正在保存':'保存观察单'}
        </button>}
        <button className="primary" onClick={()=>show(false)}>{compared?'继续实验':'再拍一张'}</button>
      </div>
      {printState==='failed' && <p role="status">观察单暂时没能保存，照片还在，可以再试。</p>}
      <p>这里只保留本课最近两张照片，离开课程后自动清空。</p>
    </dialog>}
  </>;
}
