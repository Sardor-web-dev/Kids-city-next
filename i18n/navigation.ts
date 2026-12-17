import { createNavigation } from 'next-intl/navigation';
import { useLocale } from 'next-intl';
import { routing, localePath } from './routing';

export const { Link, usePathname, useRouter, getPathname, redirect } = createNavigation(routing);

/** Для обычных <a href>: возвращает путь с приставкой текущего языка. */
export function useLocalePath() {
  const locale = useLocale();
  return (path: string) => localePath(locale, path);
}
