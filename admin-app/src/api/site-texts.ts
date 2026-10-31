/**
 * Textos editables de la portada y de «Quiénes somos». Los que el dueño cambia
 * se guardan en el backend; los originales salen de la web (`/textos-base`).
 */
import { apiUrl } from './config';
import { apiJson } from './client';

export type SiteTextField = { key: string; label: string; multiline: boolean; hint?: string };

export const SITE_TEXT_SECTIONS: { title: string; fields: SiteTextField[] }[] = [
  {
    title: 'Portada',
    fields: [
      { key: 'home.eyebrow', label: 'Frase sobre el nombre', multiline: false },
      { key: 'home.intro', label: 'Texto de presentación', multiline: true },
      { key: 'home.latestEyebrow', label: 'Frase sobre «Últimas prendas»', multiline: false },
      { key: 'home.latestTitle', label: 'Título de las últimas prendas', multiline: false },
    ],
  },
  {
    title: 'Quiénes somos',
    fields: [
      { key: 'nosotros.eyebrow', label: 'Frase superior', multiline: false },
      { key: 'nosotros.title', label: 'Título', multiline: false },
      {
        key: 'nosotros.paragraphs',
        label: 'Historia',
        multiline: true,
        hint: 'Separa los párrafos con una línea en blanco.',
      },
    ],
  },
];

export type SiteTexts = Record<string, string>;

/** Textos originales del sitio; `{}` si la web no responde. */
export async function getBaseTexts(): Promise<SiteTexts> {
  try {
    const res = await fetch(`${apiUrl()}/textos-base`);
    return res.ok ? ((await res.json()) as SiteTexts) : {};
  } catch {
    return {};
  }
}

export async function getEditedTexts(): Promise<SiteTexts> {
  const res = await apiJson<{ texts: SiteTexts }>('/api/admin/site-texts/');
  return res.texts;
}

/** Guarda los textos; uno vacío vuelve al original. */
export async function saveTexts(texts: SiteTexts): Promise<SiteTexts> {
  const res = await apiJson<{ texts: SiteTexts }>('/api/admin/site-texts/', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts }),
  });
  return res.texts;
}
