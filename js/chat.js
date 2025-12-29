/* ============================================
   EduViz AI - AI Tutor Chat System
   RAG-based contextual chatbot (Demo Mode)
   ============================================ */

class AITutorChat {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatForm = document.getElementById('chatForm');
        this.chatInput = document.getElementById('chatInput');

        // Demo knowledge base - Gravity topic responses
        this.knowledgeBase = {
            'gravity': {
                keywords: ['gravity', 'gravit', 'गुरुत्व', 'गुरुत्वाकर्षण'],
                response: `**Gravity kya hai?** 🌍

Gravity ek **fundamental force** hai jo har cheez ko dusri cheez ki taraf attract karti hai!

**Key Points:**
• Gravity mass pe depend karti hai - jitna zyada mass, utni zyada gravity
• Sir Isaac Newton ne isko discover kiya jab unke upar apple gira 🍎
• Formula: F = G × (m₁ × m₂) / r²

**Fun Fact:** Tum abhi bhi Earth ko apni taraf pull kar rahe ho, par Earth ka mass itna zyada hai ki effect sirf tumpe dikhta hai! 🚀`
            },
            'moon': {
                keywords: ['moon', 'lunar', 'चाँद', 'चंद्रमा', 'no gravity on moon', 'moon gravity'],
                response: `**Moon par gravity hai, par bohot kaam!** 🌙

Bahut log sochte hain ki moon par gravity nahi hai - yeh **galat** hai!

**Reality:**
• Moon ka mass = Earth ka **1/6th** (bahut kam)
• Moon ki gravity = **1.6 m/s²** (Earth ki 9.8 m/s² ke comparison mein)
• Isliye astronauts moon par **6 guna zyada upar** jump kar sakte hain! 🚀

**Example:** Agar tum Earth par 60 kg ke ho, toh Moon par sirf 10 kg feel karoge!

**Demo dekho:** ⬅️ Left panel mein dekho kaise balls alag-alag speed se girti hain Earth aur Moon par!`
            },
            'fall': {
                keywords: ['fall', 'girti', 'falling', 'neeche', 'drop', 'गिरना'],
                response: `**Cheezein neeche kyun girti hain?** ⬇️

Jab tum koi cheez chhodte ho, Earth usse apni taraf **pull** karti hai!

**Scientific Explanation:**
• Earth ka mass = 5.97 × 10²⁴ kg (bahut zyada!)
• Yeh mass gravitational field create karta hai
• Har object is field mein accelerate hota hai at **9.8 m/s²**

**Galileo ka Experiment:** 🏛️
Galileo ne Pisa ki Tower se do alag-alag weight ki balls girai - dono **same time** mein giri!

**Important:** Air resistance ignore karein toh, ek feather aur bowling ball **same speed** se girenge! 

Yeh Apollo 15 mission mein Moon par prove kiya gaya tha! 🌙`
            },
            'astronaut': {
                keywords: ['astronaut', 'space', 'floating', 'weightless', 'तैरना', 'अंतरिक्ष'],
                response: `**Space mein astronauts kyun tairte hain?** 🧑‍🚀

Yeh ek common misconception hai ki space mein gravity nahi hoti!

**Truth:**
• International Space Station par gravity Earth ki **90%** hai!
• Astronauts **free fall** mein hain - continuously gir rahe hain
• Par saath hi horizontally bhi move kar rahe hain, toh Earth ke around orbit karte hain

**Analogy:** 
Imagine karo lift ki rope toot gayi - andar ke log weightless feel karenge, par actually gir rahe hain! 🛗

**Fun Fact:** Technically, tum bhi abhi free fall mein ho - bas Earth ki surface tumhe rok rahi hai! 😄`
            },
            'newton': {
                keywords: ['newton', 'apple', 'scientist', 'discover', 'न्यूटन', 'सेब'],
                response: `**Newton aur Apple ki Kahani** 🍎

1666 mein **Sir Isaac Newton** apne garden mein baithe the jab ek apple gira!

**Newton ne socha:**
• "Apple neeche kyun gira? 
• Sideways ya upar kyun nahi gaya?"
• "Kya yahi force Moon ko bhi Earth ke around rakhti hai?"

**Universal Law of Gravitation:**
\`F = G × (m₁ × m₂) / r²\`

**Where:**
• G = Gravitational constant  
• m₁, m₂ = Masses of objects
• r = Distance between centers

**Legacy:** Newton ne prove kiya ki wahi force jo apple girata hai, wahi Moon ko orbit mein rakhti hai! 🌙✨`
            },
            'default': {
                response: `Hmm, yeh sawaal interesting hai! 🤔

Main specifically **Gravity PDF** se padhaya gaya hoon. Kuch aur gravity-related poocho:

• "What is gravity?"
• "Why is there no gravity on moon?"  
• "Why do things fall?"
• "Tell me about Newton and the apple"

Ya phir ⬅️ left side ka **Demo dekho** - Earth vs Moon gravity comparison! 🌍🌙`
            }
        };

        // Initialize event listeners
        this.init();
    }

    init() {
        // Form submission
        this.chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = this.chatInput.value.trim();
            if (message) {
                this.handleUserMessage(message);
                this.chatInput.value = '';
            }
        });

        // Suggestion chips
        document.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const question = chip.getAttribute('data-question');
                this.handleUserMessage(question);
            });
        });
    }

    handleUserMessage(message) {
        // Add user message to chat
        this.addUserMessage(message);

        // Show typing indicator
        this.showTypingIndicator();

        // Simulate API delay and get response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.getResponse(message);
            this.addTutorMessage(response);
        }, 1000 + Math.random() * 1000);
    }

    getResponse(message) {
        const lowerMessage = message.toLowerCase();

        // Check each topic in knowledge base
        for (const [topic, data] of Object.entries(this.knowledgeBase)) {
            if (topic === 'default') continue;

            for (const keyword of data.keywords) {
                if (lowerMessage.includes(keyword.toLowerCase())) {
                    return data.response;
                }
            }
        }

        // Default response if no match
        return this.knowledgeBase.default.response;
    }

    addUserMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `
            <div class="message-avatar user-avatar">👤</div>
            <div class="message-content">
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addTutorMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message tutor-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <div class="ai-orb">
                    <div class="orb-inner"></div>
                </div>
            </div>
            <div class="message-content">
                ${this.formatMessage(message)}
            </div>
        `;
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'message tutor-message';
        indicator.id = 'typingIndicator';
        indicator.innerHTML = `
            <div class="message-avatar">
                <div class="ai-orb">
                    <div class="orb-inner"></div>
                </div>
            </div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        this.chatMessages.appendChild(indicator);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    formatMessage(message) {
        // Convert markdown-style formatting to HTML
        return message
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/• /g, '• ');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
}

// Global function to add tutor message (used by other scripts)
function addTutorMessage(message) {
    if (window.aiTutor) {
        window.aiTutor.addTutorMessage(message);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.aiTutor = new AITutorChat();
});
