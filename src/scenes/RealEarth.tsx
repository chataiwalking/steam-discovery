import { useTexture } from '@react-three/drei';
import { Color, MathUtils, SRGBColorSpace, Vector2, type Group, type MeshStandardMaterial } from 'three';
import { PhysicalMaterial } from './materials';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Mesh } from 'three';
import { Atmosphere } from './MathCoreEffects';

// The northern marker stays visible above the limb in the default view.
const homeLatitude = 53 * Math.PI / 180;
const radius = 1.422;

export default function Globe({ angle = 0, small = false, time }: { angle?: number; small?: boolean; time?: {current:number} }) {
  const cloudLayer=useRef<Mesh>(null);
  const house=useRef<Group>(null),wall=useRef<MeshStandardMaterial>(null);
  const windows=useRef<(MeshStandardMaterial|null)[]>([]);
  const roof=useRef<(MeshStandardMaterial|null)[]>([]);
  const colors=useMemo(()=>({
    wallDay:new Color('#f9e5be'),wallNight:new Color('#3c5174'),
    roofDay:new Color('#f35635'),roofNight:new Color('#553340'),
    glassDay:new Color('#9ad9f4'),glassNight:new Color('#ffd578'),
  }),[]);
  const normalScale=useMemo(()=>new Vector2(.28,.28),[]);
  useFrame(()=>{
    if(cloudLayer.current)cloudLayer.current.rotation.y=(time?.current??0)*.006;
    if(!house.current)return;
    // The marker is enlarged relative to Earth. Shade it by the local
    // surface normal so the roof cannot stay sunlit at local midnight.
    house.current.updateWorldMatrix(true,false);
    const daylight=MathUtils.smoothstep(house.current.matrixWorld.elements[4],-.19,.19);
    wall.current?.color.lerpColors(colors.wallNight,colors.wallDay,daylight);
    roof.current.forEach(material=>material?.color.lerpColors(colors.roofNight,colors.roofDay,daylight));
    windows.current.forEach(material=>{
      if(!material)return;
      material.color.lerpColors(colors.glassNight,colors.glassDay,daylight);
      material.emissiveIntensity=1.62*(1-daylight);
    });
  });
  const base = import.meta.env.BASE_URL;
  const [day, normal, ocean, clouds] = useTexture([
    `${base}textures/earth-day.jpg`, `${base}textures/earth-normal.jpg`,
    `${base}textures/earth-specular.jpg`, `${base}textures/earth-clouds.png`,
  ]);
  day.colorSpace = SRGBColorSpace;
  clouds.colorSpace = SRGBColorSpace;
  day.anisotropy = normal.anisotropy = 4;
  return <group rotation={[0, angle, 0]}>
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[1.4, 80, 64]} />
      <meshPhysicalMaterial map={day} normalMap={normal} normalScale={normalScale}
        roughness={.9} metalness={0} clearcoat={.42} clearcoatMap={ocean} clearcoatRoughness={.2}
        envMapIntensity={.08} />
    </mesh>
    <mesh ref={cloudLayer}>
      <sphereGeometry args={[1.413, 64, 48]} />
      <meshStandardMaterial map={clouds} transparent opacity={.65} depthWrite={false}
        roughness={1} envMapIntensity={.08} />
    </mesh>
    <Atmosphere strength={small?.12:.22}/>
    {!small && <group name="study:path" ref={house}
      position={[radius * Math.cos(homeLatitude), radius * Math.sin(homeLatitude), 0]}
      rotation={[0, 0, homeLatitude - Math.PI / 2]} scale={1.56}>
      <mesh position={[0, .015, 0]} receiveShadow>
        <cylinderGeometry args={[.22, .23, .035, 40]} />
        <PhysicalMaterial kind="stone" color="#a6bc83" />
      </mesh>
      <mesh position={[0, .12, 0]} castShadow>
        <boxGeometry args={[.25, .21, .22]} />
        <meshStandardMaterial ref={wall} color="#f9e5be" roughness={.8} emissive="#54442f" emissiveIntensity={.12}/>
      </mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * .081, .264, 0]} rotation={[0, 0, -side * .54]} castShadow>
        <boxGeometry args={[.19, .026, .29]} />
        <meshStandardMaterial ref={material=>{roof.current[side===1?0:1]=material;}} color="#ed5335" roughness={.55} emissive="#8c2c16" emissiveIntensity={.16} />
      </mesh>)}
      <mesh position={[.052, .295, -.055]} castShadow>
        <boxGeometry args={[.042, .12, .048]} />
        <PhysicalMaterial kind="stone" color="#ad9f86" />
      </mesh>
      <mesh position={[-.059, .08, .112]}>
        <boxGeometry args={[.055, .13, .012]} />
        <PhysicalMaterial kind="wood" color="#4f4032" />
      </mesh>
      <mesh position={[.055, .139, .113]}>
        <boxGeometry args={[.07, .065, .013]} />
        <meshStandardMaterial ref={material=>{windows.current[0]=material;}} color="#d0e5eb" emissive="#edb452" emissiveIntensity={.38} roughness={.15} />
      </mesh>
      {[-1,1].map(side=><group key={side}>
        <mesh position={[side*.058,.139,-.112]}>
          <boxGeometry args={[.074,.084,.013]} />
          <meshStandardMaterial ref={material=>{windows.current[side===1?1:2]=material;}} color="#fff4be" emissive="#f9b137" emissiveIntensity={1.7}/>
        </mesh>
        <mesh position={[side*.126,.139,0]}>
          <boxGeometry args={[.011,.08,.083]} />
          <meshStandardMaterial ref={material=>{windows.current[side===1?3:4]=material;}} color="#ffedb2" emissive="#fcaf2a" emissiveIntensity={1.45}/>
        </mesh>
      </group>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .04, 0]}>
        <ringGeometry args={[.233, .249, 48]} />
        <meshBasicMaterial color="#f0b766" toneMapped={false} />
      </mesh>
    </group>}
  </group>;
}
