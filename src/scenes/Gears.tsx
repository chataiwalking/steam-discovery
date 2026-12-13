import { Inscription, Ring } from './LabDetails';
import LessonBase from './LessonBase';
import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { FocusTarget, GearMarker } from './MathCoreEffects';
import {
  Cube,
  Gear,
  Rod,
  SceneLabel,
  useSceneClock,
  type SceneProps,
} from "./shared";

export default function Gears(props: SceneProps) {
  const left = useRef<Group>(null),
    right = useRef<Group>(null);
  const time = useSceneClock(props, 4.97),
    phase = useRef(0),
    previous = useRef(0);
  useLayoutEffect(() => {
    previous.current = 0;
    phase.current = 0;
  }, [props.demo]);
  const rightRadius = props.state.gearTeeth / 12;
  const leftX = -rightRadius,
    rightX = 1;
  useFrame(() => {
    const dt = Math.max(0, Math.min(0.08, time.current - previous.current));
    previous.current = time.current;
    if ((props.state.gearRunning || props.demo) && !props.paused) {
      if (props.demo)
        phase.current = time.current * 0.65 * props.state.gearDirection;
      else phase.current += dt * 0.65 * props.state.gearDirection;
    }
    if (left.current) left.current.rotation.z = phase.current;
    if (right.current)
      right.current.rotation.z =
        -phase.current / rightRadius + Math.PI / props.state.gearTeeth;
  });
  return (
    <group>
      <LessonBase subject="T" radius={3.7}/>
      {[-2.65, 2.65].map(x => (
        <group key={x}>
          <Cube kind="metal" color="#334953" position={[x, 1.65, -0.7]} scale={[0.13, 3.25, 0.16]} />
          <Cube kind="metal" color="#566970" position={[x, 0.15, -0.28]} scale={[0.35, 0.2, 1.65]} />
        </group>
      ))}
      <group
        position={[0, 2.1, 0]}
        rotation={[-0.12, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          props.onAction?.({ type: "gear" });
        }}
      >
        <Cube
          kind="paint" color="#1f4057"
          position={[0, 0, -0.38]}
          scale={[6.5, 4.3, 0.25]}
        />
        <Cube
          kind="metal" color="#384b56"
          position={[0, -2.05, -0.25]}
          scale={[6.5, 0.2, 0.8]}
        />
        {[-3.05, 3.05].flatMap(x => [-1.95, 1.95].map(y => (
          <Rod key={`${x}-${y}`} kind="metal" color="#475b65" position={[x, y, -0.23]} rotation={[Math.PI / 2, 0, 0]} scale={[0.065, 0.04, 0.065]} />
        )))}
        <Cube kind="metal" color="#405762" position={[0, 2.12, -0.32]} scale={[6.56, 0.08, 0.36]} />
        {[leftX,rightX].map((x,i) => <group key={i}>
          <Ring at={[x,0,-.24]} upright radius={(i?rightRadius:1)+.22} color="#7098b9" thickness={.026}/>
          <Inscription text={String(i ? props.state.gearTeeth : 12)} at={[x,0,.622]}
            width={.44} height={.4} face="#193040" ink="#ffffff"/>
        </group>)}
        <group name="study:path" position={[leftX, 0, 0]} ref={left}>
          <FocusTarget ringPlane="front" radius={1.14} paused={props.paused} enabled={!props.demo} onActivate={()=>props.onAction?.({type:'gear'})}><Gear teeth={12} radius={1} color="#e89141" /><GearMarker radius={1}/></FocusTarget>
        </group>
        <group name="study:path" position={[rightX, 0, 0]} ref={right}>
          <FocusTarget ringPlane="front" radius={rightRadius*1.14} paused={props.paused} enabled={!props.demo} onActivate={()=>props.onAction?.({type:'gear'})}>
          <Gear
            teeth={props.state.gearTeeth}
            radius={rightRadius}
            color="#3aaebd"
          />
          <GearMarker radius={rightRadius} color="#c9ecf2"/>
          </FocusTarget>
        </group>
        {[leftX, rightX].map((x, i) => (
          <Rod
            key={i}
            kind="metal" color="#c7cdd0"
            position={[x, 0, 0.49]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.13, 0.23, 0.13]}
          />
        ))}
      </group>
      <SceneLabel position={[leftX, 0.33, 0.95]} color="#c4d8e0">
        12 齿
      </SceneLabel>
      <SceneLabel position={[rightX, 0.33, 0.95]} color="#e0d0ad">
        {props.state.gearTeeth} 齿
      </SceneLabel>
      <SceneLabel position={[0, 4.55, 0]}>相邻齿轮 · 总是反着转</SceneLabel>
    </group>
  );
}
