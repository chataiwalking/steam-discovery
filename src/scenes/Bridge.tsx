import { Housing } from './LabDetails';
import LessonBase from './LessonBase';
import { BridgeModel, ToyCar } from "./toyModels";
import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { FocusTarget, WaterRipples } from './MathCoreEffects';
import {
  Ball,
  Cube,
  SceneLabel,
  Tree,
  useSceneClock,
  type SceneProps,
} from "./shared";

export default function Bridge(props: SceneProps) {
  const car = useRef<Group>(null),
    bridge = useRef<Group>(null);
  const time = useSceneClock(props, 5),
    started = useRef(0),
    reportedRun = useRef(0);
  const deck = props.demo || props.state.deck;
  const pier = props.demo || props.state.pier;
  const braces = props.demo || props.state.braces;
  useLayoutEffect(() => {
    started.current = time.current;
    if (props.state.carRun === 0) reportedRun.current = 0;
  }, [props.state.carRun, props.demo, time]);
  useFrame(() => {
    if(props.paused)return;
    const elapsed = Math.max(
      0,
      props.demo ? time.current : time.current - started.current,
    );
    const hasRun = props.demo ? time.current > 0 : props.state.carRun > 0;
    const running = hasRun && elapsed < 5;
    if (car.current) {
      car.current.position.x =
        hasRun && deck ? -3 + Math.min(1, elapsed / 5) * 6 : -2.7;
      car.current.position.y =
        0.846 + (running && !braces && deck ? Math.sin(elapsed * 8) * 0.026 : 0);
    }
    if (bridge.current)
      bridge.current.rotation.z =
        running && !braces ? Math.sin(elapsed * 8) * 0.005 : 0;
    if (
      !props.demo &&
      !props.paused &&
      deck &&
      car.current &&
      props.state.carRun > 0 &&
      elapsed >= 5 &&
      reportedRun.current !== props.state.carRun
    ) {
      reportedRun.current = props.state.carRun;
      props.onAction?.({ type: "bridge-finished", runId: props.state.carRun });
    }
  });
  return (
    <group>
      <LessonBase subject="E" radius={3.8}/>
      <Cube kind="stone" color="#77878a" position={[0, 0.02, 0]} scale={[7.05, 0.08, 4.25]} />
      <Cube kind="water" color="#278ba1" position={[0, 0.09, 0]} scale={[6.96, 0.1, 4.16]} />
      <WaterRipples props={props} position={[0,.149,0]} scale={[3.48,2.08,1]}/>
      {[-1.7, -0.9, 1.3, 2].map((x, i) => (
        <Cube
          key={i}
          kind="water" color="#b2c5c6"
          position={[x, 0.148, i % 2 ? 1.65 : -1.5]}
          scale={[0.65, 0.005, 0.015]}
        />
      ))}
      {[-1,1].map(side=><group key={side} position={[side*2.84,0,0]}>
        <Housing kind="ground" color="#7ea35a" size={[1.24,.31,3.71]} at={[0,.27,0]} radius={.135}/>
        <Housing kind="stone" color="#a39a7f" size={[1.24,.34,3.8]} at={[0,.064,0]}/>
        <group position={[.25*side,.411,-1.52]}>
          <Tree scale={.92} color="#226453"/>
          <Tree scale={.48} position={[-.59*side,.0,.18]} color="#669e58"/>
        </group>
        {[-.63,.63].map(dz=><group key={dz} position={[side*.21,.41,dz*2.22]}>
          <Ball kind="stone" color="#8b938d" scale={[.184,.267,.256]}/>
          <Ball kind="stone" color="#b4aa9e" position={[-.275*side,0,.036]} scale={.147}/>
        </group>)}
      </group>)}
      <group ref={bridge}>
        <BridgeModel deck={deck} pier={pier} braces={braces} />
      </group>
      <group name="study:path"
        ref={car}
        position={[-2.7, 0.846, 0]}
      >
        <FocusTarget radius={.62} paused={props.paused} enabled={!props.demo} onActivate={()=>props.onAction?.({type:'bridge'})}><ToyCar /></FocusTarget>
      </group>
      <SceneLabel position={[0, 2.1, -0.2]}>
        {!deck
          ? "铺上桥面，让两岸连起来"
          : braces
            ? "三角形斜撑 · 连接更稳定"
            : pier
              ? "桥墩把长跨度分成两段"
              : "小桥已经连起来啦"}
      </SceneLabel>
    </group>
  );
}
