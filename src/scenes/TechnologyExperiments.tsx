import { useEffect, useMemo, useRef, type ComponentType } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape } from 'three';
import { getExperiment } from '../content/experiments';
import { ExperimentFrame, useExperimentMotion } from './ExperimentFrame';
import { Ball, Cube, Rod, type SceneProps } from './shared';
import { PhysicalMaterial } from './materials';
import { Glow, Housing, Inscription, Ring } from './LabDetails';
import { SunDisc } from './Astronomy';
import { ToyCar } from './toyModels';
import { Board, Person, Readout, Stand, Wire, smooth, type ExperimentSceneProps } from './ScienceExperimentsParts';
import { EffectPath, InspectObject, LightRay, WaveSurface } from './ScienceTechnologyEffects';

function Bulb({ lit = false, intensity = 1 }: { lit?: boolean; intensity?: number }) {
  return <group>
    <Rod kind="stone" color="#c5c5b5" position={[0,.09,0]} scale={[.25,.15,.25]} />
    <Rod kind="metal" color="#9d9172" position={[0,.27,0]} scale={[.115,.2,.115]} />
    {[0,.05,.1].map(y=><mesh key={y} position={[0,.21+y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.119,.012,6,32]} /><PhysicalMaterial kind="metal" color="#817962" /></mesh>)}
    <mesh position={[0,.53,0]}><sphereGeometry args={[.25,32,24]} /><meshPhysicalMaterial color={lit?'#ffe6af':'#bed1d6'} transparent opacity={.38} roughness={.13} depthWrite={false} /></mesh>
    <mesh position={[0,.51,0]}><torusGeometry args={[.066,.012,7,24]} /><meshStandardMaterial color={lit?'#ffcd76':'#807e70'} emissive="#f7b64c" emissiveIntensity={lit?intensity*2.1:0} toneMapped={false} /></mesh>
  </group>;
}
function Battery({ position = [0,0,0] }: { position?: [number,number,number] }) {
  return <group position={position} rotation={[0,0,Math.PI/2]}>
    <Rod kind="paint" color="#314e56" scale={[.22,.87,.22]} />
    <Rod kind="metal" color="#ac9270" position={[0,.35,0]} scale={[.224,.21,.224]} />
    <Rod kind="metal" color="#a5adb0" position={[0,.49,0]} scale={[.082,.08,.082]} />
  </group>;
}
function Circuit({ value,option,progress }: ExperimentSceneProps){
  const lamps=useRef<Group>(null);
  const lightPool=useRef<Group>(null);
  const xForLamp=(i:number) => value===1 ? 0 : -1.78+i*3.56/(value-1);
  useFrame(()=>{const on=option===1&&progress.current>0;
    if (lightPool.current) lightPool.current.visible = on;
    lamps.current?.traverse(object=>{if(object instanceof Mesh&&object.material instanceof MeshStandardMaterial&&object.material.emissive.getHex()!==0){object.material.emissiveIntensity=on?Math.min(2.2,progress.current*8):0;}});
  });
  return <group><Board width={5.7} depth={3.42} />
    <Housing at={[0,.245,0]} size={[5.33,.061,3.055]} color="#23645f"/>
    <Inscription text="+" width={.42} height={.44} at={[-2.124,.287,1.235]} floor ink="#fff"/>
    <Inscription text="−" width={.42} height={.44} at={[-1.064,.29,1.26]} floor ink="#fff"/>
    <group ref={lightPool}>{Array.from({length:value},(_,i)=>
      <Glow key={i} at={[xForLamp(i),1.072,-.565]} color="#ffb534" width={1.48} strength={.95}/>)}</group>
    <Battery position={[-1.6,.57,1]} />
    <Wire points={[[-2.1,.55,1],[-2.45,.35,1],[-2.45,.35,-.5],[xForLamp(0)-.27,.414,-.55]]} color="#4c5961" />
    <Wire points={[[xForLamp(value-1)+.27,.414,-.55],[2.42,.35,-.5],[2.42,.35,1],[.85,.35,1]]} />
    <Wire points={[[-1.14,.55,1],[-.65,.35,1],[-.3,.35,1]]} />
    <group position={[.25,.35,1]}>
      <Cube kind="stone" color="#c3bda5" scale={[1.2,.12,.6]} />
      {[-.43,.43].map(x=><Rod key={x} kind="metal" color="#b39b70" position={[x,.16,0]} scale={[.055,.22,.055]} />)}
      <group name="study:register" position={[-.43,.27,0]} rotation={[0,0,option===1?0:.65]}><Cube kind="metal" color="#b6a075" position={[.44,0,0]} scale={[.88,.055,.12]} /><Ball kind="paint" color="#473e32" position={[.9,0,0]} scale={.11} /></group>
    </group>
    <group ref={lamps}>{Array.from({length:value},(_,i)=>{
      const x=xForLamp(i);
      return <group key={i} position={[x,.28,-.55]} scale={1.46}><Bulb lit={option===1} /><Readout text={`${i+1}`} position={[0,1.1,0]} /></group>;
    })}</group>
    {Array.from({length:value-1},(_,i)=>
      <Wire key={i} points={[[xForLamp(i)+.27,.414,-.55],[xForLamp(i+1)-.27,.414,-.55]]} radius={.034} color="#efbb6d"/>)}
    <Inscription text={option===1?'闭合':'断开'} width={1.04} height={.43}
      at={[.25,.486,1.32]} ink="#ffe8ae" floor/>
    <EffectPath progress={progress} points={[[-1.6,.41,1],[-2.4,.41,1],[-2.45,.41,-.7],[-1.8,.41,-.7],[0,.41,-.7],[1.8,.41,-.7],[2.4,.41,-.7],[2.4,.41,1],[.8,.41,1],[-.3,.41,1]]} closed strength={option===1?.8:0} activeAfterStart color="#efd28b" radius={.013} speed={3} />
    <Readout text="亮点标记电流路径 · 运动不代表电子的实际速度" position={[0,2.75,0]} />
    <Readout text={option===1?'开关闭合：形成回路，小灯泡亮起':'开关断开：回路有缺口，小灯泡不亮'} />
  </group>;
}
function SignalHead({pedestrian,go}:{pedestrian:boolean;go:boolean}) {
  const lamps=pedestrian?['#f34935','#20dc72']:['#f34935','#f6b339','#20dc72'];
  const yTop=pedestrian?2.00:2.37;
  return <group position={[pedestrian?1.70:-2,yTop,-1.42]}>
    <Housing at={[0,-(lamps.length-1)*.199,0]} size={[.491,lamps.length*.401+.09,.286]} color="#1b3041" kind="metal"/>
    {lamps.map((color,i)=>{
      const selected=i===(go?lamps.length-1:0);
      return <mesh key={color} position={[0,-i*.398,.152]}>
        <sphereGeometry args={[.149,24,16]}/>
        <meshStandardMaterial color={selected?color:'#0b1725'} emissive={color} emissiveIntensity={selected?.8:0} toneMapped={false}/>
      </mesh>;
    })}
    <group position={[0,.493,0]}>
      <Housing at={[0,0,0]} size={[1.288,.524,.153]} color="#143950"/>
      <Inscription text={pedestrian?'行人':'车辆'} at={[.213,0,.083]} width={.705} height={.371} ink="#fff"/>
      <group position={[-.378,0,.087]}>
        {pedestrian?<group>
          <Ball position={[0,.151,0]} scale={.055} color="#ffeeb9"/>
          <Cube color="#ffeeb9" scale={[.071,.163,.029]} />
          {[-1,1].map(s=><group key={s}>
            <Cube color="#ffeeb9" position={[s*.076,.032,0]} rotation-z={-s*.78} scale={[.042,.146,.031]}/>
            <Cube color="#ffeeb9" position={[s*.048,-.122,0]} rotation-z={s*.429} scale={[.05,.163,.031]}/>
          </group>)}
        </group>:<group>
          <Housing at={[0,0,0]} size={[.405,.125,.048]} color="#ffeeb9" radius={.022}/>
          <Housing at={[0,.089,0]} size={[.237,.115,.047]} color="#ffeeb9" radius={.037}/>
          {[-1,1].map(s=><Ball key={s} color="#ffeeb9" scale={.044} position={[s*.125,-.102,0]}/>)}
        </group>}
      </group>
    </group>
  </group>;
}

