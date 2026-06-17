import { useEffect, useRef } from 'react';
import katex from 'katex';

interface LatexProps {
  math: string;
  block?: boolean;
}

export default function Latex({ math, block = false }: LatexProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, {
          displayMode: block,
          throwOnError: false,
        });
      } catch (err) {
        console.error("KaTeX rendering error: ", err);
      }
    }
  }, [math, block]);

  return <span ref={containerRef} className="inline-block" />;
}
