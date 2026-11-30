import { Environment, Lightformer } from '@react-three/drei';
import { SCENE } from '../../theme.js';
import { useScene } from '../../store/theme.js';

/**
 * Light intensities are gathered here so they are easy to tune (README: "Brightness of the lab").
 * The key light keeps the direction it always had, so the devices are lit from the same side as before.
 */
export const LIGHT = {
  hemisphere: 0.5, // soft ambient daylight with a cool bounce from the marble
  key: 1.45, // cool white sun
  window: 0.45, // cool fill from the glass walls at the back
};

export default function Lighting({ shadowSize }) {
  const scene = useScene();
  const [sky, ground] = scene.hemi;
  const [top, left, right, front, back] = scene.env;
  // LIGHT above is the light theme; the dark theme scales it by the ratio of its own settings, so the studio
  // lighting stays close to the light theme (the devices keep their shape) and only the building darkens
  const hemi = (LIGHT.hemisphere * scene.hemi[2]) / SCENE.light.hemi[2];
  const key = (LIGHT.key * scene.key[1]) / SCENE.light.key[1];
  const fill = (LIGHT.window * scene.fill[1]) / SCENE.light.fill[1];
  return (
    <>
      <hemisphereLight args={[sky, ground, hemi]} />
      <directionalLight
        position={[9, 18, 12]}
        intensity={key}
        color={scene.key[0]}
        castShadow={shadowSize > 0}
        shadow-mapSize={[shadowSize || 512, shadowSize || 512]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight
        position={[-12, 9, -16]}
        intensity={fill}
        color={scene.fill[0]}
      />
      {/* white softboxes: what the polished metal, glass and floor reflect */}
      <Environment key={scene.haze} resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.0}
          color={top}
          position={[0, 9, 0]}
          rotation-x={Math.PI / 2}
          scale={[26, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color={left}
          position={[-14, 4, -2]}
          rotation-y={Math.PI / 2}
          scale={[14, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color={right}
          position={[14, 4, -2]}
          rotation-y={-Math.PI / 2}
          scale={[14, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color={front}
          position={[0, 5, 14]}
          rotation-y={Math.PI}
          scale={[22, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color={back}
          position={[0, 4, -14]}
          scale={[26, 6, 1]}
        />
      </Environment>
    </>
  );
}
