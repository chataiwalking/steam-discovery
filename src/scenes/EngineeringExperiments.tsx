import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {ExtrudeGeometry,Shape,type Group,type Mesh} from 'three';
import { Trampoline } from './Trampoline';
import { getExperiment } from '../content/experiments';
import { Housing, Inscription, Ring } from './LabDetails';
import {ExperimentFrame,useExperimentMotion} from './ExperimentFrame';
import {Ball,Cube,Rod,SceneLabel,type SceneProps} from './shared';
import {PhysicalMaterial} from './materials';
import {ToyCar} from './toyModels';
import {Beam,MovingBeam,Weights,Frame,PulleyWheel,type Motion,type Point} from './EngineeringExperimentsParts';
import {FlowPath,ForceArrow,InspectPart,StudyMaterial} from './EngineeringArtEffects';
type Props={value:number;option:number;motion:Motion};

function Lever({value,option,motion}:Props) {
 const ref=useRef<Group>(null),pivot=(value-4)*.34,left=2.35+pivot,right=2.35-pivot;
 const moment=left-right*(option+1),angle=Math.max(-.25,Math.min(.25,moment*.065));
 useFrame(()=>{if(ref.current)ref.current.rotation.z=angle*motion.current});
 return <group>
  <InspectPart detail={`左力臂 ${left.toFixed(1)} · 右力臂 ${right.toFixed(1)} · 支点决定力臂`} labelPosition={[pivot,1.7,.7]}>
   <Cube kind="metal" color="#5d727a" position={[pivot,.12,0]} scale={[1,.22,1.25]}/>
   <mesh position={[pivot,.66,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[.65,1.15,4]}/><PhysicalMaterial kind="metal" color="#839296"/></mesh>
  </InspectPart>
  <group ref={ref} position={[pivot,1.23,0]}>
   <Cube color="#2c7089" position={[-left/2,0,.314]} scale={[left,.181,.031]}/>
   <Cube color="#da7726" position={[right/2,0,.314]} scale={[right,.181,.031]}/>
   {Array.from({length:13},(_,i)=>
     <Cube key={i} color="#fff1cc" position={[(i-6)*.34-pivot,0,.336]} scale={[.021,i%2?.083:.161,.01]}/>)}
   <Rod kind="metal" color="#d26924" position={[0,0,.361]} rotation-x={Math.PI/2} scale={[.164,.174,.164]}/>
   <Cube kind="wood" color="#a3865d" position={[-pivot,0,0]} scale={[5.25,.18,.6]}/>
   <FlowPath points={[[-left,.13,.33],[0,.13,.33]]} motion={motion} color="#68a7b6" radius={.013}/>
   <FlowPath points={[[right,.13,.33],[0,.13,.33]]} motion={motion} color="#c79859" radius={.013}/>
   <group position={[-left,.22,0]}><InspectPart detail={`左侧：1 块 × 力臂 ${left.toFixed(1)}`}><Weights/></InspectPart></group>
   <group name="study:path" position={[right,.22,0]}><InspectPart detail={`右侧：${option+1} 块 × 力臂 ${right.toFixed(1)}`}><Weights count={option+1}/></InspectPart></group>
   <ForceArrow from={[-left,1,.15]} to={[-left,.52,.15]} color="#68a7b6"/>
   <ForceArrow from={[right,1.1+option*.15,.15]} to={[right,.52,.15]} color="#c79859"/>
   {[-left,right].map(x=><Cube key={x} kind="metal" color="#758992" position={[x,.11,0]} scale={[.75,.07,.73]}/>)}
  </group>
  <SceneLabel position={[-2.25,2.4,0]}>左边 1 块</SceneLabel><SceneLabel position={[2.25,2.4,0]}>右边 {option+1} 块</SceneLabel>
  <SceneLabel position={[0,.25,1.65]}>支点移动 · 比较两边的力矩</SceneLabel>
 </group>;
}

function Pulley({value,option,motion}:Props) {
 const load=useRef<Group>(null),wheel=useRef<Group>(null),fixed=useRef<Group>(null),handle=useRef<Group>(null);
 const pull=value*.145,lift=pull/(option===1?2:1),height=()=>(option===1?.95:.58)+lift*motion.current;
 useFrame(()=>{
  if(load.current)load.current.position.y=height()-(option===1?.65:.28);
  if(wheel.current){wheel.current.position.y=option===1?height():2.6;wheel.current.rotation.z=-lift*motion.current/.3}
  if(fixed.current)fixed.current.rotation.z=-pull*motion.current/.3;
  if(handle.current)handle.current.position.y=2.16-pull*motion.current;
 });
 return <group><Frame width={3.3}/>
  <Housing at={[0,.047,0]} size={[3.87,.138,1.95]} color="#3b6881" radius={.056}/>
  <Housing at={[-1.331,1.038,-.243]} size={[.38,1.68,.091]} color="#f3dfaf" />
  {Array.from({length:9},(_,i) => <Cube key={i} color="#244962" position={[-1.339,.3+i*.145,-.187]} scale={[i%2?.107:.274,.026,.042]}/>)}
  {[-1,1].map(side => <Beam key={side} from={[side*1.65,.24,.016]} to={[side*1.65,1.275,-.84]} color="#427478" width={.054}/>)}
  <Beam from={[option===1?.02:-.66,3,-.148]} to={[option===1?.02:-.66,2.61,-.148]} color="#5993a4" width={.11}/>
  <group ref={wheel} position={[-.66,option===1?.95:2.6,0]}><InspectPart detail={option===1?'动滑轮：两段绳子一起支承重物':'定滑轮：改变拉力方向'}><PulleyWheel/></InspectPart></group>
  {option===1&&<group ref={fixed} position={[.02,2.6,0]}><PulleyWheel/></group>}
  <group name="study:path" ref={load} position={[-.66,.3,0]}><InspectPart detail={`理想上升路程：${option===1?value/2:value} 格`}><Cube kind="wood" color="#c28849" scale={[.66,.4,.65]}/>
    {[-.218,.218].map(x=><Cube key={x} position={[x,0,0]} color="#224959" scale={[.058,.413,.663]}/>)}
    <Beam from={[0,.2,0]} to={[option===1?0:-.3,option===1?.6:.32,0]} width={.04}/></InspectPart></group>
  {option===0?<><MovingBeam from={()=>[-.96,height()+.04,0]} to={()=>[-.96,2.6,0]}/><MovingBeam from={()=>[-.36,2.6,0]} to={()=>[-.36,2.16-pull*motion.current,0]}/></>:<><MovingBeam from={()=>[-.96,3,0]} to={()=>[-.96,height(),0]}/><MovingBeam from={()=>[-.36,height(),0]} to={()=>[-.28,2.6,0]}/><MovingBeam from={()=>[.32,2.6,0]} to={()=>[.32,2.16-pull*motion.current,0]}/></>}
  <group ref={handle} position={[option===1?.32:-.36,2.16,0]}><InspectPart detail={`拉绳 ${value} 格；${option===1?'路程换省力，忽略摩擦':'理想拉力不减半'}`}><Rod kind="wood" color="#a46d46" rotation={[0,0,Math.PI/2]} scale={[.09,.5,.09]}/><ForceArrow from={[.15,-.1,.2]} to={[.15,-.55,.2]} color="#d7b979"/></InspectPart></group>
  <Inscription text={option===1?'× ½':'× 1'} at={[.987,1.844,.063]} width={.91} height={.479} face="#244761" ink="#ffdd91"/>
  <Beam from={[-1.25,.3,.3]} to={[-1.25,.3+lift,.3]} color="#6ca7b3" width={.018}/>
  {[0,1].map(i=><Beam key={i} from={[-1.4,.3+i*lift,.3]} to={[-1.1,.3+i*lift,.3]} color="#6ca7b3" width={.018}/>)}
  <SceneLabel position={[0,.4,1.4]}>拉绳 {value} 格 · 重物上升 {option===1?value/2:value} 格</SceneLabel>
  <SceneLabel position={[0,3.32,0]}>{option===1?'理想动滑轮 · 拉绳路程加倍':'理想定滑轮 · 改变用力方向'}</SceneLabel>
 </group>;
}

function Ramp({value,option,motion}:Props) {
 const ref=useRef<Group>(null),length=2+value*.34,height=1.45,run=Math.sqrt(length*length-height*height),angle=Math.atan2(height,run),start=-2.45;
 const relativeForce=(option+1)*height/length;
 useFrame(()=>{if(ref.current)ref.current.position.set(start+run*motion.current,.39+height*motion.current,0)});
 return <group>
  <Housing size={[5.84,.142,2.385]} at={[-.1,.018,0]} color="#2d6272"/>
  <Cube kind="paint" color="#e69639" position={[start+run/2,.139,.895]} scale={[run,.071,.067]}/>
  {Array.from({length:value+1},(_,i) => <Cube key={i} color="#f6eabd"
    position={[start+i/value*run,.143,.916]} scale={[.044,.051,.317]}/>)}
  <Cube kind="stone" color="#879493" position={[start+run,.78,0]} scale={[.62,1.55,1.35]}/>
  <group position={[start+run/2,.22+height/2,0]} rotation={[0,0,angle]}>
   <InspectPart detail={`坡长 ${length.toFixed(1)} · 同高度的理想推力与坡长成反比`}><Cube kind="wood" color="#c39b6c" scale={[length,.16,1.28]}/></InspectPart>
   <FlowPath points={[[-length/2,.12,.4],[length/2,.12,.4]]} motion={motion} color="#7fc0c5" reveal/>
   {[-.62,.62].map(z=><Cube key={z} kind="metal" color="#6e848d" position={[0,.05,z]} scale={[length,.11,.045]}/>)}
  </group>
  <group name="study:path" ref={ref} rotation={[0,0,angle]} position={[start,.39,0]}>
   <InspectPart detail={`相对推力 ${relativeForce.toFixed(2)} · 不含摩擦`}><Cube kind="wood" color="#c5884b" position={[0,.21,0]} scale={[.55,.5,.56]}/>
    {[-.146,.146].map(x=><Cube key={x} position={[x,.21,0]} color="#244453" scale={[.053,.514,.578]}/>)}{option===1&&<group position={[0,.57,0]}><Weights/></group>}</InspectPart>
   <ForceArrow from={[-.8,.32,.35]} to={[-.8+relativeForce*.65,.32,.35]} color="#d4ac65"/>
  </group>
  <SceneLabel position={[0,.2,1.6]}>同样的高度 · {option===1?'重箱子':'轻箱子'}</SceneLabel>
  <Beam from={[start+run+.5,.05,0]} to={[start+run+.5,height+.2,0]} color="#b99e6e" width={.025}/>
  <SceneLabel position={[0,2.65,0]}>坡道更长，坡度更缓</SceneLabel>
 </group>;
}

function ArchStone({index,total,missing,motion}:{index:number;total:number;missing:boolean;motion:Motion}) {
 const ref=useRef<Group>(null),middle=Math.floor(total/2),keystoneStart=Math.PI/2-Math.PI/(2*total),keystoneEnd=Math.PI/2+Math.PI/(2*total);
 const start=(index<middle?index*keystoneStart/middle:index===middle?keystoneStart:keystoneEnd+(index-middle-1)*(Math.PI-keystoneEnd)/(total-middle-1))+.013;
 const end=(index<middle?(index+1)*keystoneStart/middle:index===middle?keystoneEnd:keystoneEnd+(index-middle)*(Math.PI-keystoneEnd)/(total-middle-1))-.013,center=(start+end)/2;
 const geometry=useMemo(()=>{const s=new Shape();for(let i=0;i<=6;i++){const a=start+(end-start)*i/6;const x=Math.cos(a)*1.5,y=Math.sin(a)*1.5;if(i===0)s.moveTo(x,y);else s.lineTo(x,y)}for(let i=6;i>=0;i--){const a=start+(end-start)*i/6;s.lineTo(Math.cos(a)*1.12,Math.sin(a)*1.12)}s.closePath();return new ExtrudeGeometry(s,{depth:.65,bevelEnabled:true,bevelSegments:1,bevelSize:.012,bevelThickness:.012,steps:1})},[start,end]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(()=>{if(ref.current){const fall=missing?Math.max(0,motion.current-.25):0;ref.current.position.y=.57-Math.min(.42+Math.sin(center)*1.05,fall*fall*3.1);ref.current.rotation.z=missing?Math.cos(center)*fall*.2:0}});
 return <group name="study:profile" ref={ref} position={[0,.57,-.32]}><InspectPart detail={index===middle?'拱顶石：连接左右两侧的压缩传力路径':'拱石相互挤压，把荷载传向支承'} labelPosition={[Math.cos(center)*1.3,Math.sin(center)*1.3+.4,.8]}><mesh geometry={geometry} castShadow receiveShadow><StudyMaterial motion={motion} color={index===middle?'#e68e35':index%2?'#9fb0b1':'#adbab2'} strength={missing?0:.35}/></mesh></InspectPart></group>;
}
function Arch({value,option,motion}:Props) {
 const support=useRef<Group>(null),forces=useRef<Group>(null);
 const paths=useMemo(()=>[-1,1].map(sign=>Array.from({length:9},(_,i)=>{const a=Math.PI/2+i/8*Math.PI/2*sign;return [Math.cos(a)*1.31,.57+Math.sin(a)*1.31,.38] as Point})),[]);
 useFrame(()=>{if(support.current){support.current.position.z=motion.current*2;support.current.visible=motion.current<.72}if(forces.current)forces.current.visible=option===0&&motion.current>.2});
 return <group>
  <Housing size={[5.127,.169,2.42]} at={[0,.017,0]} color="#547970"/>
  {[-1,1].map(side => <group key={side}>
    {Array.from({length:3},(_,i)=><Housing key={i} size={[.77-i*.1,.195,1.42-i*.166]}
      at={[(1.965-i*.123)*side,.176+i*.201,0]} color={i%2?'#a88654':'#caa676'} kind="stone" radius={.034}/>)}
  </group>)}
  {[-1.37,1.37].map(x=><Cube key={x} kind="stone" color="#8c948e" position={[x,.3,0]} scale={[.75,.6,1.15]}/>)}
  {Array.from({length:value},(_,i)=>option===1&&i===Math.floor(value/2)?null:<ArchStone key={`${value}-${i}`} index={i} total={value} missing={option===1} motion={motion}/>)}
  <group ref={support}><Cube kind="wood" color="#8a6d4c" position={[0,.53,0]} scale={[2.3,.1,.6]}/>{[-.8,.8].map(x=><Cube key={x} kind="wood" color="#8a6d4c" position={[x,.3,0]} scale={[.1,.55,.5]}/>)}</group>
  <group ref={forces}>{paths.map((points,i)=><FlowPath key={i} points={points} motion={motion} color="#d4b273"/>)}{[-1,1].map(sign=><ForceArrow key={sign} from={[sign*1.3,.6,.42]} to={[sign*1.65,.2,.42]}/>)}</group>
  <SceneLabel position={[0,2.75,0]}>{option===0?'完整拱形 · 力传向两边':'缺少拱顶石 · 结构不完整'}</SceneLabel><SceneLabel position={[0,.2,1.45]}>定性结构模型 · 不表示实际承重</SceneLabel>
 </group>;
}

function Tower({value,option,motion}:Props) {
 const ref=useRef<Group>(null),com=useRef<Group>(null),center=useRef<Group>(null),width=option===1?1.9:.82;
 // Equal-density wooden layers: the wider first layer lowers the centre of mass.
 const centerHeight=useMemo(()=>{let moment=0,mass=0;for(let i=0;i<value;i++){const layerMass=i===0?width-.1:.68*.68;moment+=layerMass*(.155+i*.31);mass+=layerMass}return moment/mass},[value,width]);
 const tilt=()=>option===0&&value>=6?.85*motion.current*motion.current:Math.sin(motion.current*Math.PI*6)*(option===0?.022*value:.035)*(1-motion.current);
 const centerPoint=():Point=>{const a=tilt(),pivot=(a>=0?1:-1)*width/2;return [pivot-pivot*Math.cos(a)+centerHeight*Math.sin(a),.19+pivot*Math.sin(a)+centerHeight*Math.cos(a),.78]};
 useFrame(()=>{if(ref.current){const a=tilt(),pivot=(a>=0?1:-1)*width/2;ref.current.rotation.z=-a;ref.current.position.x=pivot;ref.current.children.forEach(child=>{child.position.x=-pivot})}const point=centerPoint();if(com.current)com.current.position.x=point[0];if(center.current)center.current.position.set(...point)});
 return <group>
  <InspectPart detail={`支承宽度 ${width.toFixed(2)} · 重心投影越过边缘时失稳`} labelPosition={[0,.5,1]}><Cube kind="metal" color="#637c87" position={[0,.1,0]} scale={[width,.18,1.2]}/></InspectPart>
  <group ref={ref} position={[width/2,.19,0]}>{Array.from({length:value},(_,i)=><Cube key={i} kind="wood" color={['#1b7c82','#e99c3e','#317a9f'][i%3]} position={[-width/2,.155+i*.31,0]} rotation={[0,(i%2)*Math.PI/2,0]} scale={[i===0?width-.1:.68,.3,i===0?1:.68]}/>)}</group>
  <Housing size={[4.79,.131,2.59]} at={[0,.013,0]} color="#f4dfb3"/>
  <Cube position={[0,.086,.78]} color="#389180" scale={[width,.02,.38]}/>
  {[-1,1].map(sign=><Cube key={sign} color="#d67b44" position={[sign*(width+2.334)/4,.086,.78]} scale={[(2.334-width)/2,.02,.38]}/>)}
  <group name="study:path" ref={center}><Ball color="#ed6e19" scale={.113}/></group>
  <group ref={com} position={[0,.22,.78]}><Ball color="#d93924" scale={.119}/></group>
  <MovingBeam from={centerPoint} to={()=>[centerPoint()[0],.22,.78]} color="#e97c1c" width={.026}/>
  <Beam from={[-width/2,.21,.8]} to={[width/2,.21,.8]} color="#99bba6" width={.02}/>
  {[-width/2,width/2].map(x=><Beam key={x} from={[x,.2,.65]} to={[x,.2,.95]} color="#99bba6" width={.02}/>)}
  <SceneLabel position={[0,2.95,0]}>{value} 层 · {option===1?'宽地基':'窄地基'}</SceneLabel><SceneLabel position={[0,.2,1.6]}>红点：重心在底面的投影</SceneLabel>
 </group>;
}

function Dam({value,option,motion}:Props) {
 const upstream=useRef<Mesh>(null),downstream=useRef<Mesh>(null),flow=useRef<Group>(null),gate=useRef<Mesh>(null),level=.25+value*.2;
 const transfer=()=>option===1?Math.max(0,(motion.current-.18)/.82):0;
 useFrame(()=>{
  const p=transfer(),height=level-p*Math.min(.55,level*.3);
  if(upstream.current){upstream.current.scale.y=height;upstream.current.position.y=height/2+.06}
  if(downstream.current){const h=.18+p*Math.min(.55,level*.3);downstream.current.scale.y=h;downstream.current.position.y=h/2+.06}
  if(gate.current)gate.current.position.y=.85+(option===1?Math.min(1,motion.current/.3)*1.4:0);
  if(flow.current){flow.current.visible=option===1&&p>0&&motion.current<1;flow.current.children.forEach((child,i)=>{child.position.x=.2+((p*4+i*.17)%1)*1.7;child.position.y=.19+Math.sin(i*2)*.035})}
 });
 return <group><Cube kind="stone" color="#7c9398" position={[0,.01,0]} scale={[5.4,.12,2.7]}/>
  <InspectPart detail="水位差推动水流；这里的水位变化是定性演示" labelPosition={[-1.4,level+.4,1.1]}><mesh name="study:level" ref={upstream} position={[-1.36,level/2+.06,0]} scale={[2.42,level,2.52]}><boxGeometry/><StudyMaterial mode="water" color="#3b7986" motion={motion} strength={option===1?1:0}/></mesh></InspectPart>
  <Cube ref={downstream} kind="water" color="#4b8990" position={[1.36,.15,0]} scale={[2.42,.18,2.52]}/>
  {[-1,1].map(side => <group key={side}>
    <Housing at={[0,1.983,side*1.18]} size={[.64,.298,.627]} color="#d97d23"/>
    <Housing at={[-2.52,1,side*1.27]} size={[.22,1.909,.097]} color="#244660"/>
    {Array.from({length:8},(_,i)=><Cube key={i} position={[-2.52,.31+i*.202,1.337*side]} color="#ffe7b5" scale={[i%2?.10:.2,.034,.048]}/>)}
  </group>)}
  {[-1.06,1.06].map(z=><Cube key={z} kind="stone" color="#a7aaa0" position={[0,1.05,z]} scale={[.45,2.1,.55]}/>)}
  <InspectPart detail="闸门先升起，水才通过下方开口" labelPosition={[0,2.9,1]}><Cube ref={gate} kind="metal" color="#657c86" position={[0,.85,0]} scale={[.14,1.5,1.55]}/></InspectPart>
  <Housing at={[0,2.81,0]} size={[.735,.17,2.81]} color="#286881"/>
  {[-1.17,1.17].map(z=><Beam key={z} from={[0,2.031,z]} to={[0,2.87,z]} width={.11}/>)}
  <MovingBeam from={()=>[0,2.816,0]} to={()=>[0,1.597+(option===1?Math.min(1,motion.current/.3)*1.4:0),0]}
    color="#c88838" width={.066} kind="metal"/>
  <group ref={flow}>{Array.from({length:10},(_,i)=><Ball key={i} kind="water" color="#aad4d6" position={[.2,.2,(i%3-1)*.35]} scale={[.1,.055,.055]}/>)}</group>
  {[.24,.52,.8].filter(t=>t*level>.18).map(t=><ForceArrow key={t} from={[-.15-(1-t)*level*.38,.06+t*level,.82]} to={[-.13,.06+t*level,.82]} color="#7cb1be" width={.015}/>)}
  <SceneLabel position={[-1.4,2.8,0]}>上游水位 {value}</SceneLabel><SceneLabel position={[1.4,2.8,0]}>{option===1?'闸门打开':'闸门关闭'}</SceneLabel>
 </group>;
}

function Crane({value,option,motion}:Props) {
 const arm=useRef<Group>(null),cargo=useRef<Group>(null),reach=.8+value*.29,tilt=()=>option===1?-value*.03*motion.current:0;
 const anchor=():Point=>[-.6+reach*Math.cos(tilt()),2.65+reach*Math.sin(tilt()),0];
 const load=():Point=>{const a=anchor();return [a[0],a[1]-1.84+.85*motion.current,0]};
 useFrame(()=>{if(arm.current)arm.current.rotation.z=tilt();if(cargo.current)cargo.current.position.set(...load())});
 return <group>
  <Cube kind="metal" color="#526a73" position={[-.6,.12,0]} scale={[1.7,.23,1.6]}/>
  {[-.86,-.34].map(x=><Cube key={x} kind="metal" color="#bea05e" position={[x,1.35,0]} scale={[.08,2.45,.14]}/>)}
  {Array.from({length:4},(_,i)=><Beam key={i} from={[-.86,.25+i*.56,0]} to={[-.34,.81+i*.56,0]} color="#b59659" width={.035}/>)}
  <Housing at={[-.6,.08,0]} size={[2.672,.22,1.928]} color="#254863"/>
  <Housing at={[1.343,.088,0]} size={[1.14,.19,1.268]} color="#82a08c"/>
  {[-1,1].map(side=><Beam key={side} from={[-.63,.32,side*.822]} to={[-.63,1.479,0]}
    width={.059} color="#e7a042" kind="paint"/>)}
  <group ref={arm} position={[-.6,2.65,0]}>
   <Housing size={[.515,.518,.467]} at={[.022,-.189,.255]} color="#e4a442"/>
   <Housing size={[.382,.262,.041]} at={[.022,-.142,.494]} color="#214c68"/>
   <Ring at={[0,0,.528]} radius={.146} thickness={.039} upright color="#ffe277"/>
   {Array.from({length:5},(_,i)=><Beam key={i} from={[reach*i/5,.083,0]} to={[reach*(i+1)/5,.207,0]}
     width={.026} color="#e1931b" kind="paint"/>)}
   <Beam from={[0,.2,0]} to={[reach,.2,0]} color="#e1931b" kind="paint" width={.037}/>
   <InspectPart detail={`吊臂伸出 ${reach.toFixed(1)} · 同一重物，距离越远力矩越大`} labelPosition={[reach/2,.55,.6]}><Cube kind="metal" color="#c5a564" position={[(reach-1.25)/2,0,0]} scale={[reach+1.25,.13,.28]}/></InspectPart>
   <Beam from={[-1.2,0,0]} to={[0,.45,0]} color="#7c8b8f" width={.023}/><Beam from={[0,.45,0]} to={[reach,0,0]} color="#7c8b8f" width={.023}/>
   <FlowPath points={[[0,.12,.18],[reach,.12,.18]]} motion={motion} color="#d9be84"/>
   {option===0&&<InspectPart detail="配重在支点另一侧产生反向力矩" labelPosition={[-1.1,.65,.55]}><Cube kind="stone" color="#697d83" position={[-1.07,-.18,0]} scale={[.55,.48,.63]}/><ForceArrow from={[-1.07,.58,.22]} to={[-1.07,.2,.22]} color="#78adbd"/></InspectPart>}
  </group>
  <MovingBeam from={anchor} to={()=>{const a=load();return [a[0],a[1]+.3,0]}} kind="metal" color="#73868c" width={.022}/>
  <group name="study:path" ref={cargo} position={load()}><InspectPart detail="悬绳保持竖直；吊臂倾斜时吊点位置改变"><Cube kind="wood" color="#be8652" scale={[.6,.52,.6]}/>
    {[-.2,.2].map(x=><Cube key={x} position={[x,0,0]} color="#1b4054" scale={[.05,.547,.627]}/>)}<Beam from={[-.22,.26,0]} to={[0,.4,0]} width={.016}/><Beam from={[.22,.26,0]} to={[0,.4,0]} width={.016}/></InspectPart><ForceArrow from={[.44,.2,.1]} to={[.44,-.25,.1]} color="#d4aa66"/></group>
  <SceneLabel position={[0,.3,1.7]}>吊臂伸长 · {option===0?'配重帮助平衡':'缺少配重，容易倾斜'}</SceneLabel>
 </group>;
}

function Suspension({value,option,motion}:Props) {
 const span=2+value*.37,tower=span*.32,deck=useRef<Group>(null),car=useRef<Group>(null);
 // Qualitative load study: the deck is fixed at its towers. Its maximum
 // deflection grows with span, and a missing hanger amplifies it.
 const lowest = useRef<Group>(null);
 const amplitude = (option === 1 ? .326 : .181) * (span / 4.96) ** 2;
 const loadX = () => span * (motion.current - .5);
 const profile = (x: number) => Math.max(0, 1 - (x / tower) ** 2);
 const y = (x: number) => .59 - amplitude * profile(loadX()) * profile(x);
 const slope = (x: number) => Math.atan2(y(x + .012) - y(x - .012), .024);
 const cable=(x:number)=>Math.abs(x)<=tower?1.15+1.08*(x/tower)**2:2.23-(Math.abs(x)-tower)/(span/2-tower)*1.95;
 const paths=useMemo(()=>[-1,1].map(sign=>Array.from({length:10},(_,i)=>{const x=sign*i/9*span/2;return [x,cable(x),.62] as Point})),[span]);
 useFrame(() => {
   deck.current?.children.forEach(item => {
     const x = item.position.x;
     item.position.y = y(x);
     item.rotation.z = slope(x);
   });
   if (car.current) {
     const x = loadX();
     car.current.position.set(x, y(x) + .047, 0);
     car.current.rotation.z = slope(x);
   }
   if (lowest.current) {
     lowest.current.position.y = .59 - amplitude * profile(Math.min(0,loadX()));
   }
 });
 return <group>
  <Cube kind="water" color="#278a9c" position={[0,.03,0]} scale={[5.8,.08,2.72]}/>
  <Housing at={[0,.415,.876]} size={[.174,.659,.105]} color="#18465b" radius={.012}/>
  <Cube position={[0,.59,.951]} scale={[.321,.021,.039]} color="#fff6df"/>
  <group ref={lowest} position={[0,.59,.991]}>
    <Cube scale={[.325,.044,.053]} color="#f79d25"/>
    <Ball position={[.176,0,0]} scale={.055} color="#f06d21"/>
  </group>
  <SceneLabel position={[0,.19,1.842]}>橙色标记记录桥面中间压到的最低处 · 变形放大示意</SceneLabel>
  {[-tower,tower].map(x=><group key={x} position={[x,0,0]}>
    <Housing size={[.461,.288,1.724]} at={[0,.18,0]} color="#7a9299"/>
    <Housing size={[.201,.117,1.418]} at={[0,2.232,0]} color="#c05933"/>
    <Beam from={[0,1.613,-.567]} to={[0,2.181,.567]} color="#c05933" kind="paint" width={.063}/>
    <Beam from={[0,1.613,.567]} to={[0,2.181,-.567]} color="#c05933" kind="paint" width={.063}/>
  </group>)}
  {[-1,1].map(side=><Housing key={side} size={[.529,.577,1.683]} at={[side*(span/2+.21),.291,0]} color="#d7c797" kind="stone"/>)}
  {[-tower,tower].flatMap(x=>[-.58,.58].map(z=><Cube key={`${x}-${z}`} kind="paint" color="#b64e2d" position={[x,1.14,z]} scale={[.17,2.28,.18]}/>))}
  <group ref={deck}>{Array.from({length:14},(_,i)=><group name={i===6?"study:profile":undefined} key={i} position={[-span/2+(i+.5)*span/14,.59,0]}><InspectPart detail={option===1?'部分吊索缺失，桥面挠曲仅为定性示意':'桥面荷载经吊索、主缆传给桥塔与锚碇'}><Cube kind="wood" color="#a58a62" scale={[span/14-.015,.12,1.1]}/></InspectPart></group>)}</group>
  {[-.6,.6].map(z=><group key={z}>{Array.from({length:20},(_,i)=>{const x=-span/2+i*span/20,n=x+span/20;return <Beam key={i} from={[x,cable(x),z]} to={[n,cable(n),z]} width={.042} color="#42556d"/>})}{Array.from({length:9},(_,i)=>{const x=-tower+i*tower/4;return option===1&&i%2===1?null:<MovingBeam key={i} from={()=>[x,cable(x),z]} to={()=>[x,y(x),z]} width={.022} kind="metal" color="#6d8794"/>})}</group>)}
  {paths.map((points,i)=><FlowPath key={i} points={points} motion={motion} color={option===1?'#c99266':'#d1b371'} radius={.017}/>)}
  {[-tower,tower].map(x=><ForceArrow key={x} from={[x,1.7,.73]} to={[x,.95,.73]} width={.018} color="#d1b371"/>)}
  <group ref={car} position={[-span/2,.66,0]} scale={.7}><ToyCar color="#a03e30"/></group>
  <SceneLabel position={[0,2.75,0]}>{option===0?'桥面 → 吊索 → 主缆 → 桥塔':'部分吊索缺失 · 桥面变形示意'}</SceneLabel>
 </group>;
}

const scenes={lever:Lever,pulley:Pulley,ramp:Ramp,arch:Arch,'tower-balance':Tower,dam:Dam,crane:Crane,'suspension-bridge':Suspension,catapult:Trampoline};
export default function EngineeringExperiments(props:SceneProps) {
 const motion=useExperimentMotion(props),Scene=scenes[props.lesson as keyof typeof scenes];
 const experiment = getExperiment(props.lesson)!;
 return <ExperimentFrame props={props}>
   <Scene value={props.demo ? experiment.targetValue : props.state.experimentValue}
     option={props.demo ? experiment.targetOption : props.state.experimentOption} motion={motion}/>
 </ExperimentFrame>;
}
