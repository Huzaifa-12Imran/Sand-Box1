import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

export default function JustAGirl(props: unknown) {
  const gltf = useLoader(GLTFLoader, "/rendering/just_a_girl/scene.gltf");
  return (
    <primitive
      object={gltf.scene}
      scale={0.02}
      position={[0, -1.26, 0]}
      {...props}
    />
  );
}
