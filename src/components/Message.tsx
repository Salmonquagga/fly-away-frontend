import type { ReactNode } from 'react';

interface MessageProps {
  type: 'success' | 'error' | 'info';
  children: ReactNode;
}

export default function Message({ type, children }: MessageProps) {
  return <div className={`message message-${type}`}>{children}</div>;
}
