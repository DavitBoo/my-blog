'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import 'katex/dist/katex.min.css';
import Carousel from './Carousel';
import type { ProcessedCarousel } from '@/app/utils/processPostContent';

interface ProcessedContentProps {
  html: string;
  carousels?: ProcessedCarousel[];
}

export default function ProcessedContent({ html, carousels = [] }: ProcessedContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [placedCarousels, setPlacedCarousels] = useState<
    { carousel: ProcessedCarousel; target: Element }[]
  >([]);

  // React 19 reescribe innerHTML si recibe un objeto nuevo aunque el texto sea el mismo, y eso
  // borraría los carruseles y los botones de copiar en cada render
  const contentHtml = useMemo(() => ({ __html: html }), [html]);

  // El HTML del artículo no pasa por React: cada carrusel se monta dentro de su marcador con un
  // portal para que aparezca en su sitio, aunque el marcador esté anidado en otro elemento
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    setPlacedCarousels(
      carousels.flatMap((carousel) => {
        const target = content.querySelector(`[data-carousel-id="${carousel.id}"]`);
        return target ? [{ carousel, target }] : [];
      }),
    );
  }, [html, carousels]);

  useEffect(() => {
    if (!contentRef.current) return;

    contentRef.current.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy-code-btn')) return;

      const btn = document.createElement('button');
      btn.textContent = 'Copiar';
      btn.className = 'copy-code-btn';
      btn.setAttribute('aria-label', 'Copiar código');
      btn.addEventListener('click', () => {
        const text = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
        navigator.clipboard
          .writeText(text)
          .then(() => {
            btn.textContent = '¡Copiado!';
            setTimeout(() => {
              btn.textContent = 'Copiar';
            }, 2000);
          })
          .catch(() => {
            btn.textContent = 'Error';
            setTimeout(() => {
              btn.textContent = 'Copiar';
            }, 2000);
          });
      });

      pre.appendChild(btn);
    });
  }, [html]);

  return (
    <div className="article-content">
      <div ref={contentRef} dangerouslySetInnerHTML={contentHtml} />
      {placedCarousels.map(({ carousel, target }) =>
        createPortal(<Carousel images={carousel.images} />, target, carousel.id),
      )}
    </div>
  );
}
