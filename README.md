# ResearchAI – AI-Powered Document Research Assistant

ResearchAI is a Retrieval-Augmented Generation (RAG) based application that allows users to upload documents and ask questions about their content through an interactive chat interface. Instead of manually searching through lengthy documents, users can retrieve relevant information and get context-based answers using AI.

## 🚀 Features

- **Multi-Format Document Upload:** Upload PDF, DOCX, and TXT documents.
- **Text Extraction & Chunking:** Extracts document content and splits it into smaller chunks for efficient retrieval.
- **Vector Embeddings:** Uses Google's Gemini embedding model to generate 3072-dimensional vector embeddings.
- **Vector Database:** Stores document chunks and their embeddings in Weaviate.
- **Semantic Search:** Converts user questions into embeddings and retrieves relevant document chunks using vector similarity search.
- **AI-Powered Answers:** Uses Groq's GPT-OSS 120B model to generate answers based on retrieved document context.
- **User Authentication:** Manages user accounts using PostgreSQL.
- **Document Management:** Stores document information and associates uploaded documents with their respective users.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Vector Database | Weaviate |
| Embedding Model | Google Gemini Embeddings |
| LLM | Groq GPT-OSS 120B |
| Document Processing | pdf-parse, Mammoth.js |

## 🧠 How RAG Works in ResearchAI

ResearchAI follows a two-stage RAG workflow.

### 1. Document Processing & Storage

1. The user uploads a PDF, DOCX, or TXT document.
2. The backend extracts text from the uploaded document.
3. Extracted text is divided into smaller chunks.
4. Each chunk is converted into a 3072-dimensional embedding using Google's Gemini embedding model.
5. Document chunks, embeddings, and associated metadata are stored in Weaviate.

### 2. Question Answering & Retrieval

1. The user asks a question through the chat interface.
2. The question is converted into an embedding using the same Gemini embedding model.
3. Weaviate performs vector similarity search to find the most relevant document chunks.
4. The retrieved chunks are passed as context along with the user's question to Groq's GPT-OSS 120B model.
5. The LLM generates an answer based on the retrieved document content.
6. The generated answer is returned to the chat interface.

## 🏗️ Architecture

```text
                    USER
                      |
                      v
              Next.js Frontend
                      |
                      v
              Node.js + Express
                      |
             +--------+---------+
             |                  |
             v                  v
        PostgreSQL        Document Upload
        User Data               |
        Document Info           v
                          Text Extraction
                       (PDF / DOCX / TXT)
                                |
                                v
                           Text Chunking
                                |
                                v
                       Gemini Embeddings
                         (3072 Dimensions)
                                |
                                v
                            Weaviate
                       (Vector Storage)


              QUESTION ANSWERING FLOW

                         User Query
                              |
                              v
                      Gemini Embeddings
                              |
                              v
                      Weaviate Vector Search
                              |
                              v
                   Relevant Document Chunks
                              |
                              v
                      Groq GPT-OSS 120B
                              |
                              v
                       Generated Answer
                              |
                              v
                        Chat Interface
```

## 📂 Project Structure

```text
ResearchAI/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── uploads/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

*Note: Update the structure to match your actual repository.*

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- PostgreSQL
- Weaviate Cloud account
- Google Gemini API key
- Groq API key

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ResearchAI
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
WEAVIATE_URL=your_weaviate_cluster_url
WEAVIATE_API_KEY=your_weaviate_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

*Note: Environment variable names, ports, and development scripts should match your actual source code.*

## 🔐 Security

- API keys and database credentials are stored in environment variables.
- User accounts are managed through PostgreSQL.
- Uploaded documents are associated with their respective users.
- Environment files and uploaded documents should not be committed to the repository.


---

**ResearchAI – Upload documents, ask questions, and find answers using RAG.**
