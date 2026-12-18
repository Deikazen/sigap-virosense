import { type ReactNode } from 'react';

export default function AdminAlert({
  type,
  children,
}: {
  type: 'success' | 'error';
  children: ReactNode;
}) {
  const style =
    type === 'success'
      ? 'bg-[#e8f6ee] text-[#1d6a41] border border-[#bfe3cf]'
      : 'bg-[#fdeceb] text-[#a12c2c] border border-[#f3c6c2]';

  return (
    <div className={`mb-4 p-4 rounded-xl border text-sm font-semibold ${style}`} role="alert">
      {children}
    </div>
  );
}
