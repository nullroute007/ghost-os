import React from 'react';
import { CctvFeed } from '../apps/CctvFeed';

export const PipSurveillance: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;
  return (
    <div className="fixed bottom-20 right-4 z-30 w-52 h-32 ghost-panel corner-brackets overflow-hidden shadow-2xl">
      <CctvFeed />
    </div>
  );
};
