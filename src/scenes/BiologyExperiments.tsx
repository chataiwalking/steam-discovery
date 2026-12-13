import { useMemo, useRef, useState, type ComponentType } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Group, Mesh, ShaderMaterial } from 'three';
import { getExperiment } from '../content/experiments';
import { ExperimentFrame, useExperimentMotion } from './ExperimentFrame';
import { Ball, Cube, Rod, Tree, type SceneProps } from './shared';
import { Board, Readout, Wire, smooth, type ExperimentSceneProps } from './ScienceExperimentsParts';
import { EffectPath, InspectObject } from './ScienceTechnologyEffects';
import { HabitatBed, LilyPad, LungLobe, Perch } from './Habitats';
import { Housing, Inscription, Ring } from './LabDetails';
import { FocusTarget } from './MathCoreEffects';
import { AirCycleParticles, AnimalCellCutaway, BioFlower, ButterflyStage, FishModel, FrogModel, Leaf, OwlModel, PollenParticles, RabbitModel, WingedVisitor, cellPartNames, type CellPartId } from './BiologyParts';

function CellWorld({ value, option, progress }: ExperimentSceneProps) {
  const cell=useRef<Group>(null);
  const [selection,setSelection]=useState<CellPartId>('nucleus');
  const selected=option===0?'membrane':selection;
  useFrame(()=>{if(cell.current)cell.current.scale.setScalar((.65+value*.088)*(.934+.066*smooth(progress.current)));});
  return <group>
    <group name="study:profile" ref={cell} position={[0,1.8,0]} rotation={[-.42,.43,0]}>
      <AnimalCellCutaway inside={option===1} selected={selected} onSelect={setSelection} progress={progress}/>
    </group>
    <Readout text={cellPartNames[selected]} position={[0,.32,2.02]}/>
  </group>;
}
function FlowerPollination({ value, option, progress }: ExperimentSceneProps) {
  const visitor=useRef<Group>(null),receiver=useRef<Mesh>(null);
  useFrame(()=>{const p=progress.current,t=p*value%1,q=.5-.5*Math.cos(t*Math.PI*2);if(visitor.current){visitor.current.position.set(-1.52+3.04*q,1.86+Math.sin(q*Math.PI)*.52,.02);visitor.current.rotation.y=t<.5?0:Math.PI;}if(receiver.current){receiver.current.visible=p*value>=.5;receiver.current.scale.setScalar(.95+Math.max(0,Math.sin(q*Math.PI))*.12);}});
  return <group><HabitatBed width={5.92} depth={2.79}/>{[-1,1].map(side=><group key={side} position={[side*1.52,.24,0]}><BioFlower color={side<0?'#e66186':'#de586d'}/></group>)}
    <group name="study:path" ref={visitor} position={[-1.52,1.86,0]} scale={option===0?1.38:1.136}><WingedVisitor butterfly={option===1} progress={progress} beats={value}/></group>
    {[-1,1].map(side=><group key={side}>
      <Inscription text={side<0?'花药':'柱头'} at={[side*1.52,.336,.951]}
        width={1.176} height={.418} face="#154836" ink="#fff" floor/>
      <Ring at={[side*1.52,.27,0]} radius={.631} color="#c7d58a" />
    </group>)}
    <mesh ref={receiver} position={[1.52,1.87,0]} rotation={[-Math.PI/2,0,0]} visible={false}><ringGeometry args={[.09,.115,32]}/><meshBasicMaterial color="#e4ce82" toneMapped={false}/></mesh>
    <PollenParticles progress={progress} visits={value}/>
    <EffectPath progress={progress} points={[[-1.52,1.71,.14],[0,2.25,.14],[1.52,1.71,.14]]} color="#e1c473" speed={value} strength={.25}/>
    <Readout text="花药：产生花粉" position={[-1.8,.32,1.4]}/><Readout text="柱头：接到花粉" position={[1.8,.32,1.4]}/>
    <Readout text="同种花之间的转运示意 · 访花次数不等于种子数量" position={[0,3,0]}/>
  </group>;
}
function ButterflyLife({ props, value, option, progress }: ExperimentSceneProps) {
  const marker=useRef<Group>(null),models=useRef<Group>(null);
  useFrame(()=>{const stage=props.state.experimentRun>0||props.demo?1+(value-1)*progress.current:value;if(marker.current){marker.current.position.x=(stage-2.5)*(option===0?1.45:1.15);marker.current.position.z=option===0?0:1.09;marker.current.position.y=option===0?.72:.27;}if(models.current)models.current.scale.setScalar(option===0?1:2.584);});
  return <group><HabitatBed width={6.246} depth={3.397}/>
    {[1,2,3,4].map((phase,i)=><group key={phase} position={[(phase-2.5)*(option===0?1.45:1.15),0,0]}>
      {option===0 && <Rod color="#d3ba78" kind="wood" position-y={.486} scale={[.666,.459,.666]}/>}
      <Inscription text={['卵','幼虫','蛹','成虫'][i]} at={[0,.265,option===0?.972:1.572]} width={.941} height={.418}
        face={phase===value?'#9d4c25':'#1b5546'} ink="#fff" floor/>
    </group>)}
    {option===1 && <Rod kind="wood" color="#db9958" position-y={.459} scale={[1.762,.418,1.107]}/>}
    {option===0?<group name="study:units" ref={models}>{[1,2,3,4].map(stage=><group key={stage} position={[(stage-2.5)*1.45,stage===4?1.25:stage===3?1.05:.766,0]}><ButterflyStage stage={stage} progress={progress}/><Readout text={['卵','幼虫','蛹','成虫'][stage-1]} position={[0,1.08,0]}/></group>)}</group>:<>
      <group name="study:profile" position={[0,value===4?1.749:value===3?1.249:.829,0]} scale={2} ref={models}><ButterflyStage stage={value} progress={progress}/></group>
      {[1,2,3,4].map(stage=><group key={stage} position={[(stage-2.5)*1.15,.56,1.001]} scale={.713}><ButterflyStage stage={stage}/><Readout text={['卵','幼虫','蛹','成虫'][stage-1]} position={[0,.84,0]}/></group>)}
    </>}
    <group ref={marker} position={[(value-2.5)*(option===0?1.45:1.15),.265,option===0?.42:1.35]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={option===0?[.566,.647,48]:[.405,.452,44]}/><meshBasicMaterial color="#dfc486" toneMapped={false}/></mesh></group>
    <Readout text={`第 ${value} 阶段：${['卵','幼虫','蛹','成虫'][value-1]} · 时间和大小均已压缩`} position={[0,.35,2.28]}/>
  </group>;
}
function FrogLife({ props, value, option, progress }: ExperimentSceneProps) {
  const frog=useRef<Group>(null),marker=useRef<Group>(null);
  useFrame(()=>{const p=progress.current;if(frog.current){frog.current.position.y=.56+(value>=3?Math.abs(Math.sin(p*Math.PI*2))*.16:0);frog.current.position.z=value===2?Math.sin(p*Math.PI*3)*.23:0;}if(marker.current){const stage=props.state.experimentRun>0||props.demo?1+(value-1)*p:value;marker.current.position.x=option===1?(stage-2.5)*1.4:0;marker.current.scale.setScalar(option===1?1:1.6);}});
  return <group><HabitatBed width={6.226} depth={3.956} pond/>
    <Housing at={[0,.331,0]} size={[5.969,.192,3.294]} color="#17697a" radius={.083}/>
    {[-1,1].map(side=><group key={side}>
      <LilyPad at={[side*1.805,.549,-.982]} size={.425} angle={side}/>
      <LilyPad at={[side*2.513,.55,-.78]} size={.287} angle={side*.43}/>
    </group>)}
    {option===1 && ['蛙卵','蝌蚪','幼蛙','成蛙'].map((name,i)=><Inscription key={name}
      at={[(i-1.5)*1.4,.557,1.067]} width={1.12} height={.425} face="#164458" ink="#fff" floor text={name}/>)}
    <mesh position={[0,.39,0]}><boxGeometry args={[5.888,.27,3.209]}/><meshPhysicalMaterial color="#649ca4" transparent opacity={.28} depthWrite={false} roughness={.15}/></mesh>
    {option===0?<group name="study:profile" ref={frog} position={[0,.56,0]} rotation-y={value===2||value===3?1.24:.047} scale={3.302}><FrogModel stage={value}/></group>:<group>{[1,2,3,4].map(stage=><group name="study:profile" key={stage} position={[(stage-2.5)*1.4,.56,0]} rotation-y={stage===2||stage===3?1.286:.046} scale={1.372}><FrogModel stage={stage}/><Readout text={['蛙卵','蝌蚪','幼蛙','成蛙'][stage-1]} position={[0,.85,0]}/></group>)}</group>}
    <group ref={marker} position={[option===1?(value-2.5)*1.4:0,.56,.46]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.43,.49,40]}/><meshBasicMaterial color="#ffe788" toneMapped={false}/></mesh></group>
    <Readout text={`第 ${value} 阶段 · 幼蛙还带尾巴，成蛙不再有尾巴`} position={[0,.35,2.05]}/>
  </group>;
}
function Grasshopper() {
  return <group><Ball color="#92aa63" scale={[.3,.12,.12]}/><Ball color="#6e914f" position={[.3,.02,0]} scale={.13}/>{[-1,1].flatMap(side=>[-.16,.03,.2].map((x,i)=><group key={`${side}-${x}`} position={[x,-.03,side*.14]}><Rod color="#718c50" rotation={[side*.4,0,i===0?.7:-.2]} scale={[i===0?.025:.014,i===0?.5:.23,i===0?.025:.014]}/></group>))}</group>;
}
function FoodChain({ value, option, progress }: ExperimentSceneProps) {
  const light=useRef<Group>(null),stations=useRef<Group>(null);
  useFrame(()=>{const p=smooth(progress.current);if(light.current)light.current.position.x=-1.85+Math.max(0,value-1)*1.85*p;stations.current?.children.forEach((station,i)=>{station.visible=i<value;station.scale.setScalar(i<=p*(value-1)?1:.7);});});
  const names=option===0?['小草','草食性小虫','青蛙']:['藻类','水蚤','小鱼'];
  return <group><HabitatBed width={6.154} depth={3.175} pond={option===1}/>
    {[0,1,2].slice(0,value).map(i=><group key={i} position={[(i-1)*1.85,0,0]}>
      <Rod position={[0,.383,0]} color={option===1?'#317e8c':'#447e43'} scale={[.801,.233,.801]}/>
      <Inscription text={names[i]} at={[0,.276,1.121]} width={1.424} height={.508} face="#244554" ink="#fff" floor/>
    </group>)}
    {[0,1,2].map(i=><group key={i} position={[-1.85+i*1.85,i===2&&option===0?.505:.957,0]} visible={i<value} scale={1.547}>
      {i===0?<group>{[-.2,0,.2].map(x=><group key={x} position={[x,.1,0]} rotation={[0,0,x]}><Rod color={option===0?'#7fa15c':'#65a08c'} scale={[.035,.6,.035]}/><group position={[.14,.21,0]} scale={.45}><Leaf color={option===0?'#84a464':'#63a794'}/></group></group>)}</group>:i===1?option===0?<Grasshopper/>:<group scale={.7}><Ball color="#c0be8e" scale={[.26,.38,.2]}/>{[-1,1].map(s=><Rod key={s} color="#a6b688" position={[s*.23,.22,0]} rotation={[0,0,s*-.5]} scale={[.018,.4,.018]}/>)}</group>:option===0?<FrogModel/>:<FishModel/>}
      <Readout text={names[i]} position={[0,.85,0]}/></group>)}
    <group ref={stations}>{[0,1,2].map(i=><mesh key={i} position={[-1.85+i*1.85,.507,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.687,.727,40]}/><meshBasicMaterial color="#8fbd98" toneMapped={false}/></mesh>)}</group>
    {[0,1].map(i=><group key={i} visible={i+1<value}><EffectPath progress={progress} points={[[-1.45+i*1.85,.62,.7],[-.5+i*1.85,.62,.7]]} speed={2} radius={.023-i*.006} color="#d0c17d" strength={.6} enabled={p=>p*(value-1)>i}/><mesh position={[-.55+i*1.85,.62,.7]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.1,.22,12]}/><meshBasicMaterial color="#d8c582" toneMapped={false}/></mesh></group>)}
    <group name="study:path" ref={light} position={[-1.85,.784,.785]}><Ball color="#ffb540" scale={.133}/></group>
    <Readout text="箭头：食物 → 取食者 · 能量不是全部传给下一环节" position={[0,.35,2.18]}/>
  </group>;
}
function HabitatToken({kind,animal}:{kind:number;animal:number}) {
  if(kind===0)return <group scale={.694} position={[0,.13,0]}>{animal===2?<Leaf/>:<Grasshopper/>}</group>;
  if(kind===1)return <group>
    <Rod color="#138fc3" scale={[.375,.037,.261]} position-y={.021}/>
    <group scale={[1,.9,.706]}>
      <Ring at={[0,.052,0]} radius={.188} thickness={.014} color="#b0e8f7"/>
      <Ring at={[0,.052,0]} radius={.095} thickness={.012} color="#e0f5fb"/>
    </group>
    <Ball color="#46c9f5" scale={[.074,.104,.074]} position={[0,.184,0]}/>
  </group>;
  if(kind===2)return <group>
    <Ball kind="ground" color="#875c37" scale={[.32,.246,.205]} position={[0,.071,0]}/>
    <Ball kind="ground" color="#322922" scale={[.166,.164,.065]} position={[0,.076,.159]}/>
    <Rod color="#bd8950" scale={[.342,.058,.23]} position-y={.026}/>
  </group>;
  return <group>
    {[-1,1].map(side=><group key={side}>
      <Cube color="#276342" position={[side*.332,.027,0]} scale={[.031,.039,.402]}/>
      <Cube color="#276342" position={[0,.027,side*.193]} scale={[.691,.039,.03]}/>
      <Ball color="#297948" position={[side*.328,.061,.191]} scale={.039}/>
      <Ball color="#297948" position={[side*.328,.061,-.191]} scale={.039}/>
    </group>)}
    <Inscription text="↔" at={[0,.039,0]} floor width={.53} height={.343} ink="#225d38"/>
  </group>;
}
function AnimalHabitats({ props, value, option, progress }: ExperimentSceneProps) {
  const resources=useRef<Group>(null);
  useFrame(()=>{resources.current?.children.forEach((card,i)=>{const reveal=props.state.experimentRun>0||props.demo?Math.min(1,Math.max(0,progress.current*value-i)):1;card.visible=i<value&&(reveal>0||progress.current===0);card.scale.setScalar(progress.current===0?1:.65+.35*smooth(reveal));});});
  return <group><HabitatBed width={6.21} depth={3.891} pond={option===0}/>
    {option===0 && <><LilyPad at={[-1.091,.319,.607]}/><LilyPad at={[1.29,.322,-.43]}/></>}
    {option===1 && <><Tree position={[1.745,.195,-.878]} scale={1.375}/><Tree position={[2.356,.19,-.423]} scale={.776}/></>}
    {option===0?<><mesh position={[0,.3,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.704,48]}/><meshPhysicalMaterial color="#108396" roughness={.334}/></mesh><group position={[0,.323,0]} scale={2.65}><FrogModel/></group></>:option===1?<><Tree position={[-1.35,.24,-.5]} scale={1.2}/><Perch at={[0,.809,0]}/><group position={[0,.956,0]} scale={2.028}><OwlModel/></group></>:<><group position={[0,.319,0]} scale={2.179}><RabbitModel/></group><group position={[-1.3,.3,-.4]}><Leaf/></group></>}
    <group name="study:units" ref={resources}>{['食物','水','庇护','空间'].map((name,i)=>
      <group key={name} position={[(i-1.5)*1.29,.251,1.56]}>
        <Housing size={[1.15,.355,.812]} at={[0,.176,0]} color="#244957"/>
        <Housing size={[1.143,.075,.814]} at={[0,.355,0]} color={['#bfda8f','#8ad5e5','#d4ba87','#b1d8b4'][i]}/>
        <group position={[0,.396,0]}><HabitatToken kind={i} animal={option}/></group>
        <Inscription at={[0,.171,.418]} ink="#fff" face="#18455c" text={name} width={.945} height={.324}/>
        <Readout text={name} position={[0,.856,0]}/>
      </group>)}</group>
    <Readout text="显示的是观察要素，不是存活评分" position={[0,2.75,0]}/>
  </group>;
}
function BreathingLungs({ value, option, progress }: ExperimentSceneProps) {
  const lungs=useRef<Group>(null),diaphragm=useRef<Group>(null);
  useFrame(()=>{const inhale=.5-.5*Math.cos(progress.current*value*Math.PI*2);if(lungs.current)lungs.current.scale.set(1+inhale*.08,1+inhale*.12,1+inhale*.14);if(diaphragm.current){diaphragm.current.position.y=.57-inhale*.24;diaphragm.current.scale.y=1-inhale*.65;}});
  const showFlow=option===1?.8:.27;
  return <group><Board width={4.3} depth={2.6}/>
    <Housing size={[3.72,3.174,.16]} at={[0,1.789,-.746]} color="#203f56" />
    <group position={[0,.054,0]} scale={1.147}>
    {Array.from({length:7},(_,i)=><Ring key={i} at={[0,2.289+i*.115,.014]} radius={.124} thickness={.027} color="#e5d4b3"/>)}
    <mesh position={[0,1.63,-.12]}><sphereGeometry args={[1,32,24]}/><meshPhysicalMaterial color="#c2d4c8" transparent opacity={.14} depthWrite={false}/></mesh>
    <Rod color="#b9c7c0" position={[0,2.53,0]} scale={[.095,.98,.095]}/>
    <group name="study:profile" ref={lungs} position={[0,1.448,0]}>
      {[-1,1].map(side=><group key={side} position={[side*.57,0,0]}>
        <LungLobe side={side} color={option===0?'#d86d6b':'#be5c57'}/>
      </group>)}
    </group>
    <AirCycleParticles progress={progress} cycles={value}/>
    <group ref={diaphragm} position={[0,.57,0]}><mesh scale={[1.25,.34,.35]}><sphereGeometry args={[1,32,16,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={option===1?'#bfa464':'#a9b0a0'} roughness={.7}/></mesh></group>
    {[-1,1].map(side=><group key={side}><EffectPath progress={progress} points={[[0,2.85,.14],[0,2.1,.14],[side*.6,1.65,.3]]} speed={value} strength={showFlow} color="#88c4d5" enabled={p=>p>0&&p<1&&p*value%1<.5}/><EffectPath progress={progress} points={[[side*.6,1.65,.3],[0,2.1,.14],[0,2.85,.14]]} speed={value} strength={showFlow} color="#c6b47b" enabled={p=>p>0&&p<1&&p*value%1>=.5}/></group>)}
    </group>
    <Readout text="肺（正面示意）" position={[0,3.12,0]}/><Readout text="膈肌：吸气时向下、变平" position={[0,.37,1.4]}/>
    <Readout text={`${value} 次模型演示 · 不是呼吸频率或肺容量测量`} position={[0,.25,2]}/>
  </group>;
}
function HeartbeatFlow({ value, option, progress }: ExperimentSceneProps) {
  const heart=useRef<Group>(null),valves=useRef<Group>(null);
  useFrame(()=>{const pulse=Math.sin(progress.current*value*Math.PI*2);if(heart.current){const contraction=Math.pow(Math.max(0,pulse),3);heart.current.scale.setScalar(1-.09*contraction);}valves.current?.children.forEach((leaflet,i)=>{leaflet.rotation.z=(i%2?1:-1)*(pulse>0?0:.52);});});
  return <group><Board width={5.726} depth={3.01}/>
    <Housing size={[5.518,2.96,.207]} at={[0,1.69,-.577]} color="#213f54"/>
    <Inscription text="肺" at={[-1.73,2.42,-.446]} width={.742} height={.441} face={option===1?'#e6bb5c':'#174460'} ink={option===1?'#26334b':'#fff'}/>
    <Inscription text="身体" at={[2,2.42,-.446]} width={.976} height={.441} face={option===0?'#e6bb5c':'#174460'} ink={option===0?'#26334b':'#fff'}/>
    <Inscription text="心脏" at={[0,2.763,-.446]} width={1.013} height={.441} ink="#ffeed4"/>
    <Wire points={[[-.37,1.1,.4],[-1.1,.9,.4],[-2,1.4,.35]]} radius={.053} color="#2571af"/>
    <Wire points={[[-1.37,1.55,.35],[-.65,2.07,.35],[.37,1.75,.4]]} radius={.053} color="#df4c47"/>
    <Wire points={[[.37,1.1,.4],[1,2.3,.35],[2,1.6,.35]]} radius={.053} color="#df4c47"/>
    <Wire points={[[2,1,.35],[1,.57,.35],[-.37,1.75,.4]]} radius={.053} color="#2571af"/>
    <group name="study:profile" ref={heart} position={[0,1.35,0]}>{[-1,1].map(side=><group key={side}><Ball color={side<0?'#65b7df':'#ee8b85'} position={[side*.37,.39,0]} scale={[.35,.31,.25]}/><Ball color={side<0?'#317db4':'#da534c'} position={[side*.35,-.15,0]} rotation={[0,0,-side*.16]} scale={[.4,.52,.29]}/>
      <Readout text={side<0?'右心':'左心'} position={[side*.15,.83,0]}/></group>)}
      <group ref={valves}>{[-1,1].flatMap(side=>[-1,1].map(leaf=><group key={`${side}-${leaf}`} position={[side*.36+leaf*.19,.17,.32]}><Cube color="#e6d6a2" position={[-leaf*.095,0,0]} scale={[.19,.04,.055]}/></group>))}</group>
    </group>
    <group position={[-2,1.43,0]}><Ball color="#e5a890" scale={[.3,.55,.24]}/><Ball color="#e5a890" position={[.64,0,0]} scale={[.28,.51,.23]}/><Readout text="肺" position={[.31,.84,0]}/></group>
    <group position={[2,1.46,0]}><Ball color="#bfd0b1" scale={[.251,.257,.219]} position-y={.221}/><Cube color="#bfd0b1" position={[0,-.368,0]} scale={[.541,.688,.348]}/><Readout text="身体" position={[0,.82,0]}/></group>
    <EffectPath progress={progress} points={[[-.37,1.1,.4],[-1.1,.9,.4],[-2,1.4,.35]]} color="#8cbbd5" speed={value} radius={.068} strength={option===1?.85:.16}/>
    <EffectPath progress={progress} points={[[-1.37,1.55,.35],[-.65,2.07,.35],[.37,1.75,.4]]} color="#dcaa9a" speed={value} radius={.068} strength={option===1?.85:.16}/>
    <EffectPath progress={progress} points={[[.37,1.1,.4],[1,2.3,.35],[2,1.6,.35]]} color="#dcaa9a" speed={value} radius={.068} strength={option===0?.85:.16}/>
    <EffectPath progress={progress} points={[[2,1,.35],[1,.57,.35],[-.37,1.75,.4]]} color="#8cbbd5" speed={value} radius={.068} strength={option===0?.85:.16}/>
    {[[-1.2,1.06,Math.PI/2,'#8cbbd5'],[-.4,2.02,-Math.PI/2,'#dcaa9a'],[1.2,2.08,-Math.PI/2,'#dcaa9a'],[1,.61,Math.PI/2,'#8cbbd5']].map(([x,y,r,color],i)=><mesh key={i} position={[x as number,y as number,.44]} rotation={[0,0,r as number]}><coneGeometry args={[.105,.228,12]}/><meshBasicMaterial color={color as string} toneMapped={false}/></mesh>)}
    <Readout text="红蓝：含氧情况不同 · 血液本身都是红色" position={[0,.35,1.8]}/>
    <Readout text={`${value} 次模型演示 · 不代表个人心率`} position={[0,2.9,0]}/>
  </group>;
}
function SeedModel({ option }: { option: number }) {
  if(option===0)return <group><Ball kind="wood" color="#a99867" scale={[.045,.1,.045]}/><Rod color="#c2c2a0" position={[0,.25,0]} scale={[.009,.4,.009]}/>{Array.from({length:12},(_,i)=><group key={i} rotation={[0,i*Math.PI*2/12,0]}><Rod color="#d8dece" position={[.17,.48,0]} rotation={[0,0,-1.05]} scale={[.014,.38,.014]}/></group>)}</group>;
  if(option===1)return <group><Ball color="#9d966c" scale={[.07,.12,.05]}/><Ball color="#b5bc86" position={[.21,.11,0]} rotation={[0,0,-.5]} scale={[.3,.08,.012]}/></group>;
  return <group><Ball kind="wood" color="#9a7b56" scale={[.11,.15,.11]}/><Ball color="#787b4d" position={[0,.13,0]} scale={[.125,.05,.125]}/></group>;
}
function SeedDispersal({ value, option, progress }: ExperimentSceneProps) {
  const seed=useRef<Group>(null),landing=useRef<Mesh>(null);
  const distance=.7+value*(option===2?.2:option===1?.62:.73);
  const landingY=option===2?.562:.44;
  useFrame(()=>{const p=progress.current;if(seed.current){seed.current.position.set(-2.2+distance*smooth(p),2.25-(2.25-landingY)*smooth(p),Math.sin(p*Math.PI)*.12);seed.current.rotation.y=option===1?p*Math.PI*8:0;seed.current.rotation.z=option===0?Math.sin(p*Math.PI*3)*.12:0;}if(landing.current)landing.current.visible=p>.95;});
  return <group>
    <HabitatBed width={6.07} depth={3.32}/>
    <Housing at={[0,1.512,-1.326]} size={[5.791,2.526,.103]} color="#236477"/>
    <Rod color="#327344" position={[-2.2,1.233,0]} scale={[.049,1.978,.049]}/>
    <Ball color="#dedd95" position={[-2.2,2.164,0]} scale={.213}/>
    <group position={[-1.766,.692,0]} rotation-z={.38}><Leaf/></group>
    {Array.from({length:12},(_,i)=><Cube key={i} position={[-2.2+i*.38,.287,.947]}
      scale={[.028,.046,i%2?.213:.438]} color="#fff4ca"/>)}
    {Array.from({length:6},(_,i)=><group key={i} position={[-1.92+i*.621,2.25,-1.241]}>
      <Cube color="#a8e4e4" scale={[.276,.034,.024]}/>
      <mesh position-x={.201} rotation-z={-Math.PI/2}>
        <coneGeometry args={[.096,.175,10]}/><meshBasicMaterial color="#a8e4e4"/>
      </mesh>
    </group>)}
    <group name="study:path" ref={seed} position={[-2.2,2.25,0]} scale={1.683}><SeedModel option={option}/></group>
    <EffectPath progress={progress} points={[[-2.2,2.25,.05],[-2.2+distance*.5,1.32,.13],[-2.2+distance,landingY,.05]]} color="#b9d4a0" strength={.28} radius={.013} speed={value*.4}/>
    <mesh ref={landing} position={[-2.2+distance,.299,0]} rotation={[-Math.PI/2,0,0]} visible={false}><ringGeometry args={[.18,.215,32]}/><meshBasicMaterial color="#b7d79d" toneMapped={false}/></mesh>
    {[.9,1.3].map(y=><EffectPath key={y} progress={progress} points={[[-2.8,y,.6],[2.2,y,.6]]} color="#8cbeca" strength={.36+value*.11} radius={.024} speed={value*.5}/>) }
    <Readout text="同结构比较风力 · 路径不代表真实落地距离" position={[0,.32,1.95]}/>
  </group>;
}
function AnimalCamouflage({ props, value, option, progress }: ExperimentSceneProps) {
  const material=useRef<ShaderMaterial>(null),reveal=useRef<Mesh>(null);
  const [located,setLocated]=useState(false);
  const tint=useMemo(()=>new Color().lerpColors(new Color('#c3bd9b'),new Color('#454f3e'),(value-1)/4),[value]);
  const uniforms=useMemo(()=>({tint:{value:tint}}),[tint]);
  useFrame(()=>{if(reveal.current)reveal.current.visible=located||(progress.current>.72&&progress.current<.96);if(material.current)material.current.uniforms.tint.value.copy(tint);});
  return <group>
    <HabitatBed width={5.871} depth={2.986}/>
    <Housing size={[5.217,2.959,.127]} at={[0,1.617,-.655]} color="#485137" kind="wood"/>
    <Perch at={[0,.587,-.067]} span={2.426}/>
    {[-1,1].map(side=><group key={side}>
      <Tree position={[side*2.319,.253,.014]} scale={side===1?.816:1.108} color="#637047"/>
      <Tree position={[side*1.855,.21,.28]} scale={side===1?.521:.817} color="#698151"/>
    </group>)}
    <mesh position={[0,1.62,-.55]}><planeGeometry args={[4.9,2.65]}/><shaderMaterial ref={material} uniforms={uniforms} vertexShader="varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="uniform vec3 tint;varying vec2 vUv;void main(){float bark=sin(vUv.x*75.+sin(vUv.y*16.)*2.)*.05+sin(vUv.y*24.)*.025;gl_FragColor=vec4(tint*(.96+bark),1.);}"/></mesh>
    <FocusTarget paused={props.paused} radius={.66} color="#b9d395" position={[.65,.743,-.14]} ringPlane="front" ringPosition={[0,.732,.517]} onActivate={()=>setLocated(v=>!v)}><group scale={1.662}><OwlModel color={option===0?'#b9b694':'#59604a'}/></group></FocusTarget>
    <mesh name="study:profile" ref={reveal} position={[.65,1.536,.442]} visible={false}><ringGeometry args={[1.018,1.069,48]}/><meshBasicMaterial color="#ded39a" transparent opacity={.8} toneMapped={false}/></mesh>
    <Readout text="动物颜色固定 · 点击动物查看定位圈" position={[0,.3,1.85]}/>
  </group>;
}

const biologyScenes:Record<string,ComponentType<ExperimentSceneProps>>={
  'cell-world':CellWorld,'flower-pollination':FlowerPollination,'butterfly-life':ButterflyLife,'frog-life':FrogLife,
  'food-chain':FoodChain,'animal-habitats':AnimalHabitats,'breathing-lungs':BreathingLungs,'heartbeat-flow':HeartbeatFlow,
  'seed-dispersal':SeedDispersal,'animal-camouflage':AnimalCamouflage,
};
export default function BiologyExperiments(props:SceneProps){
  const progress=useExperimentMotion(props),definition=getExperiment(props.lesson);
  if(!definition)return null;
  const Scene=biologyScenes[props.lesson];if(!Scene)return null;
  const value=props.demo?definition.targetValue:props.state.experimentValue,option=props.demo?definition.targetOption:props.state.experimentOption;
  const specimen=<Scene props={props} value={value} option={option} progress={progress}/>;
  return <ExperimentFrame props={props}>{props.lesson==='cell-world'?specimen:<InspectObject key={props.lesson} text={definition.fact} position={[0,3.37,0]} radius={2.75}>{specimen}</InspectObject>}</ExperimentFrame>;
}
