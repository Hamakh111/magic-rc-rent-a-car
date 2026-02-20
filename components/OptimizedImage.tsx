import React from 'react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  priority?: boolean;
}

/**
 * OptimizedImage component to handle lazy loading, decoding, and priority hints.
 * 
 * @param priority - If true, treats the image as critical (LCP candidate): eager load, sync decode, high priority.
 *                   If false (default), lazy loads with async decoding.
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  priority = false,
  className,
  ...props
}) => {
  return (
    <img
      {...props}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // @ts-ignore - fetchpriority is a valid attribute but might not be in all React TS definitions yet
      fetchPriority={priority ? "high" : "auto"}
    />
  );
};

export default OptimizedImage;