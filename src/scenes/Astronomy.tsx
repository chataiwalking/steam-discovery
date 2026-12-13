import { useEffect, useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { Glow, Ring } from './LabDetails';

/** A dim field of fixed stars gives a stable reference when the camera orbits. */
export function FixedStars() {
  const geometry = useMemo(() => {
    const field = new BufferGeometry();
    const positions: number[] = [];
    const colors: number[] = [];
    const count = 1600;
    for (let i = 0; i < count; i++) {
      const y = ((i + 0.5) * 2) / count - 1;
      const radial = Math.sqrt(1 - y * y);
      const angle = 2.39996323 * i;
      const r = 8 + Math.sin(i * 715.43) * 0.9;
      const v = 0.3 + 0.55 * Math.cos(i * 65.78) ** 6;
      positions.push(radial * Math.cos(angle) * r, y * r + 1.1, radial * Math.sin(angle) * r);
      colors.push(v * 0.8, v * 0.92, v);
    }
    field.setAttribute('position', new Float32BufferAttribute(positions, 3));
    field.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return field;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry} raycast={() => null}>
      <pointsMaterial
        vertexColors
        size={1.6}
        sizeAttenuation={false}
        transparent
        opacity={0.7}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

export function Orrery({ radius = 3.62 }: { radius?: number }) {
  return (
    <group position={[0, -0.21, 0]}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[radius, radius - 0.08, 0.28, 96]} />
        <meshStandardMaterial color="#214260" metalness={0.38} roughness={0.52} />
      </mesh>
      <mesh receiveShadow position-y={0.14}>
        <cylinderGeometry args={[radius - 0.04, radius - 0.04, 0.055, 96]} />
        <meshStandardMaterial color="#102945" roughness={0.72} />
      </mesh>
      <Ring at={[0, 0.17, 0]} radius={radius - 0.16} thickness={0.025} color="#cba163" />
      <Ring at={[0, 0.17, 0]} radius={radius - 0.25} thickness={0.012} color="#58899c" />
    </group>
  );
}

/** Sunlight is a distinct, unlit emitter in the lesson; the halo carries no light. */
export function SunDisc({ size = 0.48 }: { size?: number }) {
  return (
    <group scale={size}>
      <Glow at={[0, 0, 0]} color="#ffab42" width={3.95} strength={0.55} />
      <mesh>
        <sphereGeometry args={[1, 64, 48]} />
        <shaderMaterial
          toneMapped={false}
          vertexShader={`varying vec3 n; varying vec3 v;
          void main(){ n=normalMatrix*normal; v=position;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`}
          fragmentShader={`varying vec3 n; varying vec3 v;
          float grain(vec3 p){ return fract(sin(dot(floor(p),vec3(12.93,73.74,42.5)))*43758.5453); }
          void main(){
            float face=pow(max(.0,normalize(n).z),.64);
            float clouds=grain(v*48.)*.095+grain(v*95.)*.08;
            vec3 light=mix(vec3(1.,.24,.023),vec3(1.,.84,.32),face);
            gl_FragColor=vec4(light*(1.1+clouds),1.);
          }`}
        />
      </mesh>
    </group>
  );
}
