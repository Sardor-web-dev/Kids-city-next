import { ldJson } from '@/lib/seo';

/** Разметка schema.org для поисковиков и ИИ-ассистентов. */
export default function JsonLd({ graph }: { graph: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(graph) }} />;
}
