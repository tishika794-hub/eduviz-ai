/* ============================================
   EduViz AI - Gravity Demo Animation
   Canvas-based physics demonstration
   ============================================ */

class GravityDemo {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Set actual canvas size
        this.canvas.width = 600;
        this.canvas.height = 400;

        // Physics constants
        this.earthGravity = 9.8; // m/s²
        this.moonGravity = 1.6;  // m/s²
        this.scale = 5; // pixels per meter
        this.dt = 0.016; // 60fps timestep

        // Ball states
        this.earthBall = { x: 150, y: 80, vy: 0, radius: 20, color: '#00f2ff' };
        this.moonBall = { x: 450, y: 80, vy: 0, radius: 20, color: '#bd00ff' };

        // Ground level
        this.groundY = 340;

        // Animation state
        this.isRunning = false;
        this.animationId = null;

        // Trail effect
        this.earthTrail = [];
        this.moonTrail = [];

        // Bind methods
        this.animate = this.animate.bind(this);

        // Initial draw
        this.draw();

        // Event listeners
        document.getElementById('startDemo').addEventListener('click', () => this.start());
        document.getElementById('resetDemo').addEventListener('click', () => this.reset());
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.animate();
            document.getElementById('startDemo').innerHTML = '<span>⏸</span> Pause';
        } else {
            this.isRunning = false;
            cancelAnimationFrame(this.animationId);
            document.getElementById('startDemo').innerHTML = '<span>▶</span> Resume';
        }
    }

    reset() {
        this.isRunning = false;
        cancelAnimationFrame(this.animationId);

        this.earthBall = { x: 150, y: 80, vy: 0, radius: 20, color: '#00f2ff' };
        this.moonBall = { x: 450, y: 80, vy: 0, radius: 20, color: '#bd00ff' };
        this.earthTrail = [];
        this.moonTrail = [];

        document.getElementById('startDemo').innerHTML = '<span>▶</span> Start Demo';
        this.draw();
    }

    animate() {
        if (!this.isRunning) return;

        // Update physics for Earth ball
        if (this.earthBall.y < this.groundY - this.earthBall.radius) {
            this.earthBall.vy += this.earthGravity * this.scale * this.dt;
            this.earthBall.y += this.earthBall.vy * this.dt;

            // Add to trail
            this.earthTrail.push({ x: this.earthBall.x, y: this.earthBall.y, alpha: 1 });
        } else {
            // Bounce effect
            this.earthBall.y = this.groundY - this.earthBall.radius;
            this.earthBall.vy *= -0.6;
            if (Math.abs(this.earthBall.vy) < 1) this.earthBall.vy = 0;
        }

        // Update physics for Moon ball
        if (this.moonBall.y < this.groundY - this.moonBall.radius) {
            this.moonBall.vy += this.moonGravity * this.scale * this.dt;
            this.moonBall.y += this.moonBall.vy * this.dt;

            // Add to trail
            this.moonTrail.push({ x: this.moonBall.x, y: this.moonBall.y, alpha: 1 });
        } else {
            // Bounce effect
            this.moonBall.y = this.groundY - this.moonBall.radius;
            this.moonBall.vy *= -0.6;
            if (Math.abs(this.moonBall.vy) < 1) this.moonBall.vy = 0;
        }

        // Fade trail
        this.earthTrail = this.earthTrail.filter(p => {
            p.alpha -= 0.02;
            return p.alpha > 0;
        });
        this.moonTrail = this.moonTrail.filter(p => {
            p.alpha -= 0.02;
            return p.alpha > 0;
        });

        // Draw
        this.draw();

        // Continue animation
        this.animationId = requestAnimationFrame(this.animate);
    }

    draw() {
        const ctx = this.ctx;

        // Clear canvas with gradient background
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#050510');
        gradient.addColorStop(1, '#0a0a1a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw divider line
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(300, 0);
        ctx.lineTo(300, this.canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw labels
        ctx.font = '700 16px Orbitron, sans-serif';
        ctx.textAlign = 'center';

        // Earth label
        ctx.fillStyle = '#00f2ff';
        ctx.fillText('🌍 EARTH', 150, 35);
        ctx.font = '12px Orbitron, sans-serif';
        ctx.fillStyle = 'rgba(0, 242, 255, 0.7)';
        ctx.fillText('g = 9.8 m/s²', 150, 55);

        // Moon label
        ctx.fillStyle = '#bd00ff';
        ctx.font = '700 16px Orbitron, sans-serif';
        ctx.fillText('🌙 MOON', 450, 35);
        ctx.font = '12px Orbitron, sans-serif';
        ctx.fillStyle = 'rgba(189, 0, 255, 0.7)';
        ctx.fillText('g = 1.6 m/s²', 450, 55);

        // Draw ground
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(0, this.groundY, this.canvas.width, 60);

        // Ground line glow
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.groundY);
        ctx.lineTo(300, this.groundY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(189, 0, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(300, this.groundY);
        ctx.lineTo(this.canvas.width, this.groundY);
        ctx.stroke();

        // Draw trails
        this.drawTrail(this.earthTrail, '#00f2ff');
        this.drawTrail(this.moonTrail, '#bd00ff');

        // Draw balls
        this.drawBall(this.earthBall);
        this.drawBall(this.moonBall);

        // Draw velocity indicators
        this.drawVelocity(this.earthBall, '#00f2ff');
        this.drawVelocity(this.moonBall, '#bd00ff');
    }

    drawTrail(trail, color) {
        const ctx = this.ctx;
        trail.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = color.replace(')', `, ${point.alpha * 0.5})`).replace('rgb', 'rgba').replace('#', '');
            // Convert hex to rgba
            const r = parseInt(color.slice(1, 3), 16);
            const g = parseInt(color.slice(3, 5), 16);
            const b = parseInt(color.slice(5, 7), 16);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${point.alpha * 0.3})`;
            ctx.fill();
        });
    }

    drawBall(ball) {
        const ctx = this.ctx;

        // Outer glow
        const gradient = ctx.createRadialGradient(
            ball.x, ball.y, 0,
            ball.x, ball.y, ball.radius * 2
        );
        gradient.addColorStop(0, ball.color);
        gradient.addColorStop(0.5, ball.color + '60');
        gradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Main ball
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);

        const ballGradient = ctx.createRadialGradient(
            ball.x - ball.radius / 3, ball.y - ball.radius / 3, 0,
            ball.x, ball.y, ball.radius
        );
        ballGradient.addColorStop(0, '#ffffff');
        ballGradient.addColorStop(0.3, ball.color);
        ballGradient.addColorStop(1, ball.color + 'aa');

        ctx.fillStyle = ballGradient;
        ctx.fill();

        // Inner shine
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius / 3, ball.y - ball.radius / 3, ball.radius / 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
    }

    drawVelocity(ball, color) {
        const ctx = this.ctx;
        const velocity = Math.abs(ball.vy / this.scale).toFixed(1);

        if (velocity > 0.1) {
            ctx.font = '12px Orbitron, sans-serif';
            ctx.fillStyle = color;
            ctx.textAlign = 'center';
            ctx.fillText(`v = ${velocity} m/s`, ball.x, ball.y - ball.radius - 15);

            // Arrow indicator
            if (ball.vy > 0) {
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(ball.x, ball.y + ball.radius + 5);
                ctx.lineTo(ball.x, ball.y + ball.radius + 25);
                ctx.lineTo(ball.x - 8, ball.y + ball.radius + 17);
                ctx.moveTo(ball.x, ball.y + ball.radius + 25);
                ctx.lineTo(ball.x + 8, ball.y + ball.radius + 17);
                ctx.stroke();
            }
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.gravityDemo = new GravityDemo('gravityCanvas');
});
