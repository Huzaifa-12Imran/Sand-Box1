import { Suspense, PropsWithChildren } from "react";
import { MeshReflectorMaterial, useTexture } from "@react-three/drei";

export default function Reflection(
  pps: { groundEnable?: boolean } & PropsWithChildren
) {
  const { groundEnable, children, ...props } = pps;
  const [floor, normal] = useTexture([
    "/rendering/SurfaceImperfections003_1K_var1.jpg",
    "/rendering/SurfaceImperfections003_1K_Normal.jpg",
  ]);

  return (
    <Suspense fallback={null}>
      {(groundEnable ?? true) && (
        <mesh
          scale={[50, 50, 1]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          position={[0, -1.55, 0]}
          {...props}
        >
          <planeGeometry />
          <MeshReflectorMaterial
            color="#f0f0f0"
            metalness={0}
            roughnessMap={floor}
            normalMap={normal}
            normalScale={[2, 2]}
            mirror={1}
            blur={[500, 100]}
            mixBlur={12}
            mixStrength={1.5}
          />
        </mesh>
      )}
      {children}
    </Suspense>
  );
}
