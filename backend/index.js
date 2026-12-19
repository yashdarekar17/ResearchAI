const express = require('express');
const cors = require('cors');
const app = express();
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');
const pdfParser = require('pdf-parse');
require('dotenv').config()
const { GoogleGenAI } = require('@google/genai');
const Groq = require('groq-sdk');
const { storeChunkEmbeddings, querySimilarChunks } = require('./weaviate');
const path = require('path');
const mammoth = require('mammoth');
const connectDB = require('./db')
const { pool } = connectDB;
const chatRoutes = require('./routes/chatRoutes');
const authroutes = require('./routes/authRoutes')

const allowedOrigin =[
  'http://localhost:3000' ,
  'https://research-ai-wine.vercel.app'
]
app.use(cors({ 
  origin: allowedOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],

 }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(chatRoutes);
app.use(authroutes);


const groq = new Groq({
  api_key: process.env.GROQ_API_KEY
})

const ai = new GoogleGenAI({
  api_key: process.env.GEMINI_API_KEY
})

async function createEmbeddings(text) {
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents: text,
  });

  return response.embeddings[0].values;
}

const upload = multer({ dest: "uploads/" })

async function extractText(filePath, fileName) {
  const extension = path.extname(fileName).toLowerCase();

  if (extension === '.pdf') {
    const databuffer = fs.readFileSync(filePath);
    const pdfdata = await pdfParser(databuffer);
    return pdfdata.text;
  } else if (extension === '.docx') {
    const result = await mammoth.extractRawText({
      path: filePath
    })
    return result.value;
  } else if (extension === '.txt') {
    return fs.readFileSync(filePath, 'utf-8');
  } else {
    throw new Error('Unsupported file format');
  }

}


app.post('/upload', upload.single("document"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a document"
      });
    }

    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        message: "userId is required"
      });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const fileType = path.extname(fileName).toLowerCase();

    const text = await extractText(filePath, fileName);

    const chunks = text
      .split("\n\n")
      .filter(chunk => chunk.trim() !== "");

    if (chunks.length === 0) {
      return res.status(400).json({
        message: "No text found in document"
      });
    }

    const chunkembedding = [];

    for (const chunk of chunks) {
      const embedding = await createEmbeddings(chunk);

      chunkembedding.push({
        text: chunk,
        embedding
      });
    }

    const documentId = crypto.randomUUID();

    const storageResult = await storeChunkEmbeddings(
      chunkembedding,
      {
        documentId,
        fileName
      }
    );

    // Save document metadata in PostgreSQL
    await pool.query(
      `INSERT INTO documents
       (document_id, user_id, file_name, file_type)
       VALUES ($1, $2, $3, $4)`,
      [documentId, userId, fileName, fileType]
    );

    return res.status(201).json({
      message: "Document uploaded successfully",
      documentId,
      fileName,
      fileType,
      totalChunks: chunks.length,
      insertedCount: storageResult.insertedCount
    });

  } catch (err) {
    console.error("UPLOAD ERROR:", err);

    return res.status(500).json({
      message: err.message || "Document upload failed"
    });
  }
});


app.post('/ask', async (req, res) => {
  try {
    const { question, documentId, conversationId, userId } = req.body;

    if (!question || !documentId || !conversationId || !userId) {
      return res.status(400).json({
        message: "question, documentId, conversationId and userId are required"
      });
    }

    const convCheck = await pool.query(
      `SELECT id FROM conversations WHERE id = $1 AND user_id = $2 AND document_id = $3`,
      [conversationId, userId, documentId]
    );

    if (convCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Conversation not found for this user and document"
      });
    }

    await pool.query(
      `INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)`,
      [conversationId, 'user', question]
    );

    const questionEmbeddings = await createEmbeddings(question);
    const matches = await querySimilarChunks(questionEmbeddings, {
      limit: 5,
      documentId,
    });

    const context = matches.map((item) => item.properties.text).join("\n\n");
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: "Answer the question using only the provided document context. If the answer is not available, say so."
        },
        {
          role: "user",
          content: `Context:\n${context}\n\nQuestion: ${question}`
        }
      ]
    });

    const answer = response.choices[0].message.content;

    await pool.query(
      `INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)`,
      [conversationId, 'assistant', answer]
    );

    await pool.query(
      `UPDATE conversations SET updated_at = NOW() WHERE id = $1`,
      [conversationId]
    );

    res.json({
      answer
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Internal server error" });
  }
})

app.listen(4000, () => {
  console.log("server running successfully")
  })

connectDB()




