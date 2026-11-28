import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  title,
  className = '',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FCE7F3] via-[#FAF6FB] to-[#EDE9FE] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="h-12 w-12 text-[#86198F]/60 mb-3"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 32c6 0 11-3 16-8s10-7 16-5c2 1 3 3 2 5-2 4-8 10-18 11-7 .7-13-.5-16-3z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 26c1.5-4.5 4.5-8 8.5-9.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-display text-sm font-semibold text-[#3B1D5E]">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
