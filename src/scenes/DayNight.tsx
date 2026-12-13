import { FixedStars, SunDisc } from './Astronomy';
import Globe from './RealEarth';
import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';
import { SceneLabel, useSceneClock, type SceneProps } from './shared';
import { FocusTarget, damping } from './MathCoreEffects';

// Short, parallel arrows show the direction of incoming sunlight at the globe.
function Sunlight() {
  return <group position={[0, 1, 0]}>
    {[-.48, 0, .48].map(height => (
      <group key={height} position={[1.88, height, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh><cylinderGeometry args={[.014, .014, 1.26, 8]} /><meshBasicMaterial color="#ffc873" /></mesh>
        <mesh position={[0, .69, 0]}><coneGeometry args={[.061, .16, 12]} /><meshBasicMaterial color="#ffdd8d" /></mesh>
      </group>
    ))}
  </group>;
}

export default function DayNight(props: SceneProps) {
  const earth = useRef<Group>(null);
  // Sample midway between sunrise and noon. Quarter turns stay clear of
  // the terminator and use exactly the same longitude as isDay().
  const time = useSceneClock(props, Math.PI * 4);
  const previousRotation=useRef(props.state.rotation);
  const invalidate=useThree(state=>state.invalidate);
  useLayoutEffect(()=>{
    const changed=previousRotation.current!==props.state.rotation;
    previousRotation.current=props.state.rotation;
    // Pause freezes time, while an explicit angle change must still be visible.
    if(changed&&props.paused&&!props.demo&&earth.current){earth.current.rotation.y=props.state.rotation;invalidate();}
  },[props.state.rotation,props.paused,props.demo,invalidate]);
  useFrame((_, delta) => {
    if (earth.current && !props.paused) {
      const target=props.demo ? time.current*.25 : props.state.rotation;
      earth.current.rotation.y=props.demo ? target : earth.current.rotation.y+(target-earth.current.rotation.y)*damping(delta,7);
    }
  });
  return <group>
    <FixedStars />
    <ambientLight intensity={.12} />
    <directionalLight position={[8, 0, 0]} intensity={3.4} />
    <group position={[-.5, 1, 0]} ref={earth}><FocusTarget radius={1.58} paused={props.paused} enabled={!props.demo} onActivate={()=>props.onAction?.({type:'rotate'})}><Globe time={time} angle={-Math.PI / 4}/></FocusTarget></group>
    <Sunlight />
    <group position={[3.16, 1, 0]}><SunDisc size={.62}/></group>
    {/* The equinox terminator is perpendicular to the parallel rays. */}
    <mesh rotation={[0, Math.PI / 2, 0]} position={[-.5, 1, 0]} raycast={() => null}>
      <torusGeometry args={[1.413,.009,6,120]}/>
      <meshBasicMaterial color="#61a3e6" transparent opacity={.76} depthWrite={false} />
    </mesh>
    <SceneLabel position={[-.5, 3, 0]}>地球自转 · 找找小屋的白天</SceneLabel>
    <SceneLabel position={[3.3, .55, .1]} color="#f2c578">太阳</SceneLabel>
  </group>;
}
