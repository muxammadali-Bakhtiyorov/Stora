import React, {useState} from 'react';
import {Package} from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({src, alt, className = ''}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-slate-100 dark:bg-[#162848] flex items-center justify-center text-slate-400 dark:text-[#6B82AA] ${className}`}
        aria-label={alt}
      >
        <Package className="w-6 h-6" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-slate-100 dark:bg-[#162848] ${className}`}
    />
  );
};
