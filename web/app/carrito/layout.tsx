import { notFound } from 'next/navigation';
import { catalogMode } from '@/lib/store-config';

/** Modo catálogo: no hay carrito ni pago, así que la ruta no existe. */
export default function Layout({ children }: { children: React.ReactNode }) {
  if (catalogMode) notFound();
  return children;
}
