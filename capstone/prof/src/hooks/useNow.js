import { useEffect, useState } from 'react';

const START_HOUR = 15;
const START_MINUTE = 18;

function createMockStart() {
  const start = new Date();
  start.setHours(START_HOUR, START_MINUTE, 0, 0);
  return start;
}

export default function useNow(resetSignal = 0) {
  const [now, setNow] = useState(() => createMockStart());

  useEffect(() => {
    const startedAt = Date.now();
    const mockStart = createMockStart();
    const tick = () => setNow(new Date(mockStart.getTime() + Date.now() - startedAt));
    const interval = setInterval(tick, 1000);
    tick();
    return () => clearInterval(interval);
  }, [resetSignal]);

  return now;
}
