import { home } from '@/content/home';
import { nosotros } from '@/content/nosotros';

/** Textos originales de la portada y de Nosotros: la app admin los muestra como base para editar. */
export function GET() {
  return Response.json({
    'home.eyebrow': home.eyebrow,
    'home.intro': home.intro,
    'home.latestEyebrow': home.latestEyebrow,
    'home.latestTitle': home.latestTitle,
    'nosotros.eyebrow': nosotros.eyebrow,
    'nosotros.title': nosotros.title,
    'nosotros.paragraphs': nosotros.paragraphs.join('\n\n'),
  });
}
