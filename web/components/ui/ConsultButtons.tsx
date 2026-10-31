import { whatsappChatUrl } from '@/lib/store-config';

interface ConsultButtonsProps {
  productName: string;
  /** URL pública del producto, que viaja en el mensaje de WhatsApp. */
  productUrl: string;
  /** Publicación de Instagram de la prenda (opcional): solo para verla, no es canal de contacto. */
  instagramUrl?: string;
}

/** Reemplaza al carrito en modo catálogo: WhatsApp es el canal para pedir la prenda. */
export function ConsultButtons({ productName, productUrl, instagramUrl }: ConsultButtonsProps) {
  const whatsapp = whatsappChatUrl(productName, productUrl);
  if (!whatsapp && !instagramUrl) return null;

  return (
    <div className="flex w-full flex-col gap-2">
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-full bg-tierra-500 px-8 py-3 text-sm font-medium uppercase tracking-wide text-white transition-colors hover:bg-tierra-600"
        >
          Consultar por WhatsApp
        </a>
      )}
      {instagramUrl && (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-full border border-tierra-500 px-8 py-3 text-sm font-medium uppercase tracking-wide text-tierra-600 transition-colors hover:bg-tierra-50"
        >
          Ver en Instagram
        </a>
      )}
    </div>
  );
}
