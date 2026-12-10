export const QUICK_REPLY_SETS = {
  test: [
    'I tried it and it works now, thank you.',
    "I tried it and it still doesn't work.",
    'I need more time to test.',
  ],
  permission: [
    "OK, I'll wait for the permission prompt.",
    'When do you plan to connect?',
    'Please tell me before you connect.',
  ],
  restart: [
    'I restarted it and it works now.',
    'I restarted it and the problem is still there.',
  ],
  resolved: [
    'Thank you, it is fixed.',
    'It is still not working.',
  ],
  default: [
    'Thank you!',
    'Any update on this?',
    'Can you explain what you found?',
  ],
};

export function getQuickReplies({ status, items }) {
  if (status === 'Closed' || status === 'New') return [];

  const lastMessage = [...(items || [])].reverse().find((item) => item.type === 'message');
  if (!lastMessage) return [];

  const isFromIT =
    lastMessage.sender !== 'employee' &&
    lastMessage.author_id !== 'elena';
  if (!isFromIT) return [];

  const text = String(lastMessage.text || lastMessage.note || '').toLowerCase();

  if (/test|try|verify|check/.test(text)) {
    return QUICK_REPLY_SETS.test;
  }
  if (/connect to your computer|prompt|approve/.test(text)) {
    return QUICK_REPLY_SETS.permission;
  }
  if (status === 'Resolved') {
    return QUICK_REPLY_SETS.resolved;
  }
  if (/restart|sign in/.test(text)) {
    return QUICK_REPLY_SETS.restart;
  }
  return QUICK_REPLY_SETS.default;
}
