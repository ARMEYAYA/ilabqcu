import Icon from '../../components/Icon';
import ActiveSessionBanner from '../../components/ActiveSessionBanner';
import PendingAccessRequest from '../../components/PendingAccessRequest';
import ActivePermissionWindow from '../../components/ActivePermissionWindow';
import RecentUpdates from '../../components/RecentUpdates';
import HelpCta from '../../components/HelpCta';
import { useApp } from '../../store/appContext';
import { useEffect, useRef } from 'react';

export default function Home() {
  const {
    device,
    activeSession,
    setActiveSession,
    permissionWindow,
    setPermissionWindow,
    pendingRequest,
    setPendingRequest,
    sessionToast,
    endSession,
    allowSingleSession,
    denyPendingRequest,
    cancelPermission,
    now,
    resetDemo,
    computerState,
    setComputerState,
    loadState,
    setLoadState,
    welcomeDismissed,
    dismissWelcome,
    expirePendingRequest,
    permissionWindowEnded,
    announceNewRequest,
    startSessionUnderWindow,
  } = useApp();
  const initialLoadStartedRef = useRef(false);

  useEffect(() => {
    if (!initialLoadStartedRef.current) {
      initialLoadStartedRef.current = true;
      setLoadState('loading');
    }
  }, [setLoadState]);

  useEffect(() => {
    if (loadState !== 'loading') return undefined;
    const timer = setTimeout(() => setLoadState('ready'), 400);
    return () => clearTimeout(timer);
  }, [loadState, setLoadState]);

  useEffect(() => {
    if (pendingRequest.isPending) announceNewRequest();
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
      ? 'Good afternoon'
      : 'Good evening';
  const permissionEnded = permissionWindow.isActive && now.getHours() >= 17;

  const handleStartDevWindow = () => {
    const endAt = new Date(now);
    endAt.setHours(17, 0, 0, 0);
    setPermissionWindow({
      isActive: true,
      mode: 'control',
      endAt: endAt.toISOString(),
      author: 'Granted by you',
    });
    setPendingRequest((prev) => ({ ...prev, isPending: false }));
  };

  // An active window covers Admin requests only.
  const isCoveredByPermission =
    pendingRequest.requester?.role !== 'Technician' &&
    permissionWindow.isActive;

  // Technician sessions require Admin approval + employee permission (team decision, deviates from briefing section 9).
  // Dev-only toggle switches the pending request and active banner between Admin and Technician variants.
  const handleCycleSessionMode = () => {
    const isTechnician = pendingRequest.requester?.role === 'Technician';
    if (!isTechnician) {
      setPendingRequest((prev) => ({
        ...prev,
        isPending: true,
        requester: { name: 'Marcus Cole', role: 'Technician' },
        adminApproved: true,
      }));
      setActiveSession((prev) => ({
        ...prev,
        adminName: 'Marcus Cole',
        operatorRole: 'Technician',
        mode: 'control',
        authorization: 'admin_approval_and_employee_consent',
      }));
    } else {
      setPendingRequest((prev) => ({
        ...prev,
        isPending: true,
        requester: { name: 'IT Admin Maria', role: 'Admin' },
        adminApproved: false,
      }));
      setActiveSession((prev) => ({
        ...prev,
        adminName: 'Maria',
        operatorRole: 'Admin',
        mode: 'control',
        authorization: 'employee_consent',
      }));
    }
  };

  if (loadState === 'loading') {
    return (
      <div aria-busy="true" className="max-w-[1020px] mx-auto w-full flex flex-col gap-space-xl">
        <div className="h-24 rounded-xl bg-surface-container-high" />
        <div className="h-56 rounded-xl bg-surface-container-high" />
        <div className="h-44 rounded-xl bg-surface-container-high" />
      </div>
    );
  }

  if (loadState === 'error') {
    return (
      <div role="alert" className="max-w-[1020px] mx-auto w-full rounded-xl bg-surface-container p-space-xl text-center">
        <Icon name="error" size={28} className="text-error mx-auto" />
        <h1 className="text-headline-md font-semibold mt-space-sm">We couldn't load your information</h1>
        <p className="text-body-default text-on-surface-variant mt-space-xs">Check your connection and try again.</p>
        <button type="button" onClick={() => { setLoadState('loading'); setTimeout(() => setLoadState('ready'), 400); }} className="mt-space-md px-space-lg py-space-sm rounded-lg bg-surface-container-high text-body-medium">
          <Icon name="refresh" size={18} className="inline mr-1" /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1020px] mx-auto w-full flex flex-col gap-space-xl">

      {/* 1. Page Header */}
      <section className="flex flex-col">
        {/* Eyebrow: green dot + MY COMPUTER */}
        <div className="flex items-center gap-2 mb-space-xs text-tertiary select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
          <span className="text-label-caps font-semibold uppercase tracking-wider">
            MY COMPUTER
          </span>
        </div>

        {/* Title: Time-based greeting */}
        <h1 className="text-display-lg text-on-surface font-semibold tracking-tight leading-tight">
          {greeting}, Elena
        </h1>

        {/* Subtitle (SOC Compliance badge deleted per requirement A3, subtitle updated per A5) */}
        <p className="text-body-default text-on-surface-variant max-w-2xl leading-relaxed mt-1">
          Remote help only starts after you allow it. You can end any session at any time.
        </p>
      </section>

      {import.meta.env.DEV && !permissionWindow.isActive && (
        <button
          type="button"
          onClick={handleStartDevWindow}
          className="self-start text-[10px] text-outline font-code px-2 py-1 rounded bg-surface-container-lowest hover:text-on-surface border border-outline-variant/30"
        >
          Start with active window until 5:00 PM
        </button>
      )}

      {!welcomeDismissed && computerState !== 'unlinked' && (
        <section className="rounded-xl bg-surface-container-low p-space-lg shadow-sm flex items-start gap-space-md">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0"><Icon name="waving_hand" size={24} /></div>
          <div className="flex-1">
            <h2 className="text-headline-sm font-semibold">Welcome, Elena. Here is what you can do</h2>
            <div className="mt-space-sm space-y-1 text-body-default text-on-surface-variant">
              <p><Icon name="check_circle" size={16} className="text-tertiary inline mr-2" />Allow or deny requests from IT to connect to your computer.</p>
              <p><Icon name="check_circle" size={16} className="text-tertiary inline mr-2" />Send a help request and follow IT's replies.</p>
              <p><Icon name="check_circle" size={16} className="text-tertiary inline mr-2" />See every connection to your computer in My Remote Session History.</p>
            </div>
            <button type="button" onClick={dismissWelcome} className="mt-space-md px-space-md py-space-sm rounded-lg bg-surface-container-high text-body-medium">Got it</button>
          </div>
          <button type="button" aria-label="Dismiss welcome" onClick={dismissWelcome} className="min-h-11 min-w-11 rounded-lg flex items-center justify-center"><Icon name="close" size={18} /></button>
        </section>
      )}

      {/* 2. Active Session Banner */}
      {computerState === 'online' && activeSession.isActive && (
        <section>
          <ActiveSessionBanner
            mode={activeSession.mode}
            adminName={activeSession.adminName}
            operatorRole={activeSession.operatorRole}
            authorization={activeSession.authorization}
            initialSeconds={activeSession.initialSeconds}
            onEnd={(sec) => endSession(sec)}
            onChangeMode={handleCycleSessionMode}
            viaWindow={activeSession.viaWindow}
            windowEndAt={permissionWindow.endAt}
            onStartUnderWindow={startSessionUnderWindow}
            windowEnabled={permissionWindow.isActive && !permissionEnded}
          />
        </section>
      )}

      {/* 3. Pending Access Request Hero Card */}
      {/* If covered by active permission window, suppressed per requirement C8 */}
      {computerState === 'online' && pendingRequest.isPending && !isCoveredByPermission && (
        <section className={activeSession.isActive ? "!-mt-space-md" : ""}>
          <PendingAccessRequest
            reqId={pendingRequest.reqId}
            requester={pendingRequest.requester}
            mode={pendingRequest.mode}
            adminApproved={pendingRequest.adminApproved}
            reason={pendingRequest.reason}
            onAllowSingle={() =>
              allowSingleSession(
                pendingRequest.mode,
                pendingRequest.requester?.role === 'Technician'
                  ? 'admin_approval_and_employee_consent'
                  : 'employee_consent'
              )
            }
            onDeny={denyPendingRequest}
            onExpire={expirePendingRequest}
          />
        </section>
      )}

      {/* Notice if IT connected using active permission window */}
      {computerState === 'online' && pendingRequest.isPending && isCoveredByPermission && (
        <div className="bg-surface-container-high border-l-4 border-l-primary px-space-md py-space-sm rounded-lg flex items-center gap-space-sm text-body-default text-on-surface select-none">
          <Icon name="verified_user" size={18} className="text-primary" />
          <span>IT Admin Maria connected using your active permission.</span>
        </div>
      )}

      {/* 4. Active Permission Window */}
      {computerState !== 'unlinked' && permissionWindow.isActive && !permissionEnded && (
        <section>
          <ActivePermissionWindow
            mode={permissionWindow.mode}
            endAt={permissionWindow.endAt}
            author={permissionWindow.author}
            now={now}
            onCancel={cancelPermission}
            onEnd={permissionWindowEnded}
          />
        </section>
      )}

      {computerState === 'offline' && (
        <div className="text-body-sm text-on-surface-variant flex items-start gap-space-xs"><Icon name="info" size={16} /><span>Your computer is offline, so IT can't connect right now. Remote support works again when it is online.</span></div>
      )}

      {computerState === 'online' && !pendingRequest.isPending && (
        <div className="bg-surface-container-low rounded-xl p-space-lg shadow-sm flex items-center gap-space-md">
          <div className="w-10 h-10 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center"><Icon name="task_alt" size={20} /></div>
          <div><h2 className="text-headline-sm font-semibold">No requests waiting for you</h2><p className="text-body-sm text-on-surface-variant">IT will ask you here before connecting to your computer.</p></div>
        </div>
      )}

      {/* 6. Recent Updates & Notices (Shows first 3 items, no view all link) */}
      <section className="pt-space-xs">
        <RecentUpdates />
      </section>

      {/* 7. Help CTA Bar */}
      <section className="pt-space-xs">
        <HelpCta />
      </section>

      {permissionEnded && (
        <div className="bg-surface-container-high border-l-4 border-l-error px-space-md py-space-sm rounded-lg text-body-default text-on-surface">
          Permission window ended
        </div>
      )}

      {import.meta.env.DEV && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-space-xs">
          <button type="button" onClick={resetDemo} className="flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-surface-container-high text-body-sm text-on-surface shadow-xl"><Icon name="restart_alt" size={16} /> Reset demo</button>
          <select aria-label="Computer state" value={computerState} onChange={(event) => setComputerState(event.target.value)} className="rounded-lg bg-surface-container-high px-2 py-1 text-body-sm">
            <option value="online">Online</option><option value="offline">Offline</option><option value="unlinked">Unlinked</option>
          </select>
          <select aria-label="Load state" value={loadState} onChange={(event) => setLoadState(event.target.value)} className="rounded-lg bg-surface-container-high px-2 py-1 text-body-sm">
            <option value="ready">Ready</option><option value="loading">Loading</option><option value="error">Error</option>
          </select>
        </div>
      )}
    </div>
  );
}
