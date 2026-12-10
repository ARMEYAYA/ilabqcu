import { Router } from 'express';
import {
  claimProfThread,
  createProfThread,
  getAdminUnreadCount,
  getProfThread,
  listProfThreads,
  listReceivedMessages,
  listSentMessages,
  markMessageRead,
  markProfThreadRead,
  replyToProfThread,
  sendTerminalMessage,
  streamMessageUpdates,
  updateProfThreadStatus,
} from '../controllers/profMessageController.js';

const router = Router();

// Identity-based threaded professor/admin messaging routes
router.get('/stream', streamMessageUpdates);
router.get('/threads', listProfThreads);
router.get('/threads/:id', getProfThread);
router.post('/threads', createProfThread);
router.post('/threads/:id/reply', replyToProfThread);
router.patch('/threads/:id/claim', claimProfThread);
router.patch('/threads/:id/status', updateProfThreadStatus);
router.patch('/threads/:id/read', markProfThreadRead);
router.get('/unread-count', getAdminUnreadCount);

// Legacy terminal-based routes
router.get('/received', listReceivedMessages);
router.get('/sent', listSentMessages);
router.post('/', sendTerminalMessage);
router.patch('/:id/read', markMessageRead);

export default router;
