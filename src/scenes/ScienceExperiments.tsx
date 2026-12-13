import { SunDisc } from './Astronomy';
import { Glow, Housing, Inscription, Ring } from './LabDetails';
import { useEffect, useMemo, useRef, type ComponentType } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { CylinderGeometry, DirectionalLight, Group, PointLight, ShaderMaterial } from 'three';
import { getExperiment } from '../content/experiments';
import { ExperimentFrame, useExperimentMotion } from './ExperimentFrame';
import Globe from './RealEarth';
import { Ball, Cloud, Cube, Rod, Tree, type SceneProps } from './shared';
import { PhysicalMaterial } from './materials';
import { Board, GlassTank, Readout, Stand, smooth, type ExperimentSceneProps } from './ScienceExperimentsParts';
import { DirectionArrow, EffectPath, InspectObject, LightRay, LongitudinalMedium, MolecularInset, WaveSurface } from './ScienceTechnologyEffects';

// NASA Scientific Visualization Studio, CGI Moon Kit (LROC color).
// Center the near side on our line of sight. In the orbit view, it faces
// Earth while the Sun stays on the +X side of the board.
function LunarSurface({ phase, view = true }: { phase: number; view?: boolean }) {
  const albedo=useTexture(`${import.meta.env.BASE_URL}textures/lroc_color_2k.jpg`);
  const material=useRef<ShaderMaterial>(null);
  useEffect(()=>{if(material.current)material.current.uniforms.phase.value=phase;},[phase]);
  return <mesh>
    <sphereGeometry args={[1,96,64]}/>
    <shaderMaterial ref={material} uniforms={{
      phase:{value:phase}, fromEarth:{value:view ? 1 : 0}, albedo:{value:albedo}
    }}
      vertexShader={`
        varying vec3 eyeN,worldN;
        void main(){
          eyeN=normalize(normalMatrix*normal);
          worldN=normalize(mat3(modelMatrix)*normal);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`}
      fragmentShader={`
        uniform float phase,fromEarth;
        uniform sampler2D albedo;
        varying vec3 eyeN,worldN;
        void main(){
          vec3 front=normalize(vec3(-cos(phase),0.,sin(phase)));
          vec3 right=cross(vec3(0.,1.,0.),front);
          vec3 w=normalize(worldN);
          vec3 n=normalize(eyeN);
          vec3 face=fromEarth>.5 ? n : vec3(dot(w,right),w.y,dot(w,front));
          vec2 uv=vec2(.5+atan(face.x,face.z)/6.2831853,.5+asin(clamp(face.y,-1.,1.))/3.14159265);
          vec3 reflectance=pow(texture2D(albedo,uv).rgb,vec3(2.2));
          vec3 sun=vec3(sin(phase),0.,-cos(phase));
          float mu=fromEarth>.5 ? dot(n,sun) : w.x;
          float rim=smoothstep(-.003,.018,mu);
          float direct=pow(max(0.,mu),.38)*rim;
          vec3 surface=mix(vec3(dot(reflectance,vec3(.2126,.7152,.0722))),reflectance,.66);
          gl_FragColor=vec4(surface*(vec3(.036,.048,.067)+direct*vec3(.95,.94,.92)),1.);
        }`}
    />
  </mesh>;
}
function MoonPhases({ props, value, option, progress }: ExperimentSceneProps) {
  const orbitalMoon = useRef<Group>(null), phaseMaterial = useRef<Group>(null);
  const target = value * Math.PI / 4;
  useFrame(() => {
    const phase = target - ((props.state.experimentRun > 0 || props.demo) ? (1-progress.current)*Math.PI/4 : 0);
    if (orbitalMoon.current) orbitalMoon.current.position.set(Math.cos(phase)*2.05,1.25,-Math.sin(phase)*2.05);
    const mesh = (phaseMaterial.current ?? orbitalMoon.current)?.children[0];
    if (mesh && 'material' in mesh) (mesh.material as ShaderMaterial).uniforms.phase.value = phase;
  });
  return <group>
    {option === 0 ? <>
      <Stand x={.42} height={.22} />
      <group name="lunar-disc" position={[.42,1.62,0]} scale={1.37} ref={phaseMaterial}><LunarSurface phase={target} /></group>
      <group position={[-2.15,1.02,0]} scale={.47}><Globe small /></group>
      <Readout text="月球放大观察 · 亮面由阳光照亮" position={[0,.3,1.8]} />
    </> : <>
      <group position={[0,1.25,0]} scale={.53}><Globe small /></group>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,1.24,0]}><ringGeometry args={[2.026,2.061,96]} /><meshBasicMaterial color="#b5bfc1" /></mesh>
      <group name="study:path" ref={orbitalMoon} position={[Math.cos(target)*2.05,1.25,-Math.sin(target)*2.05]} scale={.35}><LunarSurface phase={target} view={false} /></group>
      <group position={[2.94,1.25,0]}><SunDisc size={.36}/></group>
      {[0,1,2].map(i => <Cube key={i} color="#d7b663" position={[2.15-i*.27,1.25,-.68]} scale={[.15,.018,.018]} />)}
      {[-.4, 0, .4].map(z => <EffectPath key={z} progress={progress} points={[[2.3,1.25,z],[1.3,1.25,z],[-2.1,1.25,z]]} color="#dcb863" strength={.45} radius={.009} speed={2} />)}
      {Array.from({length:8},(_,i)=>{
        const theta = i * Math.PI / 4;
        return <mesh key={i} position={[2.05*Math.cos(theta),1.24,-2.05*Math.sin(theta)]}>
          <sphereGeometry args={[.062,12,8]}/><meshBasicMaterial color={i===value%8?'#ffd577':'#4d90ac'}/>
        </mesh>;
      })}
      <Readout text="太阳始终照亮月球的一半 · 不是地球的影子" position={[0,.25,2.05]} />
    </>}
    <Readout text={['新月','渐盈的月牙','上弦月','盈凸月','满月','亏凸月','下弦月','渐亏的月牙','新月'][value]} position={[0,3.03,0]} />
  </group>;
}
function SolarSystem({ value, option, progress }: ExperimentSceneProps) {
  const orbit = useRef<Group>(null);
  useFrame(() => { orbit.current?.children.forEach((child,i) => {
    const a = [-.8,1,2.2][i] + progress.current*value*Math.PI*2*[1,.53,.084][i];
    child.position.set(Math.cos(a)*[1.25,1.95,2.73][i],.85,Math.sin(a)*[1.25,1.95,2.73][i]);
    child.rotation.y = progress.current*value*4;
  }); });
  return <group>
    <group position={[0,.85,0]}><SunDisc size={.51}/></group>
    {[1.25,1.95,2.73].map((r,i) => <mesh key={r} rotation={[-Math.PI/2,0,0]} position={[0,.82,0]}><ringGeometry args={[r-.018,r+.018,100]} /><meshBasicMaterial color={i===option?'#ffd070':'#7294b5'} /></mesh>)}
    {[1.25,1.95,2.73].map((r,i) => <EffectPath key={r} progress={progress} closed points={Array.from({length:33},(_,n)=>[Math.cos(n/33*Math.PI*2)*r,.84,Math.sin(n/33*Math.PI*2)*r])} color={['#7ec5d7','#d18a69','#d4c096'][i]} strength={i===option?.8:.24} speed={value*[1,.53,.084][i]} radius={.012} />)}
    <group name="study:units" ref={orbit}>
      <group scale={option===0?.26:.19}><Globe small /></group>
      <group><Ball kind="stone" color="#ad6750" scale={option===1?.28:.19} /></group>
      <group>
        <mesh castShadow><sphereGeometry args={[option===2?.49:.38,48,32]} />
          <meshStandardMaterial color="#cbb89a" roughness={.88} customProgramCacheKey={()=>'jupiter-bands-v1'} onBeforeCompile={shader=>{
            shader.vertexShader='varying vec3 planetSurface;\n'+shader.vertexShader;
            shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplanetSurface=position;');
            shader.fragmentShader='varying vec3 planetSurface;\n'+shader.fragmentShader;
            shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat belt=.5+.5*sin(planetSurface.y*67.+sin(planetSurface.x*23.)*.2);diffuseColor.rgb*=mix(vec3(.65,.51,.4),vec3(1.,.98,.88),smoothstep(.25,.8,belt));');
          }} />
        </mesh>
      </group>
    </group>
    <Readout text={`观察${['地球','火星','木星'][option]} · 行星大小、轨道和时间均为压缩示意`} />
  </group>;
}
function MagnetBar({ reverse = false, progress, strength }: { reverse?: boolean; progress: ExperimentSceneProps['progress']; strength: number }) {
  return <group>
    <Cube kind="metal" color="#939fa4" scale={[1.3,.45,.52]} />
    {[-1,1].map(side => { const north = reverse ? side<0 : side>0; return <group key={side} position={[side*.35,0,0]}>
      <Inscription text={north?'N':'S'} at={[0,0,.273]} width={.4} height={.38} ink="#ffffff"/>
      <Inscription text={north?'N':'S'} at={[0,.24,0]} width={.4} height={.38} ink="#ffffff" floor/>
      <Cube kind="paint" color={north?'#da463b':'#236cb3'} scale={[.6,.47,.54]} />
      <Readout text={north?'N':'S'} position={[0,.36,0]} />
    </group>; })}
    {[-1,1].flatMap(side=>[.65,1].map(height=><EffectPath key={`${side}-${height}`} progress={progress} points={[[reverse?-.55:.55,.02,0],[reverse?-.76:.76,.13,side*.34],[0,height*.22,side*height],[reverse?.76:-.76,.13,side*.34],[reverse?.55:-.55,.02,0]]} color="#9bc9cf" strength={strength} radius={.013} speed={0} />))}
  </group>;
}
function Magnetism({ value, option, progress }: ExperimentSceneProps) {
  const bars = useRef<Group>(null), distance=.75+value*.14;
  useFrame(() => { if (!bars.current) return;
    const motion=option===1 ? -Math.min(Math.max(0,distance-.68),smooth(progress.current)*.6/(distance*distance)) : smooth(progress.current)*.6/(1+value*.2);
    bars.current.children[0].position.x=-distance-motion;
    bars.current.children[1].position.x=distance+motion;
  });
  return <group><Board width={5.7} depth={1.9} />
    <Housing size={[5.48,.06,1.52]} at={[0,.265,0]} color="#244d62"/>
    {[-2.53,2.53].map(x => <Housing key={x} at={[x,.43,0]} size={[.12,.38,.98]} color="#8aadaf"/>)}
    {Array.from({length:17},(_,i)=><Cube key={i} position={[(i-8)*.285,.299,.61]} scale={[.025,.007,i%4===0?.25:.11]} color="#fbecd6"/>)}
    {[-.35,.35].map(z => <Rod key={z} kind="metal" color="#75858a" position={[0,.43,z]} rotation={[0,0,Math.PI/2]} scale={[.026,5.4,.026]} />)}
    <group ref={bars} position={[0,.75,0]}><group name="study:path" position={[-distance,0,0]}><MagnetBar progress={progress} strength={.3+.65/(distance*distance)} /></group><group name="study:path" position={[distance,0,0]}><MagnetBar progress={progress} strength={.3+.65/(distance*distance)} reverse={option===0} /></group></group>
    <Readout text="浅蓝线：单磁铁周围的磁场示意（非定量）" position={[0,2.35,0]} />
    <Readout text={option===0?'N 对 N：同名磁极相斥':'N 对 S：异名磁极相吸'} position={[0,1.85,0]} />
    <Readout text="轨道上的磁铁可以移动 · 距离越近，作用越明显" />
  </group>;
}
function Floating({ value, option, progress }: ExperimentSceneProps) {
  const blocks=useRef<Group>(null);
  useFrame(()=>{blocks.current?.children.forEach((b,i)=>{
    const target=[1.01,.49,1.17][option], p=Math.min(1,progress.current*1.8);
    b.position.y=2.2+(target-2.2)*smooth(p)+(option!==1&&p>.7?Math.sin((progress.current-.4)*15+i)*.04*(1-progress.current):0);
  });});
  return <group><GlassTank />
    <Housing at={[0,.035,0]} size={[4.85,.22,2.55]} color="#225a70"/>
    {[-2.15,2.15].map(x => <group key={x}>
      <Rod kind="metal" color="#4f7182" position={[x,1,1.05]} scale={[.045,1.55,.045]}/>
      {Array.from({length:7},(_,i) => <Cube key={i} position={[x>0?x-.1:x+.1,.45+i*.15,1.08]} color="#104b6a" scale={[i===4?.4:.21,.025,.02]}/>)}
    </group>)}
    <Cube position={[0,1.05,1.068]} scale={[4.32,.022,.018]} color="#168997"/>
    <mesh position={[0,.67,0]}><boxGeometry args={[4.32,.76,2.03]} /><meshPhysicalMaterial color="#598c9e" transparent opacity={.34} roughness={.15} metalness={.1} depthWrite={false} /></mesh>
    <mesh position={[0,1.05,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[4.3,2.01]} /><meshPhysicalMaterial color="#7cabba" transparent opacity={.31} roughness={.09} metalness={.28} clearcoat={1} depthWrite={false} /></mesh>
    {Array.from({length:value},(_,i)=><WaveSurface key={i} progress={progress} position={[(i-(value-1)/2)*.78,1.058,0]} size={[1.45,1.45]} strength={option===1?1:.6} />)}
    <group ref={blocks}>{Array.from({length:value},(_,i)=><group key={i} position={[(i-(value-1)/2)*.78,2.2,0]}>
      <Cube name="study:path" kind={option===1?'metal':'wood'} color={['#d57d36','#5b758e','#dfb974'][option]} scale={[.59,.4,.59]} />
    </group>)}</group>
    <DirectionArrow position={[2.65,.58,0]} color="#87c4cd" length={option===1?.43:.65} />
    <DirectionArrow position={[2.9,1.63,0]} color="#d7a67d" length={.65} up={false} />
    <Readout text="蓝：浮力 · 橙：重力（受力示意）" position={[0,3,0]} />
    <Readout text={`${['木块：浮在水面','钢块：沉入水底','软木：浮在水面，露出更多'][option]} · 同样大小，不同材料`} />
  </group>;
}
function PlantGrowth({ value, option, progress }: ExperimentSceneProps) {
  const plant = useRef<Group>(null);
  const leaves = useRef<Group>(null);
  useFrame(() => {
    const elapsed = value * smooth(progress.current);
    const hydrated = option !== 1;
    const light = option !== 2;
    const height = hydrated ? .27 + .127 * elapsed : .042;
    if (plant.current) {
      plant.current.scale.set(height, light ? height : height * 1.107, height);
      plant.current.rotation.z = light ? 0 : .16;
    }
    leaves.current?.children.forEach((leaf, index) => {
      const age = elapsed - index * 1.31;
      const size = hydrated ? smooth(Math.min(1, Math.max(0,(age + .886) / 1.82))) : 0;
      leaf.visible = size > .019;
      leaf.scale.setScalar(size * (light ? 1 : .562));
      leaf.rotation.z = (1-size)*.87 + (light ? 0 : .36);
    });
  });
  return <group>
    <Rod kind="paint" color="#497f75" position={[0,.025,0]} scale={[1.19,.14,1.19]}/>
    <Ring at={[0,.098,0]} radius={1.09} color="#f1c87a" thickness={.041}/>
    <Rod kind="stone" color="#bd6345" position={[0,.84,0]} scale={[.815,.126,.815]}/>
    <Rod kind="ground" color="#432c1b" position={[0,.9,0]} scale={[.724,.05,.724]}/>
    <Housing size={[.13,3.38,.14]} at={[-1.51,1.64,-.26]} color="#496957"/>
    {Array.from({length:9},(_,i) => <Cube key={i} position={[-1.38,.86+i*.275,-.25]} scale={[i%2?.18:.32,.031,.036]} color="#679675"/>)}
    <mesh position={[0,.48,0]} castShadow><cylinderGeometry args={[.75,.54,.8,48,1,true]} /><PhysicalMaterial kind="stone" color="#8e5e44" /></mesh>
    <Rod kind="ground" color="#322c22" position={[0,.8,0]} scale={[.7,.05,.7]} />
    <Ball kind="wood" color="#7e6840" position={[0,.94,0]} scale={[.125,.12,.1]} />
    <group name="study:level" ref={plant} position={[0,.92,0]}>
      <Rod kind="ground" color={option===2?'#b4b07d':'#50723c'} position={[0,.85,0]} scale={[.05,1.7,.05]} />
      <group ref={leaves}>
        {[.36,.543,.821,1.046,1.293,1.499].map((y,i) =>
          <group key={y} position={[0,y,0]} rotation-y={i*2.545}>
            <Rod kind="ground" color="#6c923f" rotation-z={-.851} position={[.158,.078,0]} scale={[.019,.385,.019]} />
            <Ball kind="paint" color={option===2?'#c5c58a':i%2?'#438944':'#65a849'}
              position={[.473,.17,0]} rotation={[0,.2,.37]} scale={[.475,.053,.212]} />
            <Rod color={option===2?'#ddd197':'#adc865'} position={[.488,.219,0]}
              rotation-z={-1.20} scale={[.009,.68,.009]}/>
          </group>)}
      </group>
      <Ball kind="ground" color={option===2?'#b1b17f':'#558849'} position={[0,1.75,0]} scale={[.08,.17,.07]} />
    </group>
    <Stand x={2} height={2.7} />
    <mesh position={[2,3.19,0]}><cylinderGeometry args={[.18,.5,.38,36,1,true]}/><PhysicalMaterial kind="paint" color="#e59d46"/></mesh>
    {option!==2 && <Glow at={[2,2.9,0]} color="#ffc15a" width={1.24} strength={.73}/>}
    <mesh position={[2,2.9,0]}><sphereGeometry args={[.22,24,20]} /><meshStandardMaterial color={option===2?'#54616a':'#f3d197'} emissive={option===2?'#000':'#e6a942'} emissiveIntensity={.55} /></mesh>
    <EffectPath progress={progress} points={[[1.8,2.8,0],[1.05,2.45,.1],[.35,1.9,0]]} color="#ead08e" strength={option===2?0:.7} speed={value*.4} />
    <EffectPath progress={progress} points={[[-1.05,1,.15],[-.62,.88,.1],[0,.83,0],[0,1.5,0]]} color="#83c7df" strength={option===1?0:.7} speed={value*.4} />
    <Readout text="黄：光照 · 蓝：水分 · 生长时间被加快" position={[0,3.15,0]} />
    <Readout text={['水和光充足：幼苗逐渐展开绿叶','缺水：种子很难开始正常生长','缺光：幼苗细长、叶片苍白'][option]} />
  </group>;
}
function SoundWaves({ value, option, progress }: ExperimentSceneProps) {
  const string=useMemo(()=>{
    const geometry=new CylinderGeometry(.026,.026,4,9,60,true);
    geometry.rotateZ(Math.PI/2);
    const attr=geometry.getAttribute('position');
    return {geometry,rest:Float32Array.from({length:attr.count},(_,i)=>attr.getY(i))};
  },[]);
  useEffect(()=>()=>string.geometry.dispose(),[string]);
  const rings=useRef<Group>(null),marker=useRef<Group>(null);
  useFrame(()=>{
    const p=progress.current,active=p>0&&p<1;
    const amplitude=option===0?.061:.172;
    const displacement=active?Math.sin(p*(value+1)*Math.PI*6)*amplitude*(1-p*.55):0;
    const positions=string.geometry.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      const u=(positions.getX(i)+2)/4;
      positions.setY(i,string.rest[i]+Math.sin(u*Math.PI)*displacement);
    }
    positions.needsUpdate=true;
    if(marker.current)marker.current.position.y=.882+displacement;
    rings.current?.children.forEach((r,i)=>{const cycle=(p*2+i/5)%1;r.scale.setScalar(.25+cycle*1.9);r.visible=active;r.position.z=-cycle*.5;});
  });
  return <group><Board width={4.65} depth={1.6} />
    <Cube kind="wood" color="#6f4e32" position={[0,.4,0]} scale={[4.3,.37,1.24]} />
    <mesh position={[0,.593,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.28,.32,48]} /><PhysicalMaterial kind="metal" color="#645c49" /></mesh>
    {[-2,2].map(x=><Cube key={x} kind="metal" color="#a6afb0" position={[x,.741,0]} scale={[.12,.316,.9]} />)}
    <Rod kind="paint" color="#442919" position={[0,.599,0]} scale={[.28,.013,.28]}/>
    <Housing size={[5.05,1.44,.18]} at={[0,1.73,-.71]} color="#14364c"/>
    {[-2.33,2.33].map(x=><Rod key={x} kind="metal" color="#50717f" position={[x,1.06,-.65]} scale={[.057,2.17,.057]}/>)}
    <mesh geometry={string.geometry} position-y={.882}><meshBasicMaterial color="#ffe781" toneMapped={false}/></mesh>
    <group ref={marker} position-y={.882}><Ball color="#fa582b" scale={.088}/></group>
    <group position-y={.21}><LongitudinalMedium progress={progress} frequency={value+1} amplitude={option===0?.035:.105} /></group>
    <group name="study:units" ref={rings} position={[0,2.115,-.3]}>{Array.from({length:5},(_,i)=><mesh key={i}><torusGeometry args={[.45,.016,6,64]} /><meshBasicMaterial color="#4ba6bb" transparent opacity={.57} /></mesh>)}</group>
    <Readout text={`${option===0?'小振幅':'大振幅'} · 振动速度 ${value} · 波纹只作可视化示意`} />
    <Readout text="空气粒子来回振动 · 波向外传播（放大示意）" position={[0,2.9,0]} />
  </group>;
}
/** Project the actual footprint at each height of the specimen from the point light.
 * A small penumbra keeps the cast shadow clear under the gallery's fill light. */
