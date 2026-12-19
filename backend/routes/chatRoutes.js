const express = require('express');
const {
    createConversation,
    getUserConversations,
    getConversationMessages,
    deleteConversation,
    getUserDocuments
} = require('../controller/chatController');

const router = express.Router();

router.post('/conversations', createConversation);
router.get('/conversations/:userId', getUserConversations);
router.get('/conversations/:conversationId/messages', getConversationMessages);
router.delete('/conversations/:conversationId', deleteConversation);
router.get('/documents/:userId',getUserDocuments);

module.exports = router;
