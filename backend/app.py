"""
EduViz AI - Backend Server
FastAPI application for PDF processing and RAG-based chatbot

Tech Stack:
- FastAPI (REST API framework)
- LangChain (AI orchestration)
- ChromaDB (Vector database)
- PyMuPDF (PDF text extraction)
- OpenAI/Gemini (LLM integration)

Run with: uvicorn app:app --reload --port 8000
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
import uuid

# Import our modules
from pdf_processor import PDFProcessor
from rag_engine import RAGEngine

# Initialize FastAPI app
app = FastAPI(
    title="EduViz AI API",
    description="AI-powered educational platform with PDF processing and RAG chatbot",
    version="1.0.0"
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
pdf_processor = PDFProcessor()
rag_engine = RAGEngine()

# Store active documents in memory (use Redis/DB in production)
active_documents = {}


# ============================================
# Request/Response Models
# ============================================

class ChatRequest(BaseModel):
    question: str
    doc_id: str
    language: Optional[str] = "hinglish"  # hinglish, hindi, english


class ChatResponse(BaseModel):
    answer: str
    sources: list
    doc_id: str


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    chunks_count: int
    status: str


# ============================================
# API Endpoints
# ============================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "app": "EduViz AI",
        "version": "1.0.0",
        "endpoints": {
            "upload": "POST /api/upload-pdf",
            "chat": "POST /api/chat",
            "health": "GET /api/health"
        }
    }


@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "services": {
            "pdf_processor": "ready",
            "rag_engine": "ready",
            "vector_db": "connected"
        }
    }


@app.post("/api/upload-pdf", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Upload and process a PDF file
    
    Steps:
    1. Read uploaded file
    2. Extract text using PyMuPDF
    3. Split into chunks (500 chars, 50 overlap)
    4. Generate embeddings
    5. Store in ChromaDB vector database
    
    Returns: Document ID for future queries
    """
    
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    try:
        # Read file content
        content = await file.read()
        
        # Generate unique document ID
        doc_id = str(uuid.uuid4())[:8]
        
        # Process PDF
        chunks = pdf_processor.process(content, doc_id)
        
        # Store in vector database
        rag_engine.add_document(doc_id, chunks)
        
        # Track active document
        active_documents[doc_id] = {
            "filename": file.filename,
            "chunks_count": len(chunks)
        }
        
        return UploadResponse(
            doc_id=doc_id,
            filename=file.filename,
            chunks_count=len(chunks),
            status="processed"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    RAG-based contextual Q&A
    
    Steps:
    1. Embed the question
    2. Search vector database for relevant chunks
    3. Build prompt with teacher persona
    4. Generate response using LLM
    
    Returns: Answer based ONLY on document context
    """
    
    # Validate document exists
    if request.doc_id not in active_documents:
        raise HTTPException(
            status_code=404, 
            detail="Document not found. Please upload a PDF first."
        )
    
    try:
        # Get response from RAG engine
        result = rag_engine.query(
            question=request.question,
            doc_id=request.doc_id,
            language=request.language
        )
        
        return ChatResponse(
            answer=result["answer"],
            sources=result["sources"],
            doc_id=request.doc_id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")


@app.delete("/api/document/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a processed document from the system"""
    
    if doc_id not in active_documents:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Remove from vector database
    rag_engine.delete_document(doc_id)
    
    # Remove from active documents
    del active_documents[doc_id]
    
    return {"status": "deleted", "doc_id": doc_id}


# ============================================
# Run the server
# ============================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
