/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Cloud, textForm } from './particles';

const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

/** Contact corner: a small cloud that writes "@", says hi, then folds into a paper plane. */
export default function ContactCloud({ greeting, arcade, reduceMotion, active = true }) {
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = document.fonts
      ? Promise.all([document.fonts.load('400 100px "Bodoni Moda"'), document.fonts.load('600 100px "Hanken Grotesk"')])
      : Promise.resolve();
    load.catch(() => {}).finally(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const buildForms = useCallback(
    (n) => [
      textForm(n, '@', '500 420px "Hanken Grotesk", system-ui, sans-serif', 2.2),
      textForm(n, greeting, 'italic 400 300px "Bodoni Moda", Didot, serif', 3.4),
      textForm(n, '✈', `300px ${EMOJI_FONT}`, 2.6),
    ],
    [greeting],
  );

  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 6.5], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      {fontsReady && (
        <Cloud
          key={greeting}
          count={3400}
          arcade={arcade}
          reduceMotion={reduceMotion}
          buildForms={buildForms}
          cycle={4.5}
          size={0.062}
          hitRadius={1.7}
          sway={0.3}
        />
      )}
    </Canvas>
  );
}
