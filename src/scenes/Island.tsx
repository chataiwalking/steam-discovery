import { useEffect, useMemo, useRef, useState } from "react";
import { SceneHtml as Html } from "../components/SceneHtml";
import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, PlaneGeometry, type Group } from "three";
import type { LessonId } from "../types";
import { Globe, ToyCar, BridgeModel, Lamp, ShapeToy } from "./toyModels";
import { PhysicalMaterial } from "./materials";
import { Ball, Cube, Gear, Rod, useSceneClock, type SceneProps } from "./shared";
import { GearMarker, HoverAura, LiftOnHover, WaterRipples } from './MathCoreEffects';

const trayColors = ["#5683da", "#22aaa8", "#e9a12a", "#f47a54", "#dc6596", "#8663c7"];
const rounded = { radius: .16, smoothness: 3 };

function DisplayTray({ index, active }: { index:number; active:boolean }) {
  const color=trayColors[index-1];
  return <>
    <RoundedBox {...rounded} args={[2.76, .41, 2.6]} position={[0,-.075,0]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={.45} />
    </RoundedBox>
    <RoundedBox radius={.11} smoothness={3} args={[2.66,.22,2.49]} position={[0,.08,0]} receiveShadow>
      <meshStandardMaterial color={active ? "#fff3c7" : "#fffdf1"} roughness={.68} />
    </RoundedBox>
    {[-.92, .92].map(x=><mesh key={x} position={[x,.19,1.03]}>
      <cylinderGeometry args={[.045,.045,.02,12]} />
      <meshStandardMaterial color={color} metalness={.12} />
    </mesh>)}
  </>;
}

function Stop({ position, title, index, id, children, props }: {
  position: [number, number, number]; title: string; index: number;
  id: LessonId; children: React.ReactNode; props: SceneProps;
}) {
  const [hovered, setHovered] = useState(false);
  const invalidate=useThree(state=>state.invalidate);
  return (
    <group position={position}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); props.onPreview?.(id); document.body.style.cursor = "pointer"; invalidate(); }}
      onPointerOut={() => { setHovered(false); props.onPreview?.(null); document.body.style.cursor = ""; invalidate(); }}
      onClick={e => { e.stopPropagation(); document.body.style.cursor = ""; invalidate(); props.onSelect?.(id); }}>
      <DisplayTray index={index} active={hovered} />
      <HoverAura active={hovered} radius={1.24} paused={props.paused}/>
      <LiftOnHover hovered={hovered} paused={props.paused}>{children}</LiftOnHover>
      <Html center position={index < 4 ? [-1.07, .4, -.68] : [0, .05, 1.33]} zIndexRange={[10, 0]} style={{ pointerEvents: "auto" }}>
        <button type="button" className="island-pin" aria-label={`探索${title}`} aria-describedby="island-preview-caption"
          onPointerEnter={() => props.onPreview?.(id)} onPointerLeave={() => props.onPreview?.(null)}
          onFocus={() => props.onPreview?.(id)} onBlur={() => props.onPreview?.(null)}
          onClick={e => { e.stopPropagation(); props.onSelect?.(id); }}
          data-active={hovered || undefined}>
          <span className="island-pin-number" style={{ backgroundColor: trayColors[index-1] }}>{index}</span>
        </button>
      </Html>
    </group>
  );
}

