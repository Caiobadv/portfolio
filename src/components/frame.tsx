import Image from "next/image";
import clsx from "clsx";
import type { Shot } from "@/content/types";
import type { Locale } from "@/i18n/config";

type Props = {
  shot: Shot;
  locale: Locale;
  /** sizes do next/image (largura que a imagem ocupa no layout) */
  sizes: string;
  priority?: boolean;
  className?: string;
  /** recorta a imagem num aspect-ratio fixo (só browser/bare) */
  crop?: string;
};

/**
 * Moldura única para todos os prints do site.
 * browser: barra discreta com a URL (cosmética) · phone: aro de celular · bare: cartão claro para gráficos.
 */
export function Frame({ shot, locale, sizes, priority, className, crop }: Props) {
  const alt = shot.alt[locale];
  const frame = shot.frame ?? "browser";

  if (frame === "phone") {
    return (
      <div className={clsx("frame-phone", className)}>
        <Image
          src={shot.src}
          alt={alt}
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          quality={90}
          className="frame-img"
        />
      </div>
    );
  }

  if (frame === "bare") {
    return (
      <div className={clsx("frame-bare", className)} style={crop ? { aspectRatio: crop } : undefined}>
        <Image
          src={shot.src}
          alt={alt}
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          quality={90}
          className={clsx("frame-img", crop && "frame-img-cover")}
        />
      </div>
    );
  }

  return (
    <div className={clsx("frame-browser", className)}>
      <div className="frame-bar" aria-hidden="true">
        <span className="frame-dots">
          <i />
          <i />
          <i />
        </span>
        {shot.url ? <span className="frame-url">{shot.url}</span> : null}
      </div>
      <div className="frame-viewport" style={crop ? { aspectRatio: crop } : undefined}>
        <Image
          src={shot.src}
          alt={alt}
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          quality={90}
          className={clsx("frame-img", crop && "frame-img-cover")}
        />
      </div>
    </div>
  );
}
