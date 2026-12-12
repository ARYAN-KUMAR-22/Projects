import { useCloud } from './lib/cloud';

const LABEL: Record<string, string> = {
  local: 'Saved on this device',
  'signed-out': 'Not signed in',
  loading: 'Loading your data…',
  syncing: 'Saving…',
  synced: 'Saved to your account',
  offline: 'Offline: saved on this device, will upload later',
  error: 'Could not save to your account',
};

export default function SyncBadge() {
  const c = useCloud();
  if (!c.enabled) return null;
  return (
    <button className={`sync ${c.status}`} onClick={c.syncNow} title={c.error || (c.lastSynced ? `Last saved ${new Date(c.lastSynced).toLocaleTimeString()}` : '')}>
      <span className="dot2" aria-hidden="true" />{LABEL[c.status]}{c.status === 'error' ? ' · retry' : ''}
    </button>
  );
}
