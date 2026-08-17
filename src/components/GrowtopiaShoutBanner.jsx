import React, { useEffect } from 'react';
import { Megaphone } from 'lucide-react';

export default function GrowtopiaShoutBanner({ shout, onClear }) {
  useEffect(() => {
    if (shout) {
      const timer = setTimeout(() => {
        onClear();
      }, 5000); // 5 seconds display
      return () => clearTimeout(timer);
    }
  }, [shout, onClear]);

  if (!shout) return null;

  return (
    <div className="gt-shout-container">
      <div className="gt-shout-bubble">
        <div className="gt-shout-icon">
          <Megaphone size={18} />
        </div>
        <div className="gt-shout-text">
          <span className="gt-shout-tag">[WORLD SHOUT]</span>{' '}
          <strong className="gt-shout-player">{shout.player || 'Store Owner'}</strong>:{' '}
          <span className="gt-shout-msg">
            "Selling <strong>{shout.itemName}</strong> for <strong>{shout.priceRate}</strong>!"
          </span>
        </div>
        <button className="gt-shout-close" onClick={onClear}>✕</button>
      </div>
    </div>
  );
}
