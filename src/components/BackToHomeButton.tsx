import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

type BackToHomeButtonProps = {
  className?: string;
};

export default function BackToHomeButton({ className = '' }: BackToHomeButtonProps) {
  return (
    <Link href="/" className={`backbutton ${className}`.trim()} aria-label="Back to home">
      <span className="backbutton-icon">
        <ArrowLeft size={18} aria-hidden="true" />
      </span>
      <span>Back</span>
    </Link>
  );
}