function TrafficLight({ value,option,progress }: ExperimentSceneProps){
  const car=useRef<Group>(null),pedestrian=useRef<Group>(null),countdown=useRef<Group>(null);
  const walkSignal=option===1;
  useFrame(()=>{const p=progress.current;
    if(car.current) car.current.position.x=walkSignal?-2.5+1.15*smooth(Math.min(1,p*3)):-2.5+5*smooth(p);
    const wait=value*.12;
    const walk=walkSignal?smooth(Math.max(0,Math.min(1,(p-wait)/(1-wait)))):0;
    if(pedestrian.current)pedestrian.current.position.z=1.45-walk*2.9;
    if(countdown.current)countdown.current.scale.x=Math.max(.01,1-p/wait);
  });
  return <group>
    <Housing at={[0,.068,0]} size={[6.23,.218,3.79]} color="#477f67" />
    <Cube kind="stone" color="#41586a" position={[0,.16,0]} scale={[5.8,.2,2.4]} />
    {[-1,1].map(side=><group key={side}>
      <Cube position={[.75,.318,1.448*side]} scale={[.72,.013,.381]} color="#f7bd4f" />
      {[-.24,-.12,0,.12,.24].map(x=><Cube key={x} position={[.75+x,.33,1.445*side]} scale={[.047,.011,.355]} color="#c3802c" />)}
      {side===-1 && <Stand x={-2} z={-1.42} height={1.65}/>}
    </group>)}
    {[-1,1].map(z=><Cube key={z} kind="stone" color="#b6b9ae" position={[0,.19,z*1.43]} scale={[5.8,.24,.43]} />)}
    {[-2.3,-1.55,-.8,0,.8,1.55,2.3].map(x=><Cube key={x} color="#ddd5b4" position={[x,.27,0]} scale={[.35,.01,.035]} />)}
    {[-.82,-.42,-.02,.38,.78].map(z=><Cube key={z} color="#e4e2ce" position={[.75,.275,z]} scale={[.72,.015,.18]} />)}
    <Cube color="#eee7d0" position={[-.91,.28,0]} scale={[.055,.015,2.28]} />
    <EffectPath progress={progress} points={[[.76,.31,1.4],[.76,.31,-1.4]]} color={walkSignal?'#88cead':'#cf7768'} strength={walkSignal?.7:.16} radius={.019} speed={walkSignal?2:0} />
    <EffectPath progress={progress} points={[[-2.5,.31,.55],[walkSignal?-1.4:2.5,.31,.55]]} color={walkSignal?'#d7b57b':'#98ceb2'} strength={.45} radius={.015} speed={walkSignal?0:2} />
    <group ref={car} position={[-2.5,.28,.55]}><ToyCar color="#687e87" /></group>
    <group name="study:path" ref={pedestrian} position={[.76,.29,1.45]} scale={.89} rotation-y={Math.PI}><Person color="#138677" /></group>
    <Stand x={1.7} z={-1.42} height={1.55} />
    <SignalHead pedestrian={true} go={walkSignal}/>
    <SignalHead pedestrian={false} go={!walkSignal}/>
    <Housing at={[1.7,1.085,-1.42]} size={[1.17,.242,.122]} color="#183a49" />
    <group ref={countdown} position={[1.7,1.085,-1.35]} visible={walkSignal}>
      <Cube color="#f2bd4b" scale={[value*.194,.118,.016]} />
    </group>
    <Readout text={walkSignal?'行人绿灯 · 车辆停下，行人等候后通过':'行人红灯 · 行人等候，车辆通过'} />
    <Readout text="行人信号" position={[1.7,2.84,-1.42]}/>
    <Readout text="车辆信号" position={[-2,3.13,-1.42]}/>
  </group>;
}
function RobotPath({ value,option,progress }: ExperimentSceneProps){
  const robot=useRef<Group>(null);
  const pitch=.405,startZ=3*pitch,dx=option===1?1:option===2?-1:0;
  useFrame(()=>{
    if(!robot.current)return;
    const progressInSteps=value*progress.current;
    const steps=Math.floor(progressInSteps);
    const d=(steps+smooth(progressInSteps-steps))*pitch;
    robot.current.position.set(dx*d,.418,startZ-(option===0?d:0));
    robot.current.rotation.y=-dx*Math.PI/2;
  });
  return <group><Board width={5.7} depth={5} />
    {Array.from({length:14},(_,i)=>{
      const p=(i-6.5)*pitch;
      return <group key={i}><Cube color="#ecdab5" position={[p,.245,0]} scale={[.015,.01,4.93]} />
        {Math.abs(p)<2.46&&<Cube color="#ecdab5" position={[0,.245,p]} scale={[5.51,.01,.015]} />}
      </group>;
    })}
    <Ring at={[0,.276,startZ]} radius={.182} color="#fff2c1" thickness={.029}/>
    {Array.from({length:6},(_,i)=>{
      const x=dx*(i+1)*pitch,z=startZ-(option===0?(i+1)*pitch:0),active=i<value;
      return <group key={i} position={[x,.268,z]}>
        <Rod color={active?'#ffe67a':'#8d7453'} scale={[.068,.016,.068]}/>
        <Inscription text={String(i+1)} at={[option===0?2*pitch:0,.01,option===0?0:2*pitch]}
          width={.359} height={.36} floor face={active?'#134863':'#806649'} ink="#fff"/>
      </group>;
    })}
    <Cube kind="stone" color="#6a938d" position={[-1.7,.44,-1.6]} scale={[1.6,.4,.14]} />
    <Cube kind="stone" color="#aab5b2" position={[1.7,.44,-1.6]} scale={[1.6,.4,.14]} />
    <Cube kind="stone" color="#aab5b2" position={[1.4,.44,-.7]} scale={[.14,.4,1.6]} />
    <Cube position={[0,.25,-2.48]} scale={[5.8,.015,.08]} color="#436a74"/>
    <group name="study:path" ref={robot} position={[0,.418,startZ]}>
      <Housing color="#ff9e34" at={[0,.154,0]} size={[.534,.311,.613]} radius={.075}/>
      <Housing color="#9bded4" at={[0,.46,-.045]} size={[.532,.38,.414]} radius={.102}/>
      <Housing color="#142843" at={[0,.473,-.248]} size={[.445,.212,.11]} radius={.04}/>
      <Ball color="#e55635" position={[0,.784,0]} scale={.081}/>
      {[-1,1].map(side=><group key={side}>
        <Rod kind="paint" color="#293b43" position={[side*.3,.02,0]} rotation={[0,0,Math.PI/2]} scale={[.19,.11,.19]} />
        <Ball kind="glass" color="#f6f7cd" position={[side*.095,.46,-.315]} scale={.065} />
      </group>)}
      <Rod kind="metal" color="#bac2bf" position={[0,.67,0]} scale={[.012,.15,.012]} />
    </group>
    <Readout text={`${['向前','向右','向左'][option]}走 ${value} 步 · 每一步一个网格`} position={[0,.35,2.65]} />
  </group>;
}
function SolarPanel({ value,option,progress }: ExperimentSceneProps){
  const fan=useRef<Group>(null),gauge=useRef<Group>(null);
  const height=1+value*.24,tilt=Math.PI/4;
  // A fixed panel makes the angle of incidence causal. Solar distances are compressed,
  // so this is cosine projection only, not an inverse-square lamp-power calculation.
  const power=option===0?Math.max(0,(Math.cos(tilt)*(height-1.13)+Math.sin(tilt)*2.25)/Math.hypot(2.25,1.36,height-1.13)):0;
  useFrame(()=>{if(fan.current)fan.current.rotation.z=progress.current*power*40;if(gauge.current)gauge.current.scale.y=Math.max(.01,power*smooth(progress.current));});
  return <group>
    <Housing at={[0,.021,.39]} size={[5.76,.131,2.743]} color="#365672" />
    <Stand x={-.6} height={.9} />
    <group position={[-.6,1.13,0]} scale={1.292} rotation={[tilt+(option===1?Math.PI:0),0,0]}>
      <Cube kind="metal" color="#7e939d" scale={[2.05,.1,1.65]} />
      <Cube kind="paint" color="#b9dbdd" position={[0,.061,0]} scale={[1.94,.025,1.54]} />
      {Array.from({length:6},(_,x)=>Array.from({length:4},(_,z)=>
        <mesh key={x+':'+z} position={[-.79+x*.315,.087,-.57+z*.38]} receiveShadow>
          <boxGeometry args={[.287,.025,.34]}/>
          <meshStandardMaterial color="#134e94" roughness={.87} metalness={.04} envMapIntensity={.16}/>
        </mesh>))}
      {Array.from({length:6},(_,x)=><Cube key={x} position={[-.79+x*.315,.102,0]}
        scale={[.009,.005,1.474]} color="#8fb8e5"/>)}
    </group>
    <group position={[-1.96,height,2.25]}><SunDisc size={.31}/></group>
    {[-.5,0,.5].map(x=><LightRay key={x} progress={progress} source={[-1.96,height,2.25]} target={[-.6+x,1.13,0]} strength={option===0?.35:.12} />)}
    <EffectPath progress={progress} points={[[-.4,.93,.5],[.3,.24,.9],[1.9,.24,.7],[1.9,.8,0]]} color="#9bd4a6" strength={power*.8} activeAfterStart speed={power*4} radius={.017} />
    <Stand x={1.9} height={1.2} />
    <group position={[1.9,1.32,0]} scale={1.275}>
      <mesh><torusGeometry args={[.55,.025,8,64]} /><PhysicalMaterial kind="metal" color="#78949b" /></mesh>
      <group ref={fan}>{[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}><Cube kind="paint" color="#238c84" position={[0,.24,0]} scale={[.13,.43,.04]} /></group>)}</group>
      <Ball kind="metal" color="#9aacae" scale={.11} />
    </group>
    <Wire points={[[-.4,.9,.5],[.3,.2,.9],[1.9,.2,.7],[1.9,.8,0]]} />
    <Cube kind="metal" color="#546b75" position={[.9,.62,1.25]} scale={[.34,.85,.14]} />
    <group name="study:level" ref={gauge} position={[.9,.23,1.34]}><Cube color="#80db8b" position={[0,.4,0]} scale={[.17,.8,.01]} /></group>
    <Readout text={option===0?'面板朝向阳光：把部分光能变成电能':'面板背向阳光：这个示意装置不发电'} />
    <Readout text="固定倾斜面板 · 观察受光方向，数值不是实际功率" position={[0,3.2,0]} />
  </group>;
}
function WindTurbine({ value,option,progress }: ExperimentSceneProps){
  const rotor=useRef<Group>(null),wind=useRef<Group>(null),meter=useRef<Group>(null);
  const blade=useMemo(()=>{const shape=new Shape();shape.moveTo(-.04,.06);shape.lineTo(.1,.2);shape.lineTo(.15,.43);shape.lineTo(.025,1.05);shape.lineTo(-.03,.95);shape.lineTo(-.07,.24);shape.closePath();return new ExtrudeGeometry(shape,{depth:.028,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:2,steps:1});},[]);
  useEffect(()=>()=>blade.dispose(),[blade]);
  useFrame(()=>{if(rotor.current)rotor.current.rotation.z=option===0?-progress.current*value*4:0;
    wind.current?.children.forEach((child,i)=>{child.position.z=2.35-((progress.current*value*.22+i/4)%1)*3.3;});
    if(meter.current)meter.current.scale.y=Math.max(.01,option===0?value/8*smooth(progress.current):0);
  });
  return <group>
    <Housing size={[5.41,.206,2.28]} at={[0,.03,0]} color="#6e9d74"/>
    <Cube position={[1.86,.52,.14]} scale={[.84,1.17,.26]} color="#164254"/>
    {Array.from({length:8},(_,i)=><Cube key={i} position={[2.086,.255+i*.109,.315]} scale={[i%2?.195:.148,.024,.02]} color="#eee0bd"/>)}
    <Rod kind="metal" color="#647983" position={[0,.14,0]} scale={[.67,.18,.67]} />
    <mesh position={[0,1.08,0]} castShadow><cylinderGeometry args={[.065,.14,1.95,32]} /><PhysicalMaterial kind="paint" color="#c8d0cc" /></mesh>
    <Cube kind="paint" color="#adbdbd" position={[0,2.06,-.21]} scale={[.38,.31,.62]} />
    <group name="study:path" ref={rotor} position={[0,2.06,.18]} scale={1.34}>
      {[0,1,2].map(i=><mesh key={i} geometry={blade} rotation={[0,0,i*Math.PI*2/3]} castShadow><PhysicalMaterial kind="paint" color="#4da0ae" /></mesh>)}
      <Ball kind="paint" color="#f79939" scale={[.17,.17,.21]} />
    </group>
    {option===1&&<Cube kind="metal" color="#b87854" position={[0,2.06,.41]} rotation={[0,0,.7]} scale={[.48,.065,.035]} />}
    <group ref={wind} position={[0,1.75,0]}>{[0,1,2,3].map(i=><group key={i} position={[(i%2-.5)*.52,Math.floor(i/2)*.34,2.35]}><Rod color="#187193" rotation={[Math.PI/2,0,0]} scale={[.024,.5,.024]} /><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-.3]}><coneGeometry args={[.089,.169,12]} /><meshBasicMaterial color="#187193" /></mesh></group>)}</group>
    <Cube kind="metal" color="#556e78" position={[1.85,.67,.1]} scale={[.7,1.05,.28]} />
    <group ref={meter} position={[1.85,.21,.27]}><Cube color="#a9bd86" position={[0,.43,0]} scale={[.28,.86,.025]} /></group>
    <Wire color="#536878" points={[[0,.3,0],[.7,.14,0],[1.85,.2,0]]} />
    {[-.3,.3].map(x=><EffectPath key={x} progress={progress} points={[[x,1.8,2.35],[x,1.8,.6],[x,1.8,-1]]} color="#89bfd0" strength={.25+value/16} speed={value*.45} radius={.014} />)}
    <EffectPath progress={progress} points={[[0,.3,0],[.7,.18,0],[1.85,.25,0]]} color="#a9d094" strength={option===0?value/8:0} activeAfterStart speed={value*.35} radius={.021} />
    <Readout text={option===0?`风速 ${value}：叶轮转动，带动发电机`:'叶片锁定：有风经过，叶轮仍不转动'} />
  </group>;
}
function WaterFilter({ value,option,progress }: ExperimentSceneProps){
  const upper=useRef<Group>(null),lower=useRef<Group>(null),particles=useRef<Group>(null),stream=useRef<Group>(null);
  const quantity=.2+value*.12;
  useFrame(()=>{const p=smooth(progress.current);
    if(upper.current)upper.current.scale.y=Math.max(.01,1-p);
    if(lower.current)lower.current.scale.y=Math.max(.01,p);
    if(stream.current)stream.current.visible=p>0&&p<1;
    particles.current?.children.forEach((dot,i)=>{const caught=option===1?i<12:option===0?i<6:false;const end=caught?1.54:.43+(i%3)*.08;dot.position.y=2.2+(end-2.2)*Math.min(1,p*(1.1+i*.035));});
  });
  return <group scale={1.22}>
    <Housing at={[0,1.508,-.785]} size={[1.966,2.828,.073]} color="#12344c"/>
    <Housing size={[3.92,.227,2.3]} at={[-.45,.075,0]} color="#4e7f86"/>
    <Rod kind="paint" color="#e1d6b1" position={[0,.3,0]} scale={[.717,.23,.717]}/>
    {[.47,1.54,2.647].map(y=><Ring key={y} at={[0,y,0]} color="#255377" radius={.647} thickness={.057}/>)}
    {Array.from({length:6},(_,i)=><Cube key={i} position={[.072,.528+i*.165,.607]} scale={[i%2===0?.24:.15,.026,.026]} color="#115475"/>)}
    <Stand x={-1.55} height={2.65} /><Cube kind="metal" color="#8eaaaf" position={[-.5,2.5,0]} scale={[2.15,.055,.055]} />
    {[1,2.12].map((y,i)=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[i===0?.6:.64,i===0?.6:.55,i===0?1.1:1.05,48,1,true]} /><PhysicalMaterial kind="glass" color="#c2dde0" /></mesh>)}
    <group ref={upper} position={[0,1.66,0]}><mesh position={[0,quantity/2,0]}><cylinderGeometry args={[.51,.51,quantity,40]} /><meshPhysicalMaterial color="#8d8b66" transparent opacity={.57} roughness={.23} depthWrite={false} /></mesh></group>
    <mesh position={[0,.465,0]}><cylinderGeometry args={[.61,.59,.054,40]}/><PhysicalMaterial kind="glass" color="#3c809b"/></mesh>
    <group name="study:level" ref={lower} position={[0,.47,0]}><mesh position={[0,quantity/2,0]}><cylinderGeometry args={[.53,.53,quantity,40]} /><meshPhysicalMaterial color={['#8ea184','#309fc1','#8d764b'][option]} transparent opacity={.54} roughness={.18} depthWrite={false} /></mesh><WaveSurface progress={progress} position={[0,quantity+.005,0]} size={[1.05,1.05]} strength={quantity*.6} /></group>
    <mesh position={[0,1.51,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.63,.055,10,48]} /><PhysicalMaterial kind="metal" color="#799297" /></mesh>
    {option!==2&&<group position={[0,1.5,0]}>
      {Array.from({length:7},(_,i)=><group key={i}><Cube kind="metal" color="#81968f" position={[-.48+i*.16,0,0]} scale={[.012,.012,1.03]} /><Cube kind="metal" color="#81968f" position={[0,0,-.48+i*.16]} scale={[1.03,.012,.012]} /></group>)}
      {option===1&&<Rod kind="stone" color="#aa9a76" position={[0,.065,0]} scale={[.57,.11,.57]} />}
    </group>}
    <group ref={particles}>{Array.from({length:16},(_,i)=><Ball key={i} kind="stone" color="#47301a" position={[Math.sin(i*2.4)*.38,2.2,Math.cos(i*2.4)*.38]} scale={i<6?.061:.037} />)}</group>
    <group ref={stream} position={[0,1.07,0]}><Rod kind="water" color="#54b7d2" scale={[.066,.84,.066]} /></group>
    <EffectPath progress={progress} points={[[.12,2.1,.05],[.12,1.52,.05],[.12,.65,.05]]} color="#a1d2df" strength={quantity*.5} radius={.016} speed={2.8} gate={{frequency:1,duty:.99}} />
    <Readout text={option===2?'没有过滤层：杂质随水向下':option===1?'粗颗粒与部分细颗粒留在过滤层':'网格拦住粗颗粒，较细颗粒继续通过'} position={[0,3.15,0]} />
    <Readout text="过滤能拦住部分悬浮杂质 · 过滤后的水不能直接饮用" />
  </group>;
}
function Telegraph({ value,option,progress }: ExperimentSceneProps){
  const key=useRef<Group>(null),receiver=useRef<Group>(null),marks=useRef<Group>(null),signal=useRef<Mesh>(null);
  useFrame(()=>{const p=progress.current,phase=p*value;const on=p>0&&p<1&&(phase%1)<(option===0?.2:.65);
    if(key.current)key.current.rotation.z=on?-.13:.05;
    if(receiver.current)receiver.current.rotation.z=on?-.12:0;
    if(signal.current)(signal.current.material as MeshStandardMaterial).emissiveIntensity=on?2:0;
    marks.current?.children.forEach((mark,i)=>{mark.visible=p>=(i+1)/value;});
  });
  return <group><Board width={5.5} depth={2.4} />
    <Housing size={[3.64,.327,.19]} at={[.07,1.61,-.91]} color="#2e4f63"/>
    {[-1.57,1.57].map(x=><Rod key={x} kind="metal" color="#ab8e58" position={[x,.87,-.95]} scale={[.054,1.38,.054]}/>)}
    <group ref={marks} position={[0,1.61,-.795]}>
      {Array.from({length:value},(_,i)=><Cube key={i} position={[(i-(value-1)/2)*.595,0,0]}
        scale={[option===0?.142:.434,.125,.042]} color="#ffd879"/>)}
    </group>
    <Cube kind="wood" color="#776047" position={[-1.65,.4,0]} scale={[1.58,.25,1.3]} />
    <Rod kind="metal" color="#aaa389" position={[-1.92,.63,0]} rotation={[Math.PI/2,0,0]} scale={[.085,.65,.085]} />
    <group name="study:path" ref={key} position={[-1.92,.72,0]}><Cube kind="metal" color="#a39876" position={[.38,0,0]} scale={[1.05,.055,.18]} /><Rod kind="paint" color="#4e4132" position={[.76,.065,0]} scale={[.19,.13,.19]} /></group>
    <Rod kind="metal" color="#b9a879" position={[-1.18,.59,0]} scale={[.065,.15,.065]} />
    <Cube kind="wood" color="#806b50" position={[1.5,.4,0]} scale={[1.65,.25,1.3]} />
    {Array.from({length:10},(_,i)=><mesh key={i} position={[1.15+i*.055,.73,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.18,.025,8,32]} /><PhysicalMaterial kind="metal" color="#aa754e" /></mesh>)}
    <group ref={receiver} position={[1.0,1.05,0]}><Cube kind="metal" color="#9aa59f" position={[.45,0,0]} scale={[.94,.045,.13]} /><Ball kind="metal" color="#99987f" position={[.89,-.06,0]} scale={.075} /></group>
    <mesh ref={signal} position={[2.13,.77,0]}><sphereGeometry args={[.153,24,18]} /><meshStandardMaterial color="#e2c787" emissive="#e9ae45" emissiveIntensity={0} /></mesh>
    <Wire points={[[-1.12,.46,.6],[-.7,.28,.78],[.55,.28,.78],[1.9,.45,.6]]} />
    <Wire color="#53636d" points={[[-2.2,.46,-.6],[-.8,.29,-.9],[.8,.29,-.9],[2,.45,-.6]]} />
    <EffectPath progress={progress} points={[[-1.12,.49,.6],[-.7,.32,.78],[.55,.32,.78],[1.9,.49,.6]]} color="#efc984" strength={.85} speed={value} radius={.019} gate={{frequency:value,duty:option===0?.2:.65}} />
    <Inscription at={[0,.252,.996]} width={1.997} height={.43} text={option===0?'短信号':'长信号'}
      face="#214061" ink="#fff1bf" floor/>
    <Readout text={`${value} 次${option===0?'短信号':'长信号'} · 发报键与接收器同步动作`} />
  </group>;
}
function DigitalBit({ bit }: { bit: number }) {
  const segments:[[number,number,number],boolean][]=[[[0,.32,0],false],[[0,0,0],false],[[0,-.32,0],false],[[-.19,.16,0],true],[[.19,.16,0],true],[[-.19,-.16,0],true],[[.19,-.16,0],true]];
  return <group>{segments.map(([position,vertical],i)=><mesh key={i} position={position} rotation={[0,0,vertical?Math.PI/2:0]}><boxGeometry args={[.29,.044,.026]} /><meshStandardMaterial color={((bit===1?[4,6]:[0,2,3,4,5,6]).includes(i))?'#bad5a2':'#2a4149'} emissive="#89b274" emissiveIntensity={(bit===1?[4,6]:[0,2,3,4,5,6]).includes(i)?.65:0} /></mesh>)}</group>;
}
function BinaryCode({ props,value,option,progress }: ExperimentSceneProps){
  const indicators=useRef<Group>(null);const bits=[(value>>2)&1,(value>>1)&1,value&1];
  useFrame(() => {
    indicators.current?.children.forEach((signal, i) => {
      const p=progress.current;
      signal.visible=(props.state.experimentRun>0 || props.demo) && p>0 && p<1 && Math.floor(p*3)===i;
      signal.position.y=1.863-.195*Math.sin(Math.PI*(p*3-i));
    });
  });
  return <group><Board width={5.28} depth={2.62} />
    {[4,2,1].map((digit,i) => <Inscription key={digit} text={String(digit)}
      at={[(i-1)*1.54,.265,.989]} width={.79} height={.557} face="#183e55" ink="#fff" floor/>)}
    <group ref={indicators}>{bits.map((bit,i)=>
      <mesh key={i} rotation-x={Math.PI} position={[(i-1)*1.54,1.86,-.31]}>
        <coneGeometry args={[.178,.227,16]}/><meshBasicMaterial color={bit?'#f39934':'#506478'} toneMapped={false}/>
      </mesh>)}</group>
    <group name="study:units">{bits.map((bit,i)=><group key={i} position={[(i-1)*1.54,.35,-.34]}>
      <Cube kind="metal" color="#3b5260" position={[0,.45,-.1]} scale={[1.28,1.23,.397]} />
      {option===0?<group position={[0,.52,.19]}><mesh><sphereGeometry args={[.37,32,24]} /><meshPhysicalMaterial color={bit?'#e4d69b':'#596668'} roughness={.18} emissive="#d4b365" emissiveIntensity={bit?1.5:0} toneMapped={false} /></mesh></group>:<group position={[0,.52,.17]}><DigitalBit bit={bit} /></group>}
      <Readout text={`位权 ${[4,2,1][i]}`} position={[0,1.28,0]} />
      <group position={[0,-.04,.74]}>{Array.from({length:[4,2,1][i]},(_,unit)=><mesh key={unit} position={[(unit-([4,2,1][i]-1)/2)*.2,.07,0]}><boxGeometry args={[.14,.12,.14]} /><meshStandardMaterial color={bit?'#c7d39a':'#58676c'} emissive="#a2c783" emissiveIntensity={bit?.45:0} /></mesh>)}</group>
    </group>)}</group>
    <Readout text="亮起的位权数量相加 · 灰色表示这一位为 0" position={[0,2.4,0]} />
    <Readout text={`${bits.join('')}₂ = ${bits.map((bit,i)=>`${bit}×${[4,2,1][i]}`).join(' + ')} = ${value}`} position={[0,.35,1.9]} />
  </group>;
}
function Sensors({ value,option,progress }: ExperimentSceneProps){
  const person=useRef<Group>(null),doors=useRef<Group>(null),led=useRef<Mesh>(null);
  const distance=.35+value*.25;
  useFrame(()=>{const z=2.65+(distance-2.65)*smooth(progress.current);if(person.current)person.current.position.z=z;
    const open=option===0?Math.max(0,Math.min(1,(1.5-z)/Math.max(.05,1.5-distance))):0;
    doors.current?.children.forEach((door,i)=>{door.position.x=(i===0?-1:1)*(.59+open*.57);});
    if(led.current)(led.current.material as MeshStandardMaterial).emissiveIntensity=option===0?(open>0?1.9:.4):0;
  });
  return <group>
    <Housing at={[0,.135,.84]} size={[5.77,.238,4.131]} color="#c8d1bb"/>
    {[-1,1].map(side => <group key={side} position={[side*2.15,1.365,-.34]}>
      <Housing size={[1.052,2.237,.185]} at={[0,0,0]} color="#477e8b"/>
      <Cube color="#fceec7" position={[0,-.09,.131]} scale={[1.025,.098,.067]}/>
    </group>)}
    <Housing at={[0,2.551,-.07]} size={[5.38,.182,.687]} color="#204c69"/>
    {[-1,1].map(side=><Cube key={side} kind="metal" color="#759098" position={[side*1.65,1.31,0]} scale={[.16,2.38,.2]} />)}
    <Cube kind="metal" color="#7e989f" position={[0,2.52,0]} scale={[3.46,.18,.27]} />
    <group name="study:units" ref={doors}>{[-1,1].map(side=><group key={side} position={[side*.59,1.33,0]}>
      <Cube kind="glass" color="#aec9ce" scale={[1.16,2.2,.04]} />
      {[-1,1].map(x=><Cube key={x} kind="metal" color="#9ab0b4" position={[x*.58,0,0]} scale={[.035,2.2,.07]} />)}
      <Cube kind="metal" color="#819ca5" position={[0,-1.09,0]} scale={[1.19,.035,.07]} />
      <Cube color="#c1c7b2" position={[0,0,.045]} scale={[1.13,.05,.01]} />
    </group>)}</group>
    <Cube kind="metal" color="#364d58" position={[0,2.64,.19]} scale={[.38,.17,.27]} />
    <mesh ref={led} position={[0,2.63,.34]}><sphereGeometry args={[.079,16,12]} /><meshStandardMaterial color={option===0?'#79b697':'#5c6261'} emissive="#70b893" emissiveIntensity={.2} /></mesh>
    <group ref={person} position={[0,.261,2.65]} rotation-y={Math.PI} scale={1.42}><Person color="#dd7737" /></group>
    <mesh position={[0,.265,.05]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.471,1.507,64,1,Math.PI,Math.PI]} /><meshBasicMaterial color={option===0?'#0878a6':'#878c91'} transparent opacity={.84} /></mesh>
    {[-.8,0,.8].map(x=><LightRay key={x} progress={progress} source={[0,2.63,.33]} target={[x,.3,1.45]} strength={option===0?.25:0} color="#8dc5c8" />)}
    <EffectPath progress={progress} points={[[0,2.64,.2],[-.8,2.59,.2],[-1.62,2.5,.12],[-1.62,1.6,.12]]} color="#a5d39d" strength={option===0?.8:0} enabled={p=>2.65+(distance-2.65)*smooth(p)<1.5} activeAfterStart speed={2} radius={.012} />
    <Readout text="扇形只标记检测范围 · 不代表所有传感器都发出可见光" position={[0,3.1,0]} />
    <Readout text={option===0?'感应器开启：进入近处检测范围，门才会打开':'感应器关闭：走近时门仍然关闭'} position={[0,.34,2.72]} />
  </group>;
}
const technologyScenes:Record<string,ComponentType<ExperimentSceneProps>>={
  'electric-circuit':Circuit,'traffic-light':TrafficLight,'robot-path':RobotPath,'solar-panel':SolarPanel,
  'wind-turbine':WindTurbine,'water-filter':WaterFilter,telegraph:Telegraph,'binary-code':BinaryCode,sensors:Sensors,
};
export default function TechnologyExperiments(props:SceneProps){
  const progress=useExperimentMotion(props),definition=getExperiment(props.lesson)!;
  const Scene=technologyScenes[props.lesson];
  const value=props.demo?definition.targetValue:props.state.experimentValue;
  const option=props.demo?definition.targetOption:props.state.experimentOption;
  return <ExperimentFrame props={props}><InspectObject key={props.lesson} text={definition.fact} position={[0,3.35,0]} radius={2.85}><Scene props={props} progress={progress} value={value} option={option} /></InspectObject></ExperimentFrame>;
}
