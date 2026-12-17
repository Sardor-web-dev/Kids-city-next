import { getTranslations } from 'next-intl/server';
import StatusPage from '@/components/store/StatusPage';

export default async function NotFound() {
  const t = await getTranslations('Store');
  return <StatusPage big="404" title={t('notFoundTitle')} text={t('notFoundText')} />;
}