function Watershed({props}:{props:SceneProps}) {
  const drops=useRef<Group>(null),time=useSceneClock(props);
  useFrame(()=>{drops.current?.children.forEach((drop,index)=>{drop.position.y=.23+(1-(time.current*.55+index/3)%1)*.85;});});
  const terrain = useMemo(() => {
    const geometry = new PlaneGeometry(1.78, 1.48, 28, 24);
    geometry.rotateX(-Math.PI / 2);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), z = vertices.getZ(i);
      const mountain = Math.exp(-((x + 0.32) ** 2 * 5 + (z + 0.31) ** 2 * 9)) * 0.88;
      const ridge = Math.exp(-((x - 0.38) ** 2 * 11 + (z + 0.42) ** 2 * 12)) * 0.57;
      vertices.setY(i, Math.max(0.016, mountain + ridge + Math.sin(x * 31 + z * 23) * 0.022));
    }
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => terrain.dispose(), [terrain]);
  return (
    <group position={[0, 0.24, 0]}>
      <Cube kind="wood" color="#8e7658" position={[0, 0.02, 0]} scale={[1.91, 0.13, 1.6]} />
      <mesh geometry={terrain} position={[0, 0.1, 0]} receiveShadow castShadow><PhysicalMaterial kind="ground" color="#777d63" /></mesh>
      <Cube kind="water" color="#548793" position={[0, 0.16, 0.21]} scale={[1.75, 0.05, 1.1]} />
      <WaterRipples props={props} position={[0,.189,.21]} scale={[.86,.53,1]} rain/>
      {[-0.94, 0.94].map(x => <Cube key={x} kind="glass" color="#c8dbde" position={[x, 0.31, 0]} scale={[0.025, 0.5, 1.6]} />)}
      <Cube kind="glass" color="#c8dbde" position={[0, 0.3, 0.79]} scale={[1.9, 0.49, 0.025]} />
      <Cube kind="metal" color="#798b90" position={[0, 1.48, -0.6]} scale={[1.93, 0.05, 0.05]} />
      {[-0.94, 0.94].map(x => <Cube key={x} kind="metal" color="#829397" position={[x, 0.77, -0.6]} scale={[0.04, 1.4, 0.04]} />)}
      <Rod kind="metal" color="#60727a" position={[0, 1.42, -0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[0.065, 0.6, 0.065]} />
      <group ref={drops}>{[-.4,0,.4].map(x=><group key={x} position={[x,.92,-.2]}><Ball kind="water" color="#92bcc4" scale={[.021,.047,.021]}/></group>)}</group>
    </group>
  );
}

