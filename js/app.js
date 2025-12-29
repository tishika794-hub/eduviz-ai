/* ============================================
   CONCEPT-CRAFT AI - App JavaScript
   Core application logic and utilities
   ============================================ */

// ============================================
// Session State Management (Backend-Ready)
// ============================================
const AppState = {
    // User context
    classLevel: null,      // "1-6" | "6-12" | "college"
    subjects: [],          // ["physics", "math", "chemistry", "biology"]
    
    // Content
    currentTopic: null,
    modules: [],
    
    // Playback
    isPlaying: false,
    currentModuleIndex: 0,
    mode: 'video',         // "video" | "lab"
    
    // Doubt handling
    pendingDoubt: null,
    isPaused: false,
    
    // Save to localStorage
    save() {
        localStorage.setItem('conceptCraftState', JSON.stringify({
            classLevel: this.classLevel,
            subjects: this.subjects,
            currentTopic: this.currentTopic
        }));
    },
    
    // Load from localStorage
    load() {
        const saved = localStorage.getItem('conceptCraftState');
        if (saved) {
            const data = JSON.parse(saved);
            this.classLevel = data.classLevel;
            this.subjects = data.subjects || [];
            this.currentTopic = data.currentTopic;
        }
    },
    
    // Clear state
    reset() {
        this.classLevel = null;
        this.subjects = [];
        this.currentTopic = null;
        this.modules = [];
        this.currentModuleIndex = 0;
        localStorage.removeItem('conceptCraftState');
    }
};

// ============================================
// API Integration Layer (Backend-Ready)
// ============================================
const API = {
    baseUrl: '/api', // Will be configured when backend is ready
    
    // Mock data for development
    mockMode: true,
    
    // Process uploaded source (PDF/Text)
    async processSource(file, additionalText = '') {
        if (this.mockMode) {
            // Simulate processing delay
            await this.delay(2000);
            return {
                success: true,
                topics: ['Introduction', 'Core Concepts', 'Advanced Topics', 'Practice'],
                moduleCount: 12
            };
        }
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('text', additionalText);
        
        const response = await fetch(`${this.baseUrl}/process`, {
            method: 'POST',
            body: formData
        });
        
        return response.json();
    },
    
    // Get teaching modules
    async getModules(sessionId) {
        if (this.mockMode) {
            return this.getMockModules();
        }
        
        const response = await fetch(`${this.baseUrl}/modules/${sessionId}`);
        return response.json();
    },
    
    // Get next video clip
    async getNextClip(moduleId) {
        if (this.mockMode) {
            await this.delay(500);
            return {
                videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
                audioUrl: null,
                duration: 10
            };
        }
        
        const response = await fetch(`${this.baseUrl}/clip/${moduleId}`);
        return response.json();
    },
    
    // Submit doubt
    async submitDoubt(text, context) {
        if (this.mockMode) {
            await this.delay(1500);
            return {
                answer: 'Great question! Let me explain that in more detail...',
                shouldPause: true,
                videoResponse: null
            };
        }
        
        const response = await fetch(`${this.baseUrl}/doubt`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, context })
        });
        
        return response.json();
    },
    
    // Check if answer is ahead in content
    async checkAnswerAhead(doubt, upcomingModules) {
        if (this.mockMode) {
            return { foundAhead: Math.random() > 0.5, moduleIndex: 3 };
        }
        
        const response = await fetch(`${this.baseUrl}/check-ahead`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ doubt, upcomingModules })
        });
        
        return response.json();
    },
    
    // Save user preferences
    async savePreferences(prefs) {
        if (this.mockMode) {
            AppState.classLevel = prefs.classLevel;
            AppState.subjects = prefs.subjects;
            AppState.save();
            return { success: true };
        }
        
        const response = await fetch(`${this.baseUrl}/preferences`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(prefs)
        });
        
        return response.json();
    },
    
    // Helper: Delay for mock mode
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    // Mock modules data
    getMockModules() {
        return [
            {
                id: 1,
                title: 'Introduction',
                script: 'Welcome to this lesson. Today we will explore...',
                visualType: 'animation',
                duration: 15
            },
            {
                id: 2,
                title: 'Core Concept',
                script: 'The fundamental principle behind this is...',
                visualType: 'graph',
                duration: 20
            },
            {
                id: 3,
                title: 'Visualization',
                script: 'Now let us see this in action...',
                visualType: 'animation',
                duration: 25
            },
            {
                id: 4,
                title: 'Summary',
                script: 'To summarize what we learned...',
                visualType: 'text',
                duration: 10
            }
        ];
    }
};

