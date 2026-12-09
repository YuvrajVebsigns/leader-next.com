import PageLoader from '@/components/PageLoader';

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <PageLoader label="Loading page" />
    </div>
  );
}
