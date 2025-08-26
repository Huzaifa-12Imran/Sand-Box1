import {
  useEffect,
  useRef,
  useState,
  Suspense,
  PropsWithChildren,
  JSX,
} from "react";
import { KernelSize } from "postprocessing";
import {
  EffectComposer,
  Bloom,
  BrightnessContrast,
} from "@react-three/postprocessing";

import {
  CameraShake,
  Environment,
  OrbitControls,
  Stats,
} from "@react-three/drei";
import { useThree, useFrame, Canvas } from "@react-three/fiber";
import { GUI } from "dat.gui";
import * as THREE from "three";

import Poimandres from "./Poimandres";
import Reflection from "./Reflection";
import JustAGirl from "./JustAGirl";
import AWindyDay from "./AWindyDay";
import Globe from "./Globe";

const rotateX = -Math.PI / 8;
const rotateY = -Math.PI / 8;

const camPosition = [-1, 0.5, 2];
const camRotation = [rotateX, rotateY, 0];

const skyBoxOptions = [
  "-",
  "apartment",
  "city",
  "dawn",
  "forest",
  "lobby",
  "night",
  "park",
  "studio",
  "sunset",
  "warehouse",
];

const testModelOptions = ["a_windy_day", "poimandres", "just_a_girl", "-"];

function MainScene(props: { debug?: boolean }) {
  const { debug: _d } = props;
  const debug = _d ?? false;

  const ref = useRef<THREE.Group>(null!);
  const rigRef = useRef<THREE.Group>(null!);

  const [enableFPS, setEnableFPS] = useState(debug);
  const [enableOrbitControls, setEnableOrbitControls] = useState(false);
  const [enableBloom, setEnableBloom] = useState(true);
  const [skyBox, setSkyBox] = useState(skyBoxOptions[0]);
  const [testModel, setTestModel] = useState(testModelOptions[0]);

  const [enableGround, setEnableGround] = useState(true);
  const [enablePlay, setEnablePlay] = useState(true);

  const [enableGlobeText, setEnableGlobeText] = useState(false);
  const [enableGlobeCurve, setEnableGlobeCurve] = useState(false);
  const [enableGlobePoint, setEnableGlobePoint] = useState(false);

  useEffect(() => {
    if (!debug) return;

    const gui = new GUI();

    gui
      .add({ enable: enableFPS }, "enable")
      .onChange(setEnableFPS)
      .name("Enable FPS");

    gui
      .add({ enable: enableOrbitControls }, "enable")
      .onChange(setEnableOrbitControls)
      .name("Enable Orbit Controls");

    gui
      .add({ enable: enableBloom }, "enable")
      .onChange(setEnableBloom)
      .name("Enable Bloom");

    gui
      .add({ value: skyBox }, "value", skyBoxOptions)
      .onChange(setSkyBox)
      .name("SkyBox");

    gui
      .add({ value: testModel }, "value", testModelOptions)
      .onChange(setTestModel)
      .name("Test Model");

    gui
      .add({ enable: enableGround }, "enable")
      .onChange(setEnableGround)
      .name("Enable Ground");

    gui
      .add({ enable: enablePlay }, "enable")
      .onChange(setEnablePlay)
      .name("Play Animation");

    gui
      .add({ enable: enableGlobeText }, "enable")
      .onChange(setEnableGlobeText)
      .name("Enable Text");
    gui
      .add({ enable: enableGlobeCurve }, "enable")
      .onChange(setEnableGlobeCurve)
      .name("Enable Curve");
    gui
      .add({ enable: enableGlobePoint }, "enable")
      .onChange(setEnableGlobePoint)
      .name("Enable Point");

    if (ref.current) {
      gui.add(ref.current.rotation, "x", 0, Math.PI * 2);
      gui.add(ref.current.rotation, "y", 0, Math.PI * 2);
      gui.add(ref.current.rotation, "z", 0, Math.PI * 2);
    }

    gui.close();

    return () => {
      gui.destroy();
    };
  }, [debug, ref]);

  const vec = new THREE.Vector3();
  const { camera, mouse } = useThree();
  useFrame((state, delta) => {
    if (!enableOrbitControls) {
      if (ref.current) ref.current.rotation.y = -state.clock.elapsedTime * 0.1;
      //   if (camera) camera.position.lerp(vec.set(mouse.x * 2, 0, 3.5), 0.05);

      //   if (rigRef.current) {
      //     rigRef.current.position.lerp(
      //       vec.set(mouse.x * 1, mouse.y * 0.1, 0),
      //       0.1
      //     );
      //     rigRef.current.rotation.y = THREE.MathUtils.lerp(
      //       rigRef.current.rotation.y,
      //       (-mouse.x * Math.PI) / 20,
      //       0.1
      //     );
      //   }
    }
  });

  useEffect(() => {
    if (enableOrbitControls) {
      if (camera) {
        camera.position.set(camPosition[0], camPosition[1], camPosition[2]);
        camera.rotation.set(camRotation[0], camRotation[1], camRotation[2]);
      }

      if (rigRef.current) {
        rigRef.current?.position.set(0, 0, 0);
        rigRef.current.rotation.y = 0;
      }
    }
  }, [camera, rigRef, enableOrbitControls]);

  return (
    <>
      {enableFPS && <Stats />}
      {enableOrbitControls && <OrbitControls />}

      <ambientLight intensity={Math.PI / 2} />
      <spotLight
        position={[10, 10, 10]}
        angle={0.15}
        penumbra={1}
        decay={0}
        intensity={Math.PI}
      />
      <pointLight position={[-10, -10, -10]} decay={0} intensity={Math.PI} />

      {skyBox === "-" ? (
        <color attach="background" args={["#1D2026"]} />
      ) : (
        <Environment preset={skyBox as any} background />
      )}

      <Suspense fallback={null}>
        <group ref={rigRef}>
          <group>
            <Reflection groundEnable={enableGround}>
              <group ref={ref}>
                <AWindyDay
                  play={enablePlay}
                  visible={testModel === "a_windy_day"}
                  rotation={[0, Math.PI / 3, 0]}
                />
                <Poimandres visible={testModel === "poimandres"} />
                <JustAGirl visible={testModel === "just_a_girl"} />

                <Globe
                  enableText={enableGlobeText}
                  enableCurve={enableGlobeCurve}
                  enablePoint={enableGlobePoint}
                />
              </group>
            </Reflection>
          </group>
        </group>
      </Suspense>

      {!enableOrbitControls && (
        <CameraShake
          yawFrequency={0.1}
          pitchFrequency={0.1}
          rollFrequency={0.1}
        />
      )}

      <EffectComposer multisampling={8}>
        {enableBloom ? (
          <>
            <Bloom
              kernelSize={3}
              luminanceThreshold={0}
              luminanceSmoothing={0}
              intensity={10}
            />
            <Bloom
              kernelSize={KernelSize.HUGE}
              luminanceThreshold={0}
              luminanceSmoothing={0}
              intensity={6}
            />
            <Bloom
              kernelSize={KernelSize.HUGE}
              luminanceThreshold={1}
              luminanceSmoothing={0}
              intensity={10}
            />
          </>
        ) : (
          <></>
        )}
        <BrightnessContrast contrast={0.15} />
      </EffectComposer>
    </>
  );
}

export default function Scene(props: { debug?: boolean }) {
  return (
    <Canvas
      linear
      flat
      camera={{
        fov: 90,
        position: camPosition,
        rotation: camRotation,
      }}
    >
      <MainScene {...props} />
    </Canvas>
  );
}
