import type { ReactNode } from 'react';
import { NumberTicker } from '@/components/ui/number-ticker';
import { partirResaltado } from '../lib/resaltado';
import { usePreferencias } from '../contexto/preferencias';

/** Un título con firma (gusto-visual): [antes, palabra clave en el azul de la firma, después]. */
export function Firma({ partes }: { partes: readonly [string, string, string] }) {
  return <>{partes[0]}<span className="clave">{partes[1]}</span>{partes[2]}</>;
}

/** El resaltador (gusto-visual): la frase que importa, en negrita lila y sin bloque. */
export function Resaltado({ children }: { children: ReactNode }) {
  return <mark className="resaltado">{children}</mark>;
}

/** Un párrafo donde `==así==` se resalta. */
export function ConResaltado({ texto }: { texto: string }) {
  return <>{partirResaltado(texto).map((p, i) => (p.resaltado ? <Resaltado key={i}>{p.texto}</Resaltado> : p.texto))}</>;
}

/** Una cifra en cobalto que cuenta desde 0 la primera vez que se ve (NumberTicker de Magic UI, adaptado). */
export function Cifra({ valor, decimales, rotulo }: { valor: number; decimales: number; rotulo: string }) {
  const { idioma } = usePreferencias();
  return (
    <p className="cifra">
      <NumberTicker className="num" value={valor} decimalPlaces={decimales} idioma={idioma} />
      <span className="lbl">{rotulo}</span>
    </p>
  );
}
