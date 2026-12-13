import { useEffect, useMemo } from "react";
import { Color, Float32BufferAttribute, PlaneGeometry } from "three";

/** A shaded observation table keeps the specimen and its cast shadows readable. */
export function ObservationSurface({ dark, island }: { dark: boolean; island: boolean }) {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(76, 76, 128, 128);
    plane.rotateX(-Math.PI / 2);
    const vertices = plane.getAttribute("position");
    const edge = new Color(island ? "#7bd8dc" : dark ? "#142a36" : "#83bad3");
    const center = new Color(island ? "#d3f6eb" : dark ? "#3b5057" : "#dedfd5");
    const sample = new Color();
    const colors = new Float32Array(vertices.count * 3);
    const radius = island ? 83 : 42;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), z = vertices.getZ(i);
      const intensity = Math.exp(-((x + 1.2) ** 2 + .85 * (z + .96) ** 2) / radius);
      const distance = island ? Math.hypot(x / 1.25, z / .87) : Math.hypot(x, z);
      const contact = Math.exp(-Math.pow(distance / (island ? 4.35 : 3.85), 8));
      sample.lerpColors(edge, center, intensity).multiplyScalar(1 - .32 * contact).toArray(colors, i * 3);
    }
    plane.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return plane;
  }, [dark, island]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh receiveShadow position-y={island ? -1.87 : -.46} geometry={geometry}>
    <meshStandardMaterial vertexColors roughness={.96} />
  </mesh>;
}
