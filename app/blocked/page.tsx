import { getTranslations } from 'next-intl/server';
import StatusPage from '@/components/store/StatusPage';

export default async function BlockedPage() {
  const t = await getTranslations('Store');
  return <StatusPage title={t('blockedTitle')} text={t('blockedText')} />;
}
