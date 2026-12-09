import { notFound } from 'next/navigation';
import JuryDetailClient from './JuryDetailClient';

type JuryDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function JuryDetailPage({ params }: JuryDetailPageProps) {
  const { slug } = await params;

  if (!/^jury(?:-|$)/i.test(slug)) {
    notFound();
  }

  return <JuryDetailClient slug={slug} />;
}