const shadowDesk = .222;
const lampX = -2.49;
const figureX = -.88;
const lowLamp = 1.83;
const highLamp = 3.37;

// Both the marker and the silhouette use the same clearance above the desk.
// The lowest setting must still cast the whole tree onto the measuring board.
function CastShadow({lamp,option}:{lamp: React.RefObject<Group|null>; option:number}) {
  const marker=useRef<Group>(null), projection=useRef<ShaderMaterial>(null);
  const height=option===0?.90:option===1?.80:1.455*.72;
  const radius=option===0?.28:option===1?.35:0;
  const uniforms = useMemo(() => ({
    clearance:{value:lowLamp-shadowDesk}, shape:{value:option}, figureHeight:{value:height},
    sourceX:{value:lampX}, origin:{value:figureX},
  }), [height,option]);
  useFrame(() => {
    if(!lamp.current) return;
    const clearance=lamp.current.position.y-shadowDesk;
    // Fibre preserves a ShaderMaterial's own uniforms across prop updates.
    // Write into the live material after each lamp/shape change.
    if(projection.current) projection.current.uniforms.clearance.value=clearance;
    if(marker.current)marker.current.position.x=lampX+(figureX+radius-lampX)*clearance/(clearance-height);
  });
  return <>
    <mesh position={[0,shadowDesk,0]} rotation-x={-Math.PI/2} raycast={() => null}>
      <planeGeometry args={[5.95,3.33]}/>
      <shaderMaterial ref={projection} uniforms={uniforms} transparent depthWrite={false} toneMapped={false}
        vertexShader={`varying vec2 floorPoint;
          void main(){floorPoint=vec2(position.x,-position.y);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 floorPoint;
          uniform float clearance,figureHeight,sourceX,origin;
          uniform int shape;
          // Convex hull of two circles projected onto the board. A continuous
          // cone keeps the tree tip solid even at the lowest source setting.
          float shadowHull(float h0,float r0,float h1,float r1){
            float k0=clearance/(clearance-h0),k1=clearance/(clearance-h1);
            vec2 v=floorPoint-vec2(sourceX+(origin-sourceX)*k0,0.);
            float span=(origin-sourceX)*(k1-k0);
            float slope=(r1*k1-r0*k0)/span;
            float u=clamp((v.x+slope*abs(v.y)/sqrt(max(.001,1.-slope*slope)))/span,0.,1.);
            return length(v-vec2(span*u,0.))-mix(r0*k0,r1*k1,u);
          }
          void main(){
            float d=shadowHull(0.,.28,figureHeight,.28);
            if(shape==1){
              float k=clearance/(clearance-figureHeight);
              float span=(origin-sourceX)*(k-1.);
              float x=floorPoint.x-origin;
              float r=mix(.35,.35*k,clamp((x+.35)/(span-.35*(k-1.)),0.,1.));
              d=max(max(-x-.35,x-span-.35*k),abs(floorPoint.y)-r);
            }
            if(shape==2){
              d=min(shadowHull(0.,.034,.835,.034),
                    shadowHull(.112,.259,figureHeight,.003));
            }
          gl_FragColor=vec4(.026,.052,.087,.77*(1.-smoothstep(-.011,.022,d)));
          }`}/>
    </mesh>
    <group ref={marker}>
      <Cube color="#ae4126" position={[0,.232,.674]} scale={[.022,.01,1.305]} />
      <mesh position={[0,.237,1.356]}>
        <sphereGeometry args={[.073,16,12]}/><meshStandardMaterial color="#f05622"/>
      </mesh>
    </group>
  </>;
}
function Shadows({ props, value, option, progress }: ExperimentSceneProps) {
  const lamp=useRef<Group>(null),light=useRef<PointLight>(null),stand=useRef<Group>(null);
  const height=lowLamp+(value-1)*(highLamp-lowLamp)/7;
  const running=props.state.experimentRun>0||props.demo;
  const initial=running?(value===1?highLamp:lowLamp):height;
  const scene=useThree(state=>state.scene);
  useEffect(()=>{
    // The gallery key light would create a second, conflicting shadow.
    const saved:{light:DirectionalLight;cast:boolean}[]=[];
    scene.traverse(object=>{if(object instanceof DirectionalLight){saved.push({light:object,cast:object.castShadow});object.castShadow=false;}});
    return ()=>{for(const entry of saved)entry.light.castShadow=entry.cast;};
  },[scene]);
  useFrame(()=>{
    const y=initial+(height-initial)*smooth(progress.current);
    if(lamp.current)lamp.current.position.y=y;
    if(light.current)light.current.position.y=y;
    if(stand.current){stand.current.position.y=y/2;stand.current.scale.y=y;}
  },-.5);
  return <group>
    <Cube kind="paint" color="#ebdfbf" position={[0,.15,0]} scale={[6.02,.13,3.4]} />
    <Cube color="#64778a" position={[.94,.222,1.282]} scale={[3.74,.01,.025]} />
    {Array.from({length:19},(_,i)=><Cube key={i} position={[figureX+i*.2,.222,1.399]} scale={[.027,.012,i%2?.155:.29]} color="#445b73"/>)}
    <Rod kind="metal" color="#71858f" position={[lampX,.25,0]} scale={[.3,.1,.3]} />
    <group ref={stand} position={[lampX,height/2,0]} scale={[1,height,1]}><Rod kind="metal" color="#99a6a9" scale={[.025,1,.025]} /></group>
    <group name="study:path" ref={lamp} position={[lampX,height,0]}><Ball kind="paint" color="#ffe586" scale={.21} /><Glow at={[0,0,0]} color="#ffad4b" width={1.08}/><Rod kind="metal" color="#71858b" scale={[.24,.08,.24]} position={[0,.2,0]} /></group>
    <CastShadow lamp={lamp} option={option}/>
    <pointLight ref={light} position={[lampX,height,0]} intensity={11} color="#ffe4b1" decay={2} distance={8} castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.002} />
    {[-.19,.19].map(z=><LightRay key={z} progress={progress} source={[lampX,height,0]} initialSource={[lampX,initial,0]} target={[figureX-.18,.66,z]} color="#efd797" strength={.3} />)}
    {option===0?<Rod kind="wood" color="#7f7254" position={[figureX,shadowDesk+.45,0]} scale={[.28,.9,.28]} />:option===1?<Cube kind="stone" color="#858d8e" position={[figureX,shadowDesk+.4,0]} scale={[.7,.8,.7]} />:<Tree position={[figureX,shadowDesk,0]} scale={.72} />}
    <Readout text="看红色记号，光源越低，影子通常越长" />
  </group>;
}
function WaterStates({ props, value, option, progress }: ExperimentSceneProps) {
  const ice=useRef<Group>(null),water=useRef<Group>(null),mist=useRef<Group>(null),gauge=useRef<Group>(null);
  const target=option===0?value:6-value;
  useFrame(()=>{const running=props.state.experimentRun>0||props.demo;
    const heat=running?(option===0?0:6)+(target-(option===0?0:6))*smooth(progress.current):target;
    if(ice.current){ice.current.visible=heat<3;ice.current.scale.setScalar(Math.max(.01,1-heat/3));ice.current.position.y=.855+heat*.15;}
    if(water.current){water.current.scale.y=Math.max(.03,Math.min(1,heat/2.8))*(1-Math.max(0,heat-4)*.15);water.current.position.y=.644;}
    if(mist.current){mist.current.visible=heat>4;mist.current.scale.setScalar(.35+(heat-4)*.17);mist.current.position.y=2.48+Math.sin(progress.current*9)*.04;}
    if(gauge.current){gauge.current.scale.y=.08+heat*.21;gauge.current.position.y=.65+gauge.current.scale.y/2;}
  });
  return <group>
    <Cube kind="metal" color="#65747a" position={[0,.33,0]} scale={[1.8,.4,1.6]} />
    <Rod kind="metal" color={option===0?'#97694e':'#60838f'} position={[0,.57,0]} scale={[.73,.08,.73]} />
    {Array.from({length:5},(_,i)=><Cube key={i} color="#366c89" position={[.014,.82+i*.245,.719]} scale={[i%2?.12:.26,.021,.012]}/>)}
    <mesh position={[0,1.37,0]}><cylinderGeometry args={[.7,.7,1.5,48,1,true]} /><PhysicalMaterial kind="glass" color="#bbd6da" /></mesh>
    <group ref={water} position={[0,.644,0]}><mesh position={[0,.424,0]}><cylinderGeometry args={[.65,.65,.85,48]} /><meshPhysicalMaterial color="#2185b9" transparent opacity={.71} roughness={.1} metalness={.05} clearcoat={.9} depthWrite={false} /></mesh></group>
    <group ref={ice} position={[0,1.12,0]}>{[-1,1].flatMap(x=>[-1,1].map(z=><Cube key={`${x}${z}`} kind="paint" color="#addef2" position={[x*.2,0,z*.2]} rotation={[0,x*z*.12,0]} scale={[.34,.4,.34]} />))}</group>
    <group ref={mist} position={[0,2.5,0]}><Cloud scale={.55} /></group>
    <MolecularInset progress={progress} target={target} cooling={option===1} running={props.state.experimentRun>0||Boolean(props.demo)} />
    <EffectPath progress={progress} points={option===0?[[0,.55,.8],[0,1.1,.75],[0,1.72,.7]]:[[0,1.72,.7],[0,1.1,.75],[0,.55,.8]]} color={option===0?'#dc9d6a':'#7bbed6'} strength={Math.abs(target-(option===0?0:6))/6} speed={2.5} radius={.024} />
    <Housing at={[-1.65,1.3,-.77]} size={[1.56,1.62,.101]} color="#1b496a" />
    <Housing at={[-1.65,.256,0]} size={[1.58,.102,1.54]} color="#49748c"/>
    <Stand x={1.4} height={2.15} />

    <Housing at={[1.4,1.41,-.13]} size={[.6,1.98,.13]} color="#ddd8c3"/>
    {Array.from({length:7},(_,i)=><Cube key={i} color="#4a6680" position={[1.58,.73+i*.21,.013]} scale={[.17,.023,.035]} />)}
    <Ring at={[0,2.12,0]} radius={.716} thickness={.044} color="#5caebe"/>
    <Ring at={[0,.62,0]} radius={.71} thickness={.035} color="#558e99"/>
    <Cube kind="glass" color="#cad7dd" position={[1.4,1.4,0]} scale={[.15,1.7,.12]} />
    <group name="study:level" ref={gauge} position={[1.4,.8,.09]}><Cube color={option===0?'#c27749':'#548cad'} scale={[.115,1,.052]} /></group>
    <Readout text={`${target<2?'冰':target<5?'液态水':'沸水与水蒸气'} · 白雾是小水滴，水蒸气本身看不见`} />
  </group>;
}
const scienceScenes: Record<string,ComponentType<ExperimentSceneProps>>={
  'moon-phases':MoonPhases,'solar-system':SolarSystem,magnetism:Magnetism,floating:Floating,
  'plant-growth':PlantGrowth,'sound-waves':SoundWaves,shadows:Shadows,'states-of-water':WaterStates,
};
export default function ScienceExperiments(props:SceneProps){
  const progress=useExperimentMotion(props), definition=getExperiment(props.lesson)!;
  const Scene=scienceScenes[props.lesson];
  const value=props.demo?definition.targetValue:props.state.experimentValue;
  const option=props.demo?definition.targetOption:props.state.experimentOption;
  return <ExperimentFrame props={props}><InspectObject key={props.lesson} text={definition.fact} position={[0,3.35,0]} radius={2.85}><Scene props={props} progress={progress} value={value} option={option} /></InspectObject></ExperimentFrame>;
}
