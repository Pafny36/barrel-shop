import React, { useState } from 'react';

export default function ImageLoader({ src, alt }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div style={{ 
      position: 'relative', 
      width: '100%', 
      height: '200px', 
      backgroundColor: '#f1f5f9', 
      borderRadius: '8px', 
      overflow: 'hidden' 
    }}>
      <img
        src={src}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.4s ease-in-out' // Красивое плавное появление
        }}
      />
    </div>
  );
}
