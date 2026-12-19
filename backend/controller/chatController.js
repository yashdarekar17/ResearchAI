const { pool } = require('../db');

const createConversation = async (req, res) => {
    try {
        const { userId, documentId, title } = req.body;

        if (!userId || !documentId) {
            return res.status(400).json({
                message: 'userId and documentId are required',
            });
        }

        const conversationTitle =
            typeof title === 'string' && title.trim() ? title.trim() : 'New Conversation';

        const result = await pool.query(
            `INSERT INTO conversations (user_id, document_id, title)
             VALUES ($1, $2, $3)
             RETURNING id, user_id, document_id, title, created_at, updated_at`,
            [userId, documentId, conversationTitle]
        );

        return res.status(201).json({
            conversation: result.rows[0],
        });
    } catch (err) {
        console.error('Create conversation error:', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const getUserConversations = async (req, res) => {
    try {
        const { userId } = req.params;

        const result = await pool.query(
            `SELECT id, user_id, document_id, title, created_at, updated_at
             FROM conversations
             WHERE user_id = $1
             ORDER BY updated_at DESC`,
            [userId]
        );

        return res.status(200).json({
            conversations: result.rows,
        });
    } catch (err) {
        console.error('Get conversations error:', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const getConversationMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const userId = req.query.userId || (req.body && req.body.userId);

        if (!userId) {
            return res.status(400).json({
                message: 'userId is required',
            });
        }

        const ownershipCheck = await pool.query(
            `SELECT id FROM conversations WHERE id = $1 AND user_id = $2`,
            [conversationId, userId]
        );

        if (ownershipCheck.rows.length === 0) {
            return res.status(404).json({
                message: 'Conversation not found for this user',
            });
        }

        const result = await pool.query(
            `SELECT id, conversation_id, role, content, created_at
             FROM messages
             WHERE conversation_id = $1
             ORDER BY created_at ASC`,
            [conversationId]
        );

        return res.status(200).json({
            messages: result.rows,
        });
    } catch (err) {
        console.error('Get messages error:', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const deleteConversation = async (req, res) => {
    try {
        const { conversationId } = req.params;

        await pool.query(
            `DELETE FROM messages WHERE conversation_id = $1`,
            [conversationId]
        );

        const result = await pool.query(
            `DELETE FROM conversations WHERE id = $1 RETURNING id, user_id, document_id, title`,
            [conversationId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Conversation not found',
            });
        }

        return res.status(200).json({
            message: 'Conversation deleted successfully',
            conversation: result.rows[0],
        });
    } catch (err) {
        console.error('Delete conversation error:', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

const getUserDocuments = async (req, res) =>{
 try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT
         document_id AS "documentId",
         file_name AS "fileName",
         file_type AS "fileType",
         uploaded_at AS "uploadedAt"
       FROM documents
       WHERE user_id = $1
       ORDER BY uploaded_at DESC`,
      [userId]
    );

    return res.status(200).json({
      documents: result.rows
    });

  } catch (err) {
    console.error("GET DOCUMENTS ERROR:", err);

    return res.status(500).json({
      message: "Failed to retrieve documents"
    });
  }
} 

module.exports = {
    createConversation,
    getUserConversations,
    getConversationMessages,
    deleteConversation,
    getUserDocuments
};
