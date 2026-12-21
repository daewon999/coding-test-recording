import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyCodeButton({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'success' | 'error'>('idle');
  const copying = useRef(false);
  const mounted = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(resetTimer.current);
    };
  }, []);

  async function handleCopy() {
    if (!code?.trim() || copying.current) return;
    copying.current = true;
    clearTimeout(resetTimer.current);
    setStatus('copying');

    try {
      await navigator.clipboard.writeText(code);
      if (!mounted.current) return;
      setStatus('success');
      resetTimer.current = setTimeout(() => setStatus('idle'), 2000);
    } catch {
      if (mounted.current) setStatus('error');
    } finally {
      copying.current = false;
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleCopy}
        disabled={!code?.trim() || status === 'copying'}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'success' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">
          {status === 'success' ? '복사 완료!' : status === 'copying' ? '복사 중...' : '코드 복사'}
        </span>
      </button>
      {status === 'error' && (
        <p role="alert" className="max-w-64 text-sm text-red-700">
          코드를 복사하지 못했습니다. 코드를 직접 선택해 복사해 주세요.
        </p>
      )}
    </div>
  );
}
