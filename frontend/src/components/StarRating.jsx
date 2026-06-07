import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, onRate, interactive = false }) {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          style={{ 
            cursor: interactive ? 'pointer' : 'default',
            display: 'inline-flex',
            alignItems: 'center'
          }}
          onClick={() => interactive && onRate && onRate(star)}
          onMouseEnter={() => interactive && setHoverRating(star)}
          onMouseLeave={() => interactive && setHoverRating(0)}
        >
          <Star
            size={interactive ? 24 : 18}
            fill={star <= displayRating ? '#f59e0b' : 'none'}
            color={star <= displayRating ? '#f59e0b' : '#4b5563'}
            style={{ 
              transition: 'transform 0.15s, color 0.15s',
              transform: interactive && star <= displayRating ? 'scale(1.05)' : 'none'
            }}
          />
        </span>
      ))}
    </div>
  );
}
