/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Cloud, neuralForm, textForm } from './particles';

const forms = (n) => [
  textForm(n, '404', '400 380px "Bodoni Moda", Didot, serif', 4.6),
  textForm(n, '?', 'italic 400 460px "Bodoni Moda", Didot, serif', 2.4),
  neuralForm(n),
];

/** 404: the hero cloud, lost — it spells 404, shrugs into a "?", then goes back to thinking. */
export default function NotFoundCloud({ arcade, reduceMotion, count = 4200 }) {
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = document.fonts ? Promise.all([document.fonts.load('400 100px "Bodoni Moda"'), document.fonts.load('italic 400 100px "Bodoni Moda"')]) : Promise.resolve();
    load.catch(() => {}).finally(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 9], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      {fontsReady && <Cloud key={count} count={count} arcade={arcade} reduceMotion={reduceMotion} buildForms={forms} cycle={4.5} size={0.06} hitRadius={1.8} sway={0.3} />}
    </Canvas>
  );
}
