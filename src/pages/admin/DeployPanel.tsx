import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Loader2, Info } from 'lucide-react';
import { fetchDeployStatus, triggerRebuild, type DeployStatus } from '../../api/adminBlogs';

function timeAgo(iso?: string): string {
  if (!iso) return '';
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return new Date(iso).toLocaleString();
}

/**
 * Shows whether the public site rebuild (Vercel deploy hook) last succeeded,
 * and lets the admin retry it. Saving a published post triggers it automatically.
 */
export default function DeployPanel({ refreshKey = 0 }: { refreshKey?: number }) {
  const [status, setStatus] = useState<DeployStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(() => {
    fetchDeployStatus().then(setStatus).catch(() => setStatus(null));
  }, []);

  useEffect(() => {
    load();
    // the hook runs in the background after a save; re-check shortly after
    const t = setTimeout(load, 5000);
    return () => clearTimeout(t);
  }, [load, refreshKey]);

  const handleRebuild = async () => {
    setBusy(true);
    setMessage(null);
    try {
      setStatus(await triggerRebuild());
      setMessage('Rebuild started. The live blog updates in about 1–2 minutes.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Rebuild failed');
      load();
    } finally {
      setBusy(false);
    }
  };

  if (!status) return null;

  let icon = <Info size={16} style={{ color: 'var(--text-secondary)' }} />;
  let text = 'No rebuild requested yet.';
  if (!status.configured) {
    icon = <AlertTriangle size={16} style={{ color: '#fbbf24' }} />;
    text = 'Automatic rebuilds are off: VERCEL_DEPLOY_HOOK_URL is not set on the server.';
  } else if (status.last_status === 'failed') {
    icon = <AlertTriangle size={16} style={{ color: '#f87171' }} />;
    text = `Last rebuild failed ${timeAgo(status.last_attempt_at)}: ${status.last_error ?? 'unknown error'}. Your content is saved. Retry below.`;
  } else if (status.last_status === 'running') {
    icon = <Loader2 size={16} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />;
    text = 'Requesting rebuild…';
  } else if (status.last_status === 'ok') {
    icon = <CheckCircle2 size={16} style={{ color: '#34d399' }} />;
    text = `Last rebuild requested ${timeAgo(status.last_success_at)}${status.last_reason ? ` (${status.last_reason})` : ''}.`;
  }

  return (
    <div className="glass-card px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <span className="mt-0.5 shrink-0">{icon}</span>
        <div>
          <p>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Live site: </span>
            {text}
          </p>
          {message && <p className="mt-1" style={{ color: 'var(--text-primary)' }}>{message}</p>}
        </div>
      </div>
      {status.configured && (
        <button type="button" onClick={handleRebuild} disabled={busy} className="btn-secondary text-sm shrink-0">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} aria-hidden="true" />}
          <span>Rebuild site</span>
        </button>
      )}
    </div>
  );
}
