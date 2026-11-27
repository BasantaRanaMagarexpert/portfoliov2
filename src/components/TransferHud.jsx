import { DEVICES } from '../data/lab.js';
import { useLab } from '../store/labStore.js';
import { closeDevice } from '../store/controller.js';

const STATUS = {
  preparing: { text: 'Preparing data...', link: 'Opening session' },
  sending: { text: 'Sending packets...', link: 'Connected' },
  forwarding: { text: 'Switch forwarding packets...', link: 'Connected' },
  receiving: { text: 'Receiving packets...', link: 'Connected' },
  success: { text: 'Data transfer successful', link: 'Transfer complete' },
};

/** Technical status panel shown during every device-to-device transfer. All values are simulated. */
export default function TransferHud() {
  const transfer = useLab((s) => s.transfer);
  if (!transfer) return null;

  const status = STATUS[transfer.stage] || STATUS.preparing;
  const from = DEVICES[transfer.from];
  const to = DEVICES[transfer.to];
  const ok = transfer.stage === 'success';

  return (
    <aside className={`hud${ok ? ' is-ok' : ''}`} aria-live="polite" aria-label="Network transfer status">
      <div className="hud-head">
        <div>
          <p className="hud-kicker">Network transfer</p>
          <p className="hud-status">{status.text}</p>
        </div>
        <button type="button" className="hud-cancel" aria-label="Cancel transfer and return to the overview" onClick={closeDevice}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      </div>

      <p className="hud-route">{transfer.route.map((id) => DEVICES[id].name).join('  →  ')}</p>

      <dl className="hud-list">
        <div>
          <dt>Source IP</dt>
          <dd>{from.ip}</dd>
        </div>
        <div>
          <dt>Destination IP</dt>
          <dd>{to.ip}</dd>
        </div>
        <div>
          <dt>Protocol</dt>
          <dd>{to.protocol}</dd>
        </div>
        <div>
          <dt>Packets</dt>
          <dd>
            {transfer.sent} / {transfer.total}
          </dd>
        </div>
        <div>
          <dt>Connection</dt>
          <dd className={ok ? 'is-ok' : ''}>{status.link}</dd>
        </div>
      </dl>

      <div className="hud-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={transfer.progress}>
        <span style={{ width: `${transfer.progress}%` }} />
      </div>
      <div className="hud-foot">
        <span>{transfer.progress}%</span>
        <span>Simulated values</span>
      </div>
    </aside>
  );
}
