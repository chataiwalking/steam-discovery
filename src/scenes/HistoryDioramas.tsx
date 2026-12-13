import { useMemo, useEffect } from 'react';
import { Color, DoubleSide, Float32BufferAttribute, PlaneGeometry } from 'three';
import { Ball, Cube, Rod, Tree } from './shared';
import { Housing, Inscription, Ring } from './LabDetails';
import { PhysicalMaterial } from './materials';
import { HistoryLink } from './HistoryParts';

export function SilkRouteLandscape({ sea }: { sea: boolean }) {
  const terrain = useMemo(() => {
    const geo = new PlaneGeometry(6.35, 3.65, 72, 36);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    const tones: number[] = [];
    const low = new Color(sea ? '#246e87' : '#c39959');
    const high = new Color(sea ? '#77cfca' : '#f0ca7e');
    const c = new Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      const wave = 0.5 + 0.34 * Math.sin(4 * x + Math.cos(7 * z)) + 0.16 * Math.sin(7 * x + 10 * z);
      const edge = Math.max(0, (Math.abs(z) - 0.97) / 0.86);
      const mid = 1 - Math.min(1, Math.abs(x / 3.19));
      const hill = Math.sin(edge * Math.PI) * (0.22 + wave * 0.45) * Math.sqrt(mid);
      c.copy(low).lerp(high, 0.24 * wave + edge * 0.47);
      p.setY(i, 0.233 + (sea ? 0.023 * wave : hill));
      tones.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new Float32BufferAttribute(tones, 3));
    geo.computeVertexNormals();
    return geo;
  }, [sea]);
  useEffect(() => () => terrain.dispose(), [terrain]);
  return (
    <group>
      <Housing size={[6.38, 0.269, 3.67]} at={[0, 0.092, 0]} color={sea ? '#246e87' : '#b6854c'} radius={0.07} />
      <mesh geometry={terrain} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={sea ? 0.42 : 0.88} side={DoubleSide} />
      </mesh>
    </group>
  );
}

/** A visibly curved sail assembled over yards; the low poly hull has a raised bow. */
export function RiggedBoat() {
  const cloth = useMemo(() => {
    const geo = new PlaneGeometry(0.72, 0.836, 16, 10);
    const p = geo.attributes.position,
      uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      p.setXYZ(
        i,
        p.getX(i) * (1 - 0.361 * v),
        p.getY(i),
        Math.sin(Math.PI * u) * 0.174 + 0.021 * Math.sin(16 * v),
      );
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  useEffect(() => () => cloth.dispose(), [cloth]);
  return (
    <group>
      <Ball kind="wood" color="#995235" position={[0, 0.127, 0]} scale={[0.812, 0.195, 0.327]} />
      <Housing kind="wood" color="#dca96d" size={[1.415, 0.093, 0.632]} at={[0, 0.26, 0]} />
      {[-1, 1].map((sign) => (
        <group key={sign}>
          <HistoryLink
            from={[-0.657, 0.32, sign * 0.26]}
            to={[0.645, 0.32, sign * 0.26]}
            width={0.036}
            color="#653920"
          />
          <HistoryLink from={[0, 1.406, 0]} to={[sign * 0.671, 0.332, 0]} width={0.012} color="#805638" />
        </group>
      ))}
      <Housing kind="wood" color="#8a5a39" at={[-0.436, 0.416, 0]} size={[0.385, 0.213, 0.521]} />
      <Housing color="#1e5867" at={[-0.436, 0.524, 0]} size={[0.489, 0.067, 0.582]} />
      <Rod kind="wood" color="#7d4e2c" position={[0, 0.91, 0]} scale={[0.039, 1.315, 0.039]} />
      <mesh geometry={cloth} position={[0.116, 0.963, 0.016]} castShadow>
        <meshStandardMaterial color="#f6dfad" roughness={0.97} side={DoubleSide} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const w = 0.367 - i * 0.033;
        return (
          <HistoryLink
            key={i}
            from={[0.116 - w, 0.547 + i * 0.209, 0.009]}
            to={[0.116 + w, 0.547 + i * 0.209, 0.009]}
            color="#966c44"
            width={0.019}
          />
        );
      })}
      <Cube position={[0.163, 1.533, 0]} color="#c24531" scale={[0.307, 0.134, 0.015]} />
    </group>
  );
}

export function RailTown() {
  return (
    <group>
      <Housing size={[6.881, 0.175, 2.952]} at={[0, 0.055, 0]} color="#799960" kind="ground" />
      <Housing size={[3.541, 0.272, 0.879]} at={[-0.68, 0.252, -1.15]} color="#ac9a74" kind="stone" />
      <Housing size={[1.952, 0.776, 0.699]} at={[-0.703, 0.749, -1.237]} color="#e7ba73" />
      {[-1, 1].map((side) => (
        <Cube
          key={side}
          position={[-0.703, 1.203, -1.236 + side * 0.237]}
          rotation-x={side * 0.399}
          scale={[2.16, 0.088, 0.535]}
          color="#67442e"
          kind="wood"
        />
      ))}
      {[-1.382, -0.968, -0.441, -0.03].map((x) => (
        <group key={x}>
          <Cube position={[x, 0.819, -0.869]} scale={[0.226, 0.33, 0.031]} color="#204159" />
          <Cube position={[x, 0.817, -0.848]} scale={[0.239, 0.027, 0.018]} color="#f4d08c" />
        </group>
      ))}
      <Inscription
        text="车站"
        at={[-0.703, 1.058, -0.838]}
        width={0.856}
        height={0.252}
        face="#183b50"
        ink="#fff7cf"
      />
      {[-2.789, 1.466, 2.603].map((x, i) => (
        <Tree key={x} position={[x, 0.118, -1.069]} scale={0.533 + i * 0.113} color="#276755" />
      ))}
    </group>
  );
}

export function FarmBasket() {
  return (
    <group>
      <mesh position={[0, 0.329, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.484, 0.352, 0.513, 28]} />
        <PhysicalMaterial kind="wood" color="#ae7742" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position-y={0.098 + i * 0.071} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.357 + i * 0.018, 0.019, 6, 32]} />
          <PhysicalMaterial kind="wood" color={i % 2 ? '#d89d55' : '#aa723b'} />
        </mesh>
      ))}
      <Ring at={[0, 0.59, 0]} radius={0.487} thickness={0.049} color="#dfb56d" />
      <Rod color="#572e1b" position={[0, 0.592, 0]} scale={[0.431, 0.014, 0.431]} />
      <mesh position-y={0.55}>
        <torusGeometry args={[0.452, 0.027, 7, 42, Math.PI]} />
        <PhysicalMaterial kind="wood" color="#ae7742" />
      </mesh>
    </group>
  );
}
