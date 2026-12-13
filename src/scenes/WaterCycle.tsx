import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, Object3D, PlaneGeometry } from 'three';
import { Cube, Tree, SceneLabel, useClockStage, useSceneClock, type SceneProps } from './shared';
import { PhysicalMaterial, surfaceTexture } from './materials';
import { SunDisc } from './Astronomy';
import { FocusTarget, damping } from './MathCoreEffects';

function terrainHeight(x: number, z: number) {
  const lakeDistance = Math.sqrt(((x + .65) / 2.1) ** 2 + ((z - .35) / 1.22) ** 2)
    + .073 * Math.sin(3.32 * x + 1.04 * z)
    + .047 * Math.cos(x - 6 * z);
  const shore = Math.max(-.03, Math.min(.28, (lakeDistance - .88) * .5));
  const mountain = Math.exp(-((x - 1.15) ** 2 / 2.4 + (z + 1.45) ** 2 / .42)) * 1.35
    + Math.exp(-((x + 1.25) ** 2 / .9 + (z + 1.7) ** 2 / .24)) * .72;
  const detail = (Math.sin(x * 11 + z * 5) * Math.cos(z * 8) * .035 + Math.sin(x * 27 - z * 19) * .017) * Math.min(1, Math.max(0, lakeDistance - .8));
  return shore + mountain * (.8 + Math.sin(x * 5 + z * 4) * .16) + detail;
}
// Close the terrain at its actual boundary, including the exposed mountainous cut.
function EarthSection() {
  const geometry = useMemo(() => {
    const surface = new BufferGeometry();
    const xyz: number[] = [], colors: number[] = [], indices: number[] = [];
    const edges = [
      [-3.25, 2.3, 3.25, 2.3, 96], [3.25, 2.3, 3.25, -2.3, 68],
      [3.25, -2.3, -3.25, -2.3, 96], [-3.25, -2.3, -3.25, 2.3, 68],
    ];
    const layers = ['#927252','#b18b67','#815d46','#a07858','#958061','#647348'].map(hex => new Color(hex));
    for (const [x1,z1,x2,z2,steps] of edges) {
      for (let i = 0; i <= steps; i++) {
        const x=x1+(x2-x1)*i/steps, z=z1+(z2-z1)*i/steps, height=terrainHeight(x,z);
        const seam = .024 * Math.cos(z * 2 + x * 4);
        const row = [-.34, -.22 + seam, -.17 + seam, -.12 + seam, Math.max(-.099,height-.062), height];
        row.forEach((y, layer) => {
          const shade = layers[layer];
          const at = xyz.length/3;
          xyz.push(x,y,z);
          colors.push(shade.r,shade.g,shade.b);
          if (i && layer) {
            const last = at - row.length;
            indices.push(last - 1,at - 1,at,last - 1,at,last);
          }
        });
      }
    }
    surface.setAttribute('position', new Float32BufferAttribute(xyz,3));
    surface.setAttribute('color', new Float32BufferAttribute(colors,3));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    return surface;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial vertexColors roughness={.96}/>
  </mesh>;
}

function Cumulus({ rain }: { rain: boolean }) {
  return <group>
    {[
      [0,.13,0,.63,.49],[-.53,.05,.05,.48,.34],[.52,.035,.1,.54,.35],
      [.03,.01,.28,.64,.33],[-.11,.05,-.32,.7,.43],[.74,.02,-.1,.37,.24],
      [-.77,-.02,-.2,.41,.28],[.22,.27,-.11,.42,.38],
    ].map(([x,y,z,rx,ry], i) =>
      <mesh key={i} position={[x,y,z]} scale={[rx,ry,rx*.75]}>
        <sphereGeometry args={[1,26,18]} />
        <meshStandardMaterial color={rain?'#7899b6':'#f1faff'} roughness={.94}/>
      </mesh>)}
  </group>;
}

function Landscape() {
  const geometry = useMemo(() => {
    const geo = new PlaneGeometry(6.5, 4.6, 96, 68);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    const colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = terrainHeight(x, z);
      p.setY(i, h);
      const slope = Math.abs(terrainHeight(x + .045, z) - h) + Math.abs(terrainHeight(x, z + .045) - h);
      const color = new Color(h > 1.33 ? '#e7eeea' : h > .76 || slope > .095 ? '#8b9386'
        : h < .145 ? '#d0b389' : h < .25 ? '#98ae65' : '#6f8f52');
      color.multiplyScalar(.9 + Math.sin(x * 23 + z * 12) * .07);
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <group>
    <EarthSection/>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={.96} map={surfaceTexture('ground')}
        bumpMap={surfaceTexture('stone')} bumpScale={.07} />
    </mesh>
    <Cube kind="paint" color="#416966" position={[0, -.34, 0]} scale={[6.65, .085, 4.75]} />
  </group>;
}

// Uncorrelated travel phases keep the falling rain spread under the cloud.
const tracks = Array.from({ length: 42 }, (_, i) => ({
  angle: i * 2.39996,
  phase: ((i + 11) * (i + 37) % 101) / 101,
  radius: .2 + .6 * ((i * 23) % 41) / 41,
}));

export default function WaterCycle(props: SceneProps) {
  const drops = useRef<InstancedMesh>(null), cloud = useRef<Group>(null);
  const splashes = useRef<InstancedMesh>(null);
  const particle = useMemo(()=>new Object3D(),[]);
  const time = useSceneClock(props, 11);
  const waterMap = useMemo(() => {
    const texture = surfaceTexture('water').clone(); texture.needsUpdate = true; return texture;
  }, []);
  useEffect(() => () => waterMap.dispose(), [waterMap]);
  const demoStage = useClockStage(time, 4, 3, props.demo);
  const stage = props.demo ? demoStage : props.state.waterStage;
  useFrame((_,delta) => {
    waterMap.offset.set(time.current * .012, time.current * .007);
    const cloudSize = stage >= 2 ? 1.18 : .72;
    if (cloud.current) {
      const blend = props.paused ? 1 : damping(delta, 5);
      cloud.current.scale.setScalar(cloud.current.scale.x + (cloudSize - cloud.current.scale.x) * blend);
    }
    if (!drops.current || stage === 0) return;
    for (let i = 0; i < drops.current.count; i++) {
      const { angle: lane, phase, radius } = tracks[i];
      const progress = (time.current * (stage === 3 ? .79 : .31) + phase) % 1;
      const sway = Math.sin(lane + progress * 4);
      const fade = .25 + .75 * Math.sin(Math.PI * progress);
      if (stage === 1) {
        // Invisible vapour is represented by small tracers drifting from lake to cloud.
        particle.position.set(-1.35 + 1.9 * progress + .34 * sway, .15 + 2.7 * progress, .4 + .3 * Math.cos(lane) - .65 * progress);
        particle.scale.setScalar(.72 * fade);
      } else if (stage === 2) {
        const radius = 1.4 - .98 * progress;
        particle.position.set(.55 + radius * Math.cos(lane), 2.35 + .53 * progress + .22 * sway, -.3 + radius * .46 * Math.sin(lane));
        particle.scale.setScalar((.38 + progress) * fade);
      } else {
        particle.position.set(.20 + radius * Math.cos(lane) - progress * .22, 2.72 - 2.6 * progress, -.13 + radius * .67 * Math.sin(lane));
        particle.scale.set(.34 * fade, 2.55 * fade, .34 * fade);
      }
      particle.rotation.set(0, 0, 0);
      particle.updateMatrix();
      drops.current.setMatrixAt(i, particle.matrix);
      if (stage === 3 && splashes.current) {
        // The previous drop just landed here when this track wraps back to the cloud.
        const r = progress < .36 ? .22 * progress / .36 : 0;
        particle.position.set(-.02 + radius * Math.cos(lane), .112, -.13 + radius * .67 * Math.sin(lane));
        particle.rotation.x = -Math.PI / 2;
        particle.scale.setScalar(r);
        particle.updateMatrix();
        splashes.current.setMatrixAt(i, particle.matrix);
      }
    }
    drops.current.instanceMatrix.needsUpdate = true;
    if (stage === 3 && splashes.current) splashes.current.instanceMatrix.needsUpdate = true;
  });
  return <group>
    <Landscape />
    <FocusTarget paused={props.paused} enabled={!props.demo} radius={2.12} onActivate={()=>props.onAction?.({type:'water',stage:0})}>
      <mesh position={[-.65, .1, .35]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.58, 1.55, 1]} receiveShadow>
        <circleGeometry args={[1, 128]} />
        <meshPhysicalMaterial color="#0e8ea7" roughness={.26} metalness={.16} clearcoat={.38}
          clearcoatRoughness={.07} envMapIntensity={1.1} bumpMap={waterMap} bumpScale={.045} />
      </mesh>
    </FocusTarget>
    <instancedMesh ref={splashes} args={[undefined, undefined, tracks.length]} visible={stage === 3} raycast={() => null} frustumCulled={false}>
      <ringGeometry args={[.89, 1, 20]} />
      <meshBasicMaterial color="#b4e7e9" transparent opacity={.64} depthWrite={false} />
    </instancedMesh>
    <FocusTarget paused={props.paused} enabled={!props.demo} radius={.5} position={[-2.32, 3.07, -.56]} onActivate={()=>props.onAction?.({type:'water',stage:1})}>
      <SunDisc size={.397}/>
    </FocusTarget>
    <group name="study:profile" ref={cloud} position={[.55,3,-.3]} scale={.85}>
      <FocusTarget paused={props.paused} enabled={!props.demo} radius={.85} onActivate={()=>props.onAction?.({type:'water',stage:stage===2?3:2})}>
        <Cumulus rain={stage === 3} />
      </FocusTarget>
    </group>
    <instancedMesh ref={drops} args={[undefined,undefined,tracks.length]} visible={stage > 0} raycast={()=>null} frustumCulled={false}>
      <sphereGeometry args={[.061,10,8]}/><meshBasicMaterial color={stage===1?'#ffcc74':stage===2?'#edfaff':'#0c87b4'} transparent opacity={.86}/>
    </instancedMesh>
    {[[2.45,.2,.89],[2.53,-1.2,.57],[1.95,1.2,.55],[2.58,1.59,.48],
      [-2.9,.18,.45],[-2.69,-.72,.66],[-2.32,-.84,.48],[-1.81,1.94,.32],
    ].map(([x,z,size],i) => <Tree key={i} position={[x,terrainHeight(x,z)-.055,z]} scale={size}/>)}
    {[[-2.7, .19, .9, .21], [1.75, .2, 1.38, .33], [2.33, .3, -.5, .24], [-1.6, .27, 1.8, .24]].map(([x,y,z,s], i) =>
      <mesh key={i} position={[x,y,z]} rotation={[i*.43,i*.97,.2]} scale={[s,s*.7,s*.86]} castShadow>
        <icosahedronGeometry args={[1, 1]} /><PhysicalMaterial kind="stone" color="#9b9d90" />
      </mesh>)}

    <SceneLabel position={[-.8, -.1, 2.65]}>
      {['小水滴在这里', '蒸发 ↑ 水变成水蒸气', '凝结 · 小水滴聚成云', '降雨 ↓ 水回到地面'][stage]}
    </SceneLabel>
    {stage === 1 && <SceneLabel position={[-2.3, 2, .4]} color="#b9dae5">小点只表示路径 · 水蒸气看不见</SceneLabel>}
  </group>;
}
