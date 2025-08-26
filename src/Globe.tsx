import {
  JSX,
  useMemo,
  PropsWithChildren,
  useState,
  useEffect,
  Suspense,
} from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils } from "three/src/math/MathUtils";
import { useRef } from "react";

interface Coordinate {
  lat: number;
  lng: number;
}

const convertLatLngToCartesian = (p: Coordinate) => {
  var spherical = new THREE.Spherical(
    1,
    MathUtils.degToRad(90 - p.lat),
    MathUtils.degToRad(p.lng)
  );

  var vector = new THREE.Vector3();
  vector.setFromSpherical(spherical);

  return vector;
};

export function WireframeSphere(
  pps: {
    segments?: number;
    maxSegments?: number;
  } & JSX.IntrinsicElements["mesh"]
) {
  const { segments: _s, maxSegments: _ms, ...props } = pps;
  const segments = _s ?? 10;
  const maxSegments = _ms ?? segments;

  return (
    <mesh {...props}>
      <sphereGeometry args={[1.001, segments, segments]} />
      <meshStandardMaterial
        color="#ffffff"
        wireframe={true}
        opacity={(0.15 * (20 + maxSegments - segments)) / (maxSegments + 20)}
        transparent
        side={2}
        depthWrite={false}
      />
    </mesh>
  );
}

function createCycloid(
  startPoint: THREE.Vector3,
  endPoint: THREE.Vector3,
  peak: number,
  divisions: number
) {
  let division = divisions || 100;
  let cycle = 1;

  let points: THREE.Vector3[] = [];

  let radius = startPoint.length();
  let angle = startPoint.angleTo(endPoint);

  let arcLength = radius * angle;
  let diameterMinor = arcLength / Math.PI;
  let radiusMinor = (diameterMinor * 0.5) / cycle;

  let peakRatio = peak / diameterMinor;

  let radiusMajor = startPoint.length() + radiusMinor;
  let basisMajor = new THREE.Vector3().copy(startPoint).setLength(radiusMajor);

  let basisMinor = new THREE.Vector3()
    .copy(startPoint)
    .negate()
    .setLength(radiusMinor);

  // triangle (start, end, center)
  let tri = new THREE.Triangle(startPoint, endPoint, new THREE.Vector3());
  let nrm = new THREE.Vector3(); // normal
  tri.getNormal(nrm);

  // rotate startPoint around normal
  let angleStep = angle / division;
  let v3Major = new THREE.Vector3();
  let v3Minor = new THREE.Vector3();
  let v3Inter = new THREE.Vector3();
  for (let i = 0; i <= division; i++) {
    let divisionRatio = i / division;
    let angleValue = angle * divisionRatio;
    v3Major.copy(basisMajor).applyAxisAngle(nrm, angleValue);
    v3Minor
      .copy(basisMinor)
      .applyAxisAngle(nrm, angleValue + Math.PI * 2 * divisionRatio * cycle);

    v3Inter.addVectors(v3Major, v3Minor);
    let newLength = (v3Inter.length() - radius) * peakRatio + radius;

    points.push(new THREE.Vector3().copy(v3Inter).setLength(newLength));
  }

  return new THREE.BufferGeometry()
    .setFromPoints(points)
    .getAttribute("position");
}

interface GeometryData extends Coordinate {
  country: string;
  name: string;
}

export default function Globe(
  pps: {
    enableText?: boolean;
    enableCurve?: boolean;
    enablePoint?: boolean;
  } & unknown
) {
  const { enableText, enableCurve, enablePoint, ...props } = pps;

  const [text, setText] = useState("");
  useEffect(() => {
    const asyncGet = async () => {
      const res = await fetch("/rendering/cities.json");

      if (!res.ok) {
        throw res;
      }

      return setText(await res.text());
    };
    asyncGet();
  }, []);
  const cities = useMemo(() => {
    if (text && text !== "") {
      const data: GeometryData[] = JSON.parse(text);
      const groups: { [key: string]: GeometryData[] } = {};
      data.forEach((record) => {
        if (!(record.country in groups)) {
          groups[record.country] = [];
        }

        groups[record.country].push(record);
      });

      const selected = Object.keys(groups).reduce((ls, country) => {
        const cities = groups[country];
        if (cities) {
          const randIdx = () => MathUtils.randInt(0, cities.length - 1);
          return [
            ...ls,
            ...Array(Math.max(1, Math.floor(cities.length / 500)))
              .fill(null)
              .map((_) => cities[randIdx()]),
          ];
        }
        return ls;
      }, [] as GeometryData[]);
      return selected;
    }
  }, [text]);

  const locations = useMemo(() => {
    if (cities) {
      return cities.reduce((obj, city) => {
        obj[city.name] = city;
        return obj;
      }, {} as { [key: string]: Coordinate });
    }
  }, [cities]);
  const attrs = useMemo(() => {
    if (locations) {
      const ps = new Float32Array(
        Object.values(locations)
          .map((pt) => convertLatLngToCartesian(pt))
          .reduce((ls, pt) => [...ls, ...(pt.toArray() as any)], [] as number[])
      );
      const cs = new Float32Array(
        Object.values(locations)
          .map((_) => [
            MathUtils.randFloat(0, 1),
            MathUtils.randFloat(0, 1),
            MathUtils.randFloat(0, 1),
            MathUtils.randFloat(0, 1),
          ])
          .reduce((ls, pt) => [...ls, ...pt], [])
      );
      return [
        new THREE.BufferAttribute(ps, 3),
        new THREE.BufferAttribute(cs, 4),
      ];
    }
  }, [locations]);
  const connections = useMemo(
    () =>
      locations
        ? Array(30)
            .fill(null)
            .map((_) => {
              const randIdx = () =>
                MathUtils.randInt(0, Object.keys(locations).length - 1);
              const p1 = Object.values(locations)[randIdx()];
              const p2 = Object.values(locations)[randIdx()];
              return { start: p1, end: p2 };
            })
            .filter(({ start, end }) => start !== end)
            .map(({ start, end }) => {
              const peek = MathUtils.randFloat(0, 0.5);
              const randNorm = () => MathUtils.randFloat(0, 1);
              const color = new THREE.Color().fromArray(
                Array(3).fill(null).map(randNorm)
              );

              const geom = new THREE.BufferGeometry();

              geom.setAttribute(
                "position",
                createCycloid(
                  convertLatLngToCartesian(start),
                  convertLatLngToCartesian(end),
                  peek,
                  100
                )
              );

              const mat = new THREE.LineDashedMaterial({
                color,
                dashSize: 0.01,
                gapSize: 0.02,
                opacity: randNorm(),
                transparent: true,
              });

              const line = new THREE.Line(geom, mat);
              line.computeLineDistances();

              return line;
            })
        : ([] as THREE.Line[]),
    [locations]
  );

  return (
    <group {...props}>
      {(enableText ?? true) &&
        locations &&
        Object.entries(locations).map(([name, p]) => (
          <Html key={name} position={convertLatLngToCartesian(p)} transform>
            <div
              style={{
                color: "white",
                fontSize: 1,
              }}
            >
              {name}
            </div>
          </Html>
        ))}

      {enableCurve &&
        connections.map((l, idx) => <line key={`curve_${idx}`} {...l} />)}

      {enablePoint && attrs && (
        <points>
          <bufferGeometry>
            <bufferAttribute attach={"attributes-position"} {...attrs[0]} />
            <bufferAttribute attach={"attributes-color"} {...attrs[1]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.03}
            sizeAttenuation
            vertexColors
            side={2}
            transparent
          />
        </points>
      )}
    </group>
  );
}
