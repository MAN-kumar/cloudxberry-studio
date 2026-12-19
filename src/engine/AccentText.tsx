import React from 'react';

export const renderAccentText = (
  text: string,
  accentWord: string | undefined,
  accentColor: string,
): React.ReactNode => {
  if (!accentWord || !accentWord.trim()) {
    return text;
  }
  const escaped = accentWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.split(regex).map((part, idx) =>
    part.toLowerCase() === accentWord.toLowerCase() ? (
      <span key={idx} style={{ color: accentColor }}>
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
};
