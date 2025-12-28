# Company Chatbot 🤖

A smart AI-powered chatbot built with Node.js, Groq LLM, and Pinecone vector database. This chatbot uses Retrieval-Augmented Generation (RAG) to answer questions based on your company's documentation.

![Company Chatbot UI](https://img.shields.io/badge/Node.js-v18+-green) ![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- 🎨 **Modern Chat UI** - Clean, responsive web interface
- 🤖 **AI-Powered Responses** - Uses Groq's LLM for intelligent answers
- 📚 **RAG Architecture** - Retrieval-Augmented Generation with Pinecone vector store
- 📄 **PDF Document Indexing** - Load and index company documents
- 🚀 **Fast & Efficient** - Built on Express.js with async handling
- 🔒 **Environment-based Config** - Secure API key management

## 🏗️ Architecture

This chatbot implements a complete **Retrieval-Augmented Generation (RAG)** pipeline:

```
                                    RAG PIPELINE
┌──────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│  1. DOCUMENT PREPARATION (Offline)                                      │
│  ┌─────────────┐      ┌─────────────┐      ┌─────────────┐            │
│  │  Company    │──┬──▶│   Text      │─────▶│  Embedding  │            │
│  │  Policy     │  │   │   Chunks    │      │   Model     │            │
│  │  Documents  │  │   │  (500 char) │      │ (MiniLM-L6) │            │
│  │  (PDF)      │  │   └─────────────┘      └─────────────┘            │
│  └─────────────┘  │                               │                     │
│                   │                               │ Vectors (384-dim)   │
│                   │                               ▼                     │
│                   │                        ┌─────────────┐             │
│                   │                        │  Pinecone   │             │
│                   │                        │   Vector    │             │
│                   │                        │  Database   │             │
│                   │                        └─────────────┘             │
│                   │                                                     │
│  ─────────────────┴────────────────────────────────────────────────    │
│                                                                          │
│  2. QUERY TIME (Online)                                                 │
│  ┌─────────────┐                                                        │
│  │   User      │  "How many paid leaves                                │
│  │   Question  │   are allowed?"                                       │
│  └──────┬──────┘                                                        │
│         │                                                               │
│         ▼                                                               │
│  ┌─────────────┐      ┌─────────────┐      ┌─────────────┐           │
│  │  Embedding  │─────▶│  Pinecone   │─────▶│  Retrieval  │           │
│  │   Model     │      │   Cosine    │      │  Top-3 Most │           │
│  │ (MiniLM-L6) │      │ Similarity  │      │  Relevant   │           │
│  └─────────────┘      │   Search    │      │   Chunks    │           │
│                       └─────────────┘      └──────┬──────┘           │
│                                                     │                   │
│         ┌───────────────────────────────────────────┘                   │
│         │                                                               │
│         ▼                                                               │
│  ┌─────────────────────────────────────────────────┐                   │
│  │          User Question + Retrieved Context      │                   │
│  │  "Question: How many paid leaves...             │                   │
│  │   Context: The company allows 24 paid leaves    │                   │
│  │   annually: 12 Casual, 6 Sick, 6 Privilege..."  │                   │
│  └──────────────────────┬──────────────────────────┘                   │
│                         │                                               │
│                         ▼                                               │
│                  ┌─────────────┐                                        │
│                  │   Groq LLM  │                                        │
│                  │  (GPT-OSS)  │                                        │
│                  └──────┬──────┘                                        │
│                         │                                               │
│                         ▼                                               │
│                  ┌─────────────┐                                        │
│                  │   Generated │                                        │
│                  │   Answer +  │                                        │
│                  │   Sources   │                                        │
│                  └─────────────┘                                        │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘

                          ▼
                   
                 ┌─────────────┐
                 │  Browser UI │
                 │  (User sees │
                 │   answer)   │
                 └─────────────┘
```

**Key Components:**

1. **Document Preparation (`prepare.js`)**:
   - Loads PDF documents using `pdf-parse`
   - Splits into 500-character chunks with 100-char overlap
   - Generates embeddings using HuggingFace MiniLM-L6-v2 (384 dimensions)
   - Stores vectors in Pinecone with metadata

2. **Query Processing (`chat.js`)**:
   - User question → Embedding Model → Query vector
   - Pinecone performs cosine similarity search
   - Retrieves top 3 most relevant chunks
   - Combines question + context → Sends to Groq LLM

3. **LLM Generation**:
   - Groq API with `openai/gpt-oss-20b` model
   - Receives enriched prompt with retrieved context
   - Generates accurate, context-aware answer

4. **Web Interface (`server.js` + `public/`)**:
   - Express.js serves static UI
   - POST `/api/chat` handles queries
   - Beautiful gradient UI with source citations

## 📋 Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** or **bun** package manager
- **Groq API Key** ([Get it here](https://console.groq.com/keys))
- **Pinecone Account** ([Sign up](https://app.pinecone.io/))

## 🚀 Quick Start

### 1. Clone & Install

```bash
# Install dependencies
npm install
# OR using bun
bun install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` with your credentials:

```env
GROQ_API_KEY=your_groq_api_key_here
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=your_index_name_here
PORT=3000
```

### 3. Set Up Pinecone Index

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Create a new index with:
   - **Dimensions**: 384
   - **Metric**: cosine
   - **Index Name**: (use this in your `.env`)

### 4. Index Your Documents (Optional)

To index a PDF document into Pinecone:

```bash
node --env-file=.env -e "import('./prepare.js').then(m => m.indexTheDocument('./Guidelines.pdf'))"
```

### 5. Start the Server

```bash
# Using Node.js with .env file (Node 20+)
node --env-file=.env server.js

# OR using traditional environment variables
export $(cat .env | xargs) && node server.js

# OR if using bun
bun run server.js
```

### 6. Open the Chatbot

Open your browser and navigate to:

```
http://localhost:3000
```

## 📁 Project Structure

```
company-chatbot/
├── public/                 # Frontend static files
│   ├── index.html         # Main HTML page
│   ├── main.js            # Frontend JavaScript
│   └── styles.css         # UI styling
├── server.js              # Express server & API endpoints
├── chat.js                # LLM chat handler (RAG logic)
├── prepare.js             # Vector store & document indexing
├── rag.js                 # RAG utilities
├── Guidelines.pdf         # Sample company document
├── package.json           # Dependencies
├── .env.example           # Environment variables template
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Yes | Your Groq API key for LLM access |
| `PINECONE_API_KEY` | Yes | Your Pinecone API key |
| `PINECONE_INDEX_NAME` | Yes | Name of your Pinecone index |
| `PORT` | No | Server port (default: 3000) |

### Groq Model

The default model is `openai/gpt-oss-20b`. You can change it in `chat.js`:

```javascript
model: "openai/gpt-oss-20b",  // Change to your preferred model
```

## 🛠️ API Endpoints

### `GET /`
Serves the chat UI (static files)

### `GET /api/hello`
Returns a welcome message

### `POST /api/chat`
Sends a question and gets an AI response
- **Request**: `{ "question": "How many sick leaves do I get?" }`
- **Response**: `{ "answer": "You're entitled to 6 days..." }`

## 📖 Usage Examples

### Basic Chat
1. Open http://localhost:3000
2. Type your question
3. Press "Send" or hit Enter
4. View the AI response

### Testing the API

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the company holidays?"}'
```

## 🎨 Customization

### Change UI Colors

Edit `public/styles.css`:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Modify RAG Parameters

Edit `chat.js`:

```javascript
// Change number of retrieved chunks
const relevantChunks = await vectorStore.similaritySearch(question, 3);
```

## 🐛 Troubleshooting

### Server won't start
- Check `.env` file has all required variables

### No relevant answers
- Index your documents using `indexTheDocument()`

### Port already in use
```bash
lsof -i :3000
kill -9 <PID>
```

## 📦 Dependencies

- `express` - Web server
- `groq-sdk` - Groq LLM client
- `@langchain/community` - Document loaders
- `@langchain/pinecone` - Vector store
- `@pinecone-database/pinecone` - Pinecone client
- `pdf-parse` - PDF parsing
- `cors` - CORS support

## 🔐 Security Notes

- Never commit `.env` to version control
- Keep API keys secure
- Use environment variables for sensitive data

## � What We Learned

This project provided hands-on experience with modern AI/ML technologies and full-stack development:

### 🤖 **AI & Machine Learning**
- **Retrieval-Augmented Generation (RAG)**: How to combine vector search with LLMs to create context-aware AI systems
- **Vector Embeddings**: Converting text into 384-dimensional vectors using HuggingFace Transformers
- **Semantic Search**: Using cosine similarity to find relevant documents based on meaning, not just keywords
- **Prompt Engineering**: Crafting effective system prompts to guide LLM responses with retrieved context
- **LLM Integration**: Working with Groq's API for fast, efficient language model inference

### 🗄️ **Vector Databases**
- **Pinecone Setup**: Creating and configuring serverless vector databases
- **Document Indexing**: Chunking large documents and storing embeddings efficiently
- **Similarity Search**: Implementing top-k retrieval for relevant context
- **Metadata Management**: Storing and retrieving source information alongside vectors

### 🔧 **Backend Development**
- **Express.js**: Building RESTful APIs with middleware (CORS, JSON parsing)
- **Async JavaScript**: Handling promises and async/await patterns
- **Error Handling**: Implementing try-catch blocks and graceful fallbacks
- **Environment Variables**: Secure configuration management with `.env` files
- **Lazy Initialization**: Loading resources only when needed to optimize startup

### 🎨 **Frontend Development**
- **Modern UI/UX**: Creating responsive, gradient-based interfaces
- **CSS Animations**: Implementing smooth transitions, loading states, and hover effects
- **DOM Manipulation**: Dynamic message rendering and source citation display
- **Fetch API**: Making POST requests and handling JSON responses
- **Markdown Cleanup**: Parsing and sanitizing LLM output for clean display

### 📄 **Document Processing**
- **PDF Parsing**: Extracting text from PDF documents using `pdf-parse`
- **Text Chunking**: Splitting documents with overlap using LangChain's `RecursiveCharacterTextSplitter`
- **Token Management**: Understanding chunk sizes and context windows

### 🏗️ **Architecture & Design Patterns**
- **Separation of Concerns**: Modular code structure (server, chat logic, document prep, UI)
- **API Design**: Creating clean, predictable endpoints
- **Error Boundaries**: Graceful handling when services are unavailable
- **Responsive Design**: Mobile-first CSS with media queries

### 🛠️ **DevOps & Tools**
- **Node.js Ecosystem**: Working with ES modules, npm/bun package management
- **Environment-based Config**: Using `--env-file` flag for Node.js 20+
- **Git Version Control**: Proper `.gitignore` setup for sensitive files
- **README Documentation**: Writing comprehensive project documentation

### 🧠 **Problem Solving**
- **Context Length**: Balancing chunk size vs. retrieval quality
- **Source Attribution**: Tracking which documents were used for answers
- **UI State Management**: Handling loading states, welcome screens, and message flow
- **Cross-Origin Requests**: Enabling CORS for API access

### 💡 **Key Takeaways**
1. **RAG is powerful**: Combining retrieval with generation creates more accurate, grounded AI responses
2. **Vector DBs are essential**: Pinecone makes semantic search fast and scalable
3. **UX matters**: Clean UI with source citations builds trust in AI systems
4. **Modular design**: Separating concerns makes code maintainable and testable
5. **Error handling is critical**: Always plan for missing API keys, network failures, etc.

This project demonstrates end-to-end AI application development, from document processing to user-facing chat interface! 🎓

## �📄 License

## 👤 Author

Utsav Goel

---

**Happy Coding! 🚀**
