import { useEffect, useMemo, type RefObject } from 'react';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { Ball, Cube, Rod, SceneLabel, type SceneProps } from './shared';
import { Housing } from './LabDetails';
import { PhysicalMaterial } from './materials';

export interface ExperimentSceneProps {
  props: SceneProps;
  progress: RefObject<number>;
  value: number;
  option: number;
}
export const smooth = (n: number) => n * n * (3 - 2 * n);
export function Wire({ points, color = '#ba4e36', radius = .025 }: {
  points: [number, number, number][]; color?: string; radius?: number;
}) {
  const geometry = useMemo(() => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), Math.max(16, points.length * 8), radius, 7, false), [points, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow><PhysicalMaterial kind="paint" color={color} roughness={.48} /></mesh>;
}
export function Board({ width = 4.9, depth = 3.1 }: { width?: number; depth?: number }) {
  return <group>
    <Housing kind="wood" color="#bb8854" size={[width,.23,depth]} at={[0,.12,0]} radius={.08}/>
    <Housing kind="metal" color="#425773" size={[width+.08,.075,depth+.08]} at={[0,.015,0]} />
    {[-1,1].flatMap(x => [-1,1].map(z =>
      <Rod key={x+':'+z} kind="metal" color="#e9bc72" position={[x*(width/2-.136),.235,z*(depth/2-.136)]} scale={[.046,.016,.046]}/>))}</group>;
}
export function Stand({ x = 0, z = 0, height = 1.5 }: { x?: number; z?: number; height?: number }) {
  return <group position={[x,0,z]}><Rod kind="metal" color="#53646b" position={[0,.1,0]} scale={[.43,.15,.43]} />
    <Rod kind="metal" color="#9eabb0" position={[0,height/2+.1,0]} scale={[.035,height,.035]} /></group>;
}
export function Readout({ text, position = [0,.25,2.3] }: { text: string; position?: [number,number,number] }) {
  return <SceneLabel position={position}>{text}</SceneLabel>;
}
export function GlassTank({ width = 4.4, height = 1.5, depth = 2.1 }: { width?: number; height?: number; depth?: number }) {
  return <group>
    <Cube kind="stone" color="#c2cbc9" position={[0,.2,0]} scale={[width+.16,.15,depth+.16]} />
    {[-1,1].map(sign => <group key={sign}>
      <Cube kind="glass" color="#b2d5dd" position={[sign*width/2,.24+height/2,0]} scale={[.04,height,depth]} />
      <Cube kind="glass" color="#c8e1e4" position={[0,.24+height/2,sign*depth/2]} scale={[width,height,.025]} />
      <Cube kind="metal" color="#789ba6" position={[0,.25+height,sign*depth/2]} scale={[width+.05,.035,.035]} />
    </group>)}
  </group>;
}
export function Person({color='#159b97'}: {color?:string}) {
  return <group>
    <Ball color="#b77a53" position={[0,.92,0]} scale={[.145,.163,.137]}/>
    <Ball color="#49342c" position={[0,.987,-.025]} scale={[.155,.119,.143]}/>
    <Ball color="#f3b844" position={[0,1.03,.022]} scale={[.17,.083,.148]}/>
    <Ball color="#f3b844" position={[0,1.01,.14]} scale={[.157,.022,.105]}/>
    <Housing color={color} size={[.347,.407,.232]} at={[0,.584,0]} radius={.1}/>
    <Housing color="#ca543b" size={[.261,.327,.133]} at={[0,.606,-.155]} radius={.055}/>
    {[-1,1].map(sign => <group key={sign}>
      <Ball position={[sign*.06,.94,.121]} color="#372d2d" scale={.018} />
      <Rod color="#34495f" position={[sign*.085,.24,sign*.045]} rotation={[sign*.2,0,0]} scale={[.065,.379,.065]}/>
      <Ball color="#fff4ce" position={[sign*.085,.057,.057+sign*.086]} scale={[.085,.057,.134]}/>
      <Rod color={color} position={[sign*.207,.586,0]} rotation={[sign*.256,0,sign*.12]} scale={[.057,.315,.057]}/>
      <Ball color="#cab190" position={[sign*.23,.407,-sign*.046]} scale={.065}/>
    </group>)}
  </group>;
}
