import React, { useState } from 'react';
export const CodeStudioApp: React.FC = () => {
  const [code, setCode] = useState('<h3>GHOST-OS v5</h3>');
  return (
    <div className="p-2 grid grid-cols-2 gap-2 h-full">
      <textarea value={code} onChange={(e) => setCode(e.target.value)} className="bg-black/60 p-2 text-xs font-mono" />
      <iframe title="preview" sandbox="allow-scripts" srcDoc={code} className="w-full h-full bg-black" />
    </div>
  );
};