// ============================================
// UI Utilities
// ============================================
const UI = {
    // Show loading state
    showLoading(element, text = 'Loading') {
        element.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p class="loading-text">${text}<span class="status-dot"></span><span class="status-dot"></span><span class="status-dot"></span></p>
            </div>
        `;
    },
    
    // Show processing status with updates
    async showProcessingStatus(element, statuses) {
        for (let i = 0; i < statuses.length; i++) {
            element.innerHTML = `
                <div class="processing-status">
                    <div class="spinner"></div>
                    <p class="status-text">${statuses[i]}</p>
                </div>
            `;
            await API.delay(1500);
        }
    },
    
    // Create ripple effect
    createRipple(event, element) {
        const circle = document.createElement('span');
        const diameter = Math.max(element.clientWidth, element.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - element.offsetLeft - radius}px`;
        circle.style.top = `${event.clientY - element.offsetTop - radius}px`;
        circle.classList.add('ripple');
        
        const ripple = element.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }
        
        element.appendChild(circle);
    },
    
    // Animate element entrance
    animateIn(element, animation = 'fadeIn', delay = 0) {
        element.style.opacity = '0';
        element.style.animationDelay = `${delay}s`;
        element.classList.add(animation);
        
        setTimeout(() => {
            element.style.opacity = '1';
        }, delay * 1000);
    },
    
    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} notify-slide`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3500);
    },
    
    // Navigate with transition
    navigateTo(url) {
        const transition = document.getElementById('pageTransition');
        if (transition) {
            transition.classList.add('active');
            setTimeout(() => {
                window.location.href = url;
            }, 500);
        } else {
            window.location.href = url;
        }
    }
};

// ============================================
// Magnetic Hover Effect
// ============================================
function initMagneticHover(elements) {
    elements.forEach(element => {
        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            element.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.05)`;
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.transform = 'translate(0, 0) scale(1)';
        });
    });
}

// ============================================
// Audio Visualizer (For Aura Orb)
// ============================================
class AudioVisualizer {
    constructor(orbElement) {
        this.orb = orbElement;
        this.isListening = false;
        this.audioContext = null;
        this.analyser = null;
    }
    
    async startListening() {
        if (this.isListening) return;
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            
            const source = this.audioContext.createMediaStreamSource(stream);
            source.connect(this.analyser);
            
            this.analyser.fftSize = 256;
            this.isListening = true;
            this.animate();
        } catch (err) {
            console.error('Microphone access denied:', err);
        }
    }
    
    stopListening() {
        this.isListening = false;
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
    
    animate() {
        if (!this.isListening) return;
        
        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        const scale = 1 + (average / 256) * 0.3;
        
        this.orb.style.transform = `scale(${scale})`;
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// Initialize on DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Load saved state
    AppState.load();
    
    // Initialize magnetic hover on appropriate elements
    const magneticElements = document.querySelectorAll('.magnetic-hover');
    if (magneticElements.length > 0) {
        initMagneticHover(magneticElements);
    }
    
    console.log('🚀 Concept-Craft AI Initialized');
    console.log('📦 State:', AppState);
});

// ============================================
// Export for module usage (if using modules)
// ============================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AppState, API, UI, AudioVisualizer };
}
