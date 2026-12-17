// Фото товаров лежат на UploadThing в полном размере (часто по несколько мегабайт).
// Отдаём их через оптимизатор картинок Vercel: он уменьшает фото под ширину
// карточки, переводит в WebP/AVIF и кэширует на CDN. Чужие адреса не трогаем.

const HOSTS = [/^utfs\.io$/, /\.ufs\.sh$/];
const WIDTHS = [384, 640, 828, 1080, 1200];

function allowed(src: string) {
  try {
    const u = new URL(src);
    return u.protocol === 'https:' && HOSTS.some(h => h.test(u.hostname));
  } catch {
    return false;
  }
}

export function optimized(src: string, w: number) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}

/** src, srcSet и sizes для обычного <img>. sizes: ширина картинки на экране, как в CSS. */
export function photo(src: string, sizes: string, max = 1200) {
  if (!src || !allowed(src)) return { src };
  const ws = WIDTHS.filter(w => w <= max);
  return {
    src: optimized(src, ws[ws.length - 1]),
    srcSet: ws.map(w => `${optimized(src, w)} ${w}w`).join(', '),
    sizes,
  };
}
