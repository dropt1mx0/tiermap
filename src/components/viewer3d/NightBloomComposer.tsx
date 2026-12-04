import { Bloom, EffectComposer } from '@react-three/postprocessing';

export function NightBloomComposer() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom luminanceThreshold={1.18} intensity={0.55} mipmapBlur />
    </EffectComposer>
  );
}
