import { useEffect, useState, useMemo } from "react";
import * as THREE from "three";
import { PLYLoader } from "@loaders.gl/ply";
import { load } from "@loaders.gl/core";
import { PLYMesh } from "@loaders.gl/ply/dist/lib/ply-types";
import { WireframeSphere } from "./Globe";

function PLYGeometry({
  content: data,
  visible,
  size,
  texture,
  ...props
}: {
  content: PLYMesh;
  visible?: boolean;
  size?: number;
  texture: THREE.Texture;
} & any) {
  const positions = useMemo(
    () => new THREE.BufferAttribute(data.attributes.POSITION.value, 3),
    [data]
  );
  const colors = useMemo(() => {
    const cs = data.attributes.COLOR_0.value;
    let acs = Array(Math.floor(cs.length / 3) * 4).fill(null);
    for (let i = 0; i < Math.floor(cs.length / 3); i++) {
      const idx = i * 3;
      const aidx = i * 4;
      acs[aidx] = cs[idx] / 255;
      acs[aidx + 1] = cs[idx + 1] / 255;
      acs[aidx + 2] = cs[idx + 2] / 255;
      acs[aidx + 3] = (acs[aidx] + acs[aidx + 1] + acs[aidx + 2]) / 3;
    }
    return new THREE.BufferAttribute(new Float32Array(acs), 4);
  }, [data]);

  return (
    <points visible={visible}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" {...positions} />
        <bufferAttribute attach="attributes-color" {...colors} />
      </bufferGeometry>

      <pointsMaterial
        size={size}
        sizeAttenuation
        alphaTest={0.39}
        transparent
        vertexColors
        map={texture}
        side={2}
        {...props}
      />
    </points>
  );
}

const get_text_file = async (filepath: string) => {
  const res = await fetch(filepath);

  if (!res.ok) {
    throw res;
  }

  return res.text();
};

interface Frame {
  duration: number;
  files: string[];
}

export default function AWindyDay(pps: { play?: boolean } & unknown) {
  const { play, ...props } = pps;

  const sprite = useMemo(
    () => new THREE.TextureLoader().load("/rendering/disc.png"),
    []
  );
  const [text, setText] = useState("");
  const frames = useMemo<Frame[]>(() => {
    const lines = text.split("\n");
    return lines
      .map((l) => l.replace(/^\s+|\s+$/gm, ""))
      .filter((l) => l)
      .map((l) => {
        const splts = l.split(" ");
        return {
          duration: parseFloat(splts[0]),
          files: splts[1].split("+"),
        };
      });
  }, [text]);
  const _plys: { [key: string]: PLYMesh } = {};
  const [plys, setPlys] = useState<{ [key: string]: PLYMesh }>({});
  const [index, setIndex] = useState(0);
  const getNextIndex = () => (frames.length > index + 1 ? index + 1 : 0);
  const visibilities = useMemo(() => {
    return Object.keys(plys).reduce((obj, path) => {
      const isFrame = frames[index].files.includes(path);
      obj[path] = isFrame;
      return obj;
    }, {} as { [key: string]: boolean });
  }, [plys, index]);

  useEffect(() => {
    get_text_file("/rendering/a_windy_day/sketchfab.timeframe")
      .then(setText)
      .catch(console.error);
  }, []);

  const [total, setTotal] = useState(0);
  const completed = total === 0 ? false : Object.keys(plys).length >= total;
  useEffect(() => {
    // prevent duplicates
    const toBeLoaded = Array.from(
      new Set(
        frames.reduce((ls, frame) => {
          return [
            ...ls,
            ...frame.files.map((p) => "/rendering/a_windy_day/" + p),
          ];
        }, [] as string[])
      )
    ).map(async (path) => {
      return {
        path,
        content: await load(path, PLYLoader),
      };
    });
    setTotal(toBeLoaded.length);

    toBeLoaded.forEach(async (p) => {
      const { path, content } = await p;
      const splts = path.split("/");
      const newPath = splts[splts.length - 1];
      _plys[newPath] = content;
      setPlys(_plys);
    });
  }, [frames]);

  useEffect(() => {
    if ((play ?? true) && Object.keys(plys).length > 0) {
      const timer = setTimeout(() => {
        setIndex(getNextIndex());
      }, frames[index].duration * 1000);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [play, index, plys]);

  const maxSegments = 20;

  return (
    <group {...props}>
      <WireframeSphere
        visible={!completed}
        segments={
          1 + total === 0
            ? 0
            : (Object.keys(plys).length / total) * (maxSegments - 1)
        }
        maxSegments={maxSegments}
        rotation={[Math.PI / 4, 0, Math.PI / 8]}
      />

      <group rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        {completed &&
          Object.entries(plys).map(([path, content]) => (
            <PLYGeometry
              key={path}
              content={content}
              size={0.012}
              texture={sprite}
              visible={visibilities[path]}
            />
          ))}
      </group>
    </group>
  );
}
//
