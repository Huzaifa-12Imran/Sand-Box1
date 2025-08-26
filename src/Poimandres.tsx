import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

export default function Poimandres(props: unknown) {
  const gltf = useLoader(GLTFLoader, "/rendering/Poimandres.gltf");
  return <primitive object={gltf.scene} scale={0.4} {...props} />;
}
