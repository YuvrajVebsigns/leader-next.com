type PageLoaderProps = {
  label: string;
  size?: 'small' | 'medium';
};

export default function PageLoader({ label, size = 'medium' }: PageLoaderProps) {
  const sizeClass = size === 'small' ? 'h-5 w-5 border-2' : 'h-10 w-10 border-4';

  return (
    <div className="flex items-center justify-center" role="status" aria-label={label}>
      <span
        aria-hidden="true"
        className={`${sizeClass} animate-spin rounded-full border-[#8e0101]/20 border-t-[#8e0101]`}
      />
    </div>
  );
}
