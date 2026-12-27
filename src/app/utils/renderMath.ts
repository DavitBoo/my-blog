import katex from 'katex';

// Formato que genera el editor del panel (blog-dashboard/src/utils/mathHtml.ts), con el LaTeX
// codificado con encodeURIComponent
const MATH_REGEX = /<(span|div)\b([^>]*\bdata-type="(inline|block)-math"[^>]*)><\/\1>/gi;

const decodeLatex = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// Se renderiza en el servidor: el navegador solo recibe el HTML y el CSS de KaTeX
export const renderMath = (html: string) =>
  html.replace(MATH_REGEX, (_full, _tag, attrs: string, type: string) => {
    const latex = decodeLatex(attrs.match(/\bdata-latex="([^"]*)"/i)?.[1] ?? '');
    return katex.renderToString(latex, {
      displayMode: type.toLowerCase() === 'block',
      throwOnError: false,
    });
  });