export default function Island(props: SceneProps) {
  const earth = useRef<Group>(null), gears = useRef<Group>(null), smallGear = useRef<Group>(null),car=useRef<Group>(null);
  const time = useSceneClock(props);
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  useFrame(() => {
    if (earth.current) earth.current.rotation.y = time.current * 0.08;
    if (gears.current) gears.current.rotation.z = time.current * 0.14;
    if (smallGear.current) smallGear.current.rotation.z = -time.current * 0.21 + Math.PI / 8;
    if(car.current)car.current.position.x=Math.sin(time.current*.3)*1.8;
  });
  return (
    <group position={[0, -.15, 0]}>
      <RoundedBox radius={.28} smoothness={4} args={[9.99,.66,6.78]} position={[0,-.72,0]} castShadow receiveShadow>
        <meshStandardMaterial color="#394f74" roughness={.43} />
      </RoundedBox>
      <RoundedBox radius={.20} smoothness={4} args={[10.11,.41,6.9]} position={[0,-.34,0]} castShadow receiveShadow>
        <meshStandardMaterial color="#ebc790" roughness={.58} />
      </RoundedBox>
      <RoundedBox radius={.22} smoothness={3} args={[9.65,.54,3.05]} position={[0,.01,-1.64]} castShadow receiveShadow>
        <meshStandardMaterial color="#efce9e" roughness={.72} />
      </RoundedBox>
      {[-4.26,4.26].flatMap(x=>[-2.66,2.66].map(z=>
        <Rod key={x+":"+z} kind="wood" color="#cc9452" scale={[.21,.71,.21]} position={[x,-1.37,z]}/>
      ))}
      {[-1.57,1.57].map(x=><group key={x}>
        <Cube kind="metal" color="#f7d579" position={[x,-.68,3.397]} scale={[.035,.47,.036]} />
        <Cube kind="metal" color="#ffd284" position={[x*2,-.68,3.41]} scale={[.72,.084,.087]} />
      </group>)}
      <Cube kind="metal" color="#ffd284" position={[0,-.68,3.41]} scale={[.72,.084,.087]} />
      <Stop props={props} id="day-night" title="昼夜的秘密" index={1} position={[-3.13, 0.57, -1.60]}>
        <Rod kind="metal" color="#455358" position={[0, 0.26, 0]} scale={[0.51, 0.14, 0.51]} />
        <Rod kind="metal" color="#8f9fa2" position={[0, 0.53, 0]} scale={[0.055, 0.5, 0.055]} />
        <mesh position={[0, 1.36, 0]} rotation={[0, 0, -0.3]}><torusGeometry args={[0.97, 0.025, 8, 64]} /><PhysicalMaterial kind="metal" color="#7f949b" /></mesh>
        <group ref={earth} position={[0, 1.36, 0]} scale={0.61}><Globe small time={time}/></group>
      </Stop>
      <Stop props={props} id="water-cycle" title="小水滴旅行" index={2} position={[0, 0.57, -1.60]}><Watershed props={props}/></Stop>
      <Stop props={props} id="gears" title="齿轮朋友" index={3} position={[3.13, 0.57, -1.60]}>
        <Cube kind="metal" color="#35658a" position={[0, 1.06, -0.17]} scale={[1.93, 1.64, 0.11]} />
        <Cube kind="metal" color="#bde1ee" position={[0, 1.06, -0.098]} scale={[1.78, 1.5, 0.035]} />
        {[-0.78, 0.78].flatMap(x => [0.44, 1.69].map(y => <Rod key={`${x}-${y}`} kind="metal" color="#394951" position={[x, y, -0.07]} rotation={[Math.PI / 2, 0, 0]} scale={[0.035, 0.016, 0.035]} />))}
        <group position={[-0.4, 1.1, 0]} ref={gears} scale={0.49}><Gear color="#eb9231" /><GearMarker radius={1}/></group>
        <group position={[0.42, 1.1, 0]} ref={smallGear} scale={0.327}><Gear teeth={8} color="#df547c" /><GearMarker radius={1}/></group>
      </Stop>
      <Stop props={props} id="bridge" title="小小造桥师" index={4} position={[-3.13, 0.16, 1.55]}>
        <Cube kind="water" color="#477b85" position={[0, 0.235, 0]} scale={[2.15, 0.07, 1.6]} />
        <group scale={0.34} position={[0, 0.27, 0]}><BridgeModel /><group ref={car} position={[-.6,.846,0]}><ToyCar /></group></group>
      </Stop>
      <Stop props={props} id="light" title="彩光画室" index={5} position={[0, 0.16, 1.55]}>
        <Cube kind="metal" color="#40505b" position={[0, 1, -0.49]} scale={[1.95, 1.52, 0.07]} />
        <Cube kind="paint" color="#142e47" position={[0, 1.03, -0.44]} scale={[1.8, 1.34, 0.025]} />
        {["#e94735", "#55bc73", "#447bd0"].map((color, i) => <group key={color}>
          <mesh position={[(i - 1) * 0.29, 1.05 + (i === 1 ? 0.17 : 0), -0.416]}><circleGeometry args={[0.32, 32]} /><meshBasicMaterial color={color} transparent opacity={0.95} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
          <group position={[(i - 1) * 0.61, 0.21, 0.47]} scale={0.53}><Lamp color={color} /></group>
        </group>)}
      </Stop>
      <Stop props={props} id="shapes" title="形状与数量" index={6} position={[3.13, 0.16, 1.55]}>
        <Cube kind="wood" color="#806d51" position={[0, 0.27, 0]} scale={[1.94, 0.15, 1.6]} />
        <group position={[-0.46, 0.72, -0.17]} rotation={[0, 0.17, 0]}><ShapeToy kind="cube" size={0.45} /></group>
        <group position={[0.45, 0.63, 0.38]}><ShapeToy kind="sphere" size={0.3} /></group>
        <group position={[0.43, 0.77, -0.46]}><ShapeToy kind="cylinder" size={0.45} /></group>
      </Stop>
    </group>
  );
}
