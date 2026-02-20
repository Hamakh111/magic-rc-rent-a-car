import React from 'react';
import './SkeletonLoader.css';

interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    borderRadius?: string | number;
    className?: string;
    variant?: 'text' | 'rect' | 'circle';
}

const SkeletonLoader: React.FC<SkeletonProps> = ({
    width = '100%',
    height = 20,
    borderRadius = 4,
    className = '',
    variant = 'rect'
}) => {
    const style: React.CSSProperties = {
        width,
        height,
        borderRadius: variant === 'circle' ? '50%' : borderRadius,
    };

    return (
        <div
            className={`skeleton-loader ${variant} ${className}`}
            style={style}
            aria-hidden="true"
        />
    );
};

export default SkeletonLoader;
