"""
EduViz AI - PDF Processor
Handles PDF text extraction and chunking

Uses PyMuPDF (fitz) for text extraction
"""

# import fitz  # PyMuPDF - uncomment when running
from typing import List, Dict
import re


class PDFProcessor:
    """
    PDF text extraction and chunking processor
    
    Features:
    - Extract text from PDF pages
    - Clean and normalize text
    - Split into overlapping chunks for better context
    """
    
    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
    
    def process(self, pdf_content: bytes, doc_id: str) -> List[Dict]:
        """
        Process PDF bytes and return list of text chunks
        
        Args:
            pdf_content: Raw PDF file bytes
            doc_id: Unique document identifier
            
        Returns:
            List of chunk dictionaries with text and metadata
        """
        
        # Extract text from PDF
        text = self._extract_text(pdf_content)
        
        # Clean and normalize text
        cleaned_text = self._clean_text(text)
        
        # Split into chunks
        chunks = self._split_into_chunks(cleaned_text, doc_id)
        
        return chunks
    
    def _extract_text(self, pdf_content: bytes) -> str:
        """
        Extract text from PDF using PyMuPDF
        
        PSEUDO-CODE (replace with actual implementation):
        ```python
        doc = fitz.open(stream=pdf_content, filetype="pdf")
        text = ""
        for page_num, page in enumerate(doc):
            text += f"\\n--- Page {page_num + 1} ---\\n"
            text += page.get_text()
        doc.close()
        return text
        ```
        """
        
        # Demo mode - return sample gravity content
        return """
        GRAVITY: A COMPREHENSIVE GUIDE
        
        Chapter 1: What is Gravity?
        
        Gravity is a fundamental force of nature that attracts objects with mass 
        towards each other. It was first systematically described by Sir Isaac 
        Newton in 1687 in his work "Principia Mathematica".
        
        The gravitational force between two objects is given by:
        F = G × (m₁ × m₂) / r²
        
        Where:
        - F is the gravitational force
        - G is the gravitational constant (6.674 × 10⁻¹¹ N⋅m²/kg²)
        - m₁ and m₂ are the masses of the objects
        - r is the distance between the centers of the objects
        
        Chapter 2: Earth's Gravity
        
        On Earth's surface, the acceleration due to gravity is approximately 
        9.8 m/s² (often rounded to 10 m/s² for simplicity). This means that 
        an object in free fall will increase its velocity by 9.8 meters per 
        second every second.
        
        Key facts about Earth's gravity:
        - Objects fall at the same rate regardless of mass (in vacuum)
        - Terminal velocity occurs due to air resistance
        - Weight = mass × gravitational acceleration
        
        Chapter 3: Moon's Gravity
        
        The Moon's gravitational acceleration is only about 1.6 m/s², which is 
        approximately 1/6th of Earth's gravity. This is because the Moon has 
        much less mass than Earth.
        
        Moon facts:
        - Mass: 7.35 × 10²² kg (about 1/80th of Earth's mass)
        - Surface gravity: 1.6 m/s²
        - An astronaut who weighs 60 kg on Earth would weigh only 10 kg on Moon
        
        This lower gravity allows astronauts to jump much higher and carry 
        heavier equipment with less effort on the lunar surface.
        
        Chapter 4: Weightlessness in Space
        
        Astronauts in the International Space Station appear weightless, but 
        they are actually experiencing "free fall" while orbiting Earth. The 
        station and astronauts are continuously falling towards Earth, but 
        their forward velocity keeps them in orbit.
        
        At the ISS altitude of ~400 km, gravity is still about 90% of surface 
        gravity. The sensation of weightlessness comes from free fall, not 
        from absence of gravity.
        """
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize extracted text"""
        
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s.,!?;:()×²⁻¹⋅-]', '', text)
        
        # Normalize whitespace around punctuation
        text = re.sub(r'\s+([.,!?;:])', r'\1', text)
        
        return text.strip()
    
    def _split_into_chunks(self, text: str, doc_id: str) -> List[Dict]:
        """
        Split text into overlapping chunks
        
        Uses sentence-aware splitting to avoid cutting mid-sentence
        """
        
        chunks = []
        sentences = self._split_sentences(text)
        
        current_chunk = ""
        chunk_index = 0
        
        for sentence in sentences:
            # If adding this sentence would exceed chunk size
            if len(current_chunk) + len(sentence) > self.chunk_size:
                if current_chunk:
                    chunks.append({
                        "text": current_chunk.strip(),
                        "doc_id": doc_id,
                        "chunk_index": chunk_index,
                        "metadata": {
                            "length": len(current_chunk),
                            "source": "pdf"
                        }
                    })
                    chunk_index += 1
                    
                    # Keep overlap from current chunk
                    overlap_text = current_chunk[-self.chunk_overlap:] if len(current_chunk) > self.chunk_overlap else current_chunk
                    current_chunk = overlap_text + " " + sentence
                else:
                    current_chunk = sentence
            else:
                current_chunk += " " + sentence if current_chunk else sentence
        
        # Add final chunk
        if current_chunk:
            chunks.append({
                "text": current_chunk.strip(),
                "doc_id": doc_id,
                "chunk_index": chunk_index,
                "metadata": {
                    "length": len(current_chunk),
                    "source": "pdf"
                }
            })
        
        return chunks
    
    def _split_sentences(self, text: str) -> List[str]:
        """Split text into sentences"""
        
        # Simple sentence splitting on common delimiters
        sentences = re.split(r'(?<=[.!?])\s+', text)
        return [s.strip() for s in sentences if s.strip()]


# Example usage
if __name__ == "__main__":
    processor = PDFProcessor(chunk_size=500, chunk_overlap=50)
    
    # Demo with sample content
    demo_content = b"Sample PDF content"  # In real usage, this is actual PDF bytes
    chunks = processor.process(demo_content, "demo123")
    
    print(f"Processed into {len(chunks)} chunks")
    for i, chunk in enumerate(chunks[:3]):
        print(f"\nChunk {i}: {chunk['text'][:100]}...")
