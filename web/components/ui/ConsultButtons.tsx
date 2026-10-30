import { instagramChatUrl, whatsappChatUrl } from '@/lib/store-config';

interface ConsultButtonsProps {
  productName: string;
  /** URL pública del producto, que viaja en el mensaje de WhatsApp. */
  productUrl: string;
}

/** Reemplaza al carrito en modo catálogo: lleva al chat para pedir la prenda. */
export function ConsultButtons({ productName, productUrl }: ConsultButtonsProps) {
  const whatsapp = whatsappChatUrl(productName, productUrl);
  const instagram = instagramChatUrl();
  if (!whatsapp && !instagram) return null;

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
      {instagram && (
        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-full border border-tierra-500 px-8 py-3 text-sm font-medium uppercase tracking-wide text-tierra-600 transition-colors hover:bg-tierra-50"
        >
          Consultar por Instagram
        </a>
      )}
    </div>
  );
}
