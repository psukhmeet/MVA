const timelineCanvas = document.getElementById('timelineCanvas');
const ctx = timelineCanvas.getContext('2d');
const starsCanvas = document.getElementById('starsCanvas');
const starsCtx = starsCanvas.getContext('2d');

let width, height;
let centerPoint = { x: 0, y: 0 };
let mouse = { x: 0, y: 0, targetX: 0, targetY: 0, effectRadius: 300 };

let time = 0;
let perspectiveShiftX = 0;
let perspectiveShiftY = 0;

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    timelineCanvas.width = width;
    timelineCanvas.height = height;
    starsCanvas.width = width;
    starsCanvas.height = height;
    
    centerPoint.x = width / 2;
    centerPoint.y = height / 2;
    mouse.x = width / 2;
    mouse.y = height / 2;
    mouse.targetX = width / 2;
    mouse.targetY = height / 2;
    
    initStars();
    initLineParticles();
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
});

// Cosmic dust / Star field
const stars = [];
function initStars() {
    stars.length = 0;
    const numStars = Math.floor((width * height) / 3000); 
    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 1.5,
            opacity: Math.random(),
            speedOpacity: (Math.random() - 0.5) * 0.015,
            angle: Math.random() * Math.PI * 2,
            radius: Math.random() * (width / 2),
            speedFloat: Math.random() * 0.0005
        });
    }
}

function drawStars() {
    starsCtx.clearRect(0, 0, width, height);
    stars.forEach(star => {
        star.opacity += star.speedOpacity;
        if (star.opacity > 0.8 || star.opacity < 0) {
            star.speedOpacity *= -1;
            star.opacity = Math.max(0, Math.min(0.8, star.opacity));
        }
        
        star.angle += star.speedFloat;
        const driftX = Math.cos(star.angle) * star.radius * 0.02;
        const driftY = Math.sin(star.angle) * star.radius * 0.02;
        
        starsCtx.beginPath();
        starsCtx.fillStyle = `rgba(200, 230, 255, ${star.opacity})`;
        starsCtx.arc(star.x + driftX, star.y + driftY, star.size, 0, Math.PI * 2);
        starsCtx.fill();
    });
}

// Single thick timeline properties
const mainTimeline = {
    color: 'rgba(50, 120, 200, 0.3)', // Translucent thick outer bound
    core: 'rgba(120, 180, 255, 0.4)', // Translucent inner core so particles pop out
    glow: '#4090ff',
    speed: 1.5, 
    thickness: 8.0, 
    amplitude: 20,  // Decreased height of up and down
    frequency: 0.8
};

// Returns the true Y coordinate of the timeline at any given X distance and time
function getTimelineY(x, tTime) {
    const t = x / width;
    const baseY = centerPoint.y + perspectiveShiftY * 0.8;

    const wave1 = Math.sin((t * Math.PI * 4 * mainTimeline.frequency) - (tTime * mainTimeline.speed)) * mainTimeline.amplitude;
    const wave2 = Math.cos((t * Math.PI * 2 * mainTimeline.frequency) - (tTime * mainTimeline.speed * 0.8)) * (mainTimeline.amplitude * 0.5);
    const microWobble = Math.sin((t * Math.PI * 10) + tTime) * 3; 

    return baseY + wave1 + wave2 + microWobble;
}

// Apply magnetic antigravity interaction against cursor
function applyInteraction(x, y) {
    const dx = x - mouse.x;
    const dy = y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < mouse.effectRadius) {
        const force = Math.pow(1 - (dist / mouse.effectRadius), 2);
        return {
            x: x + dx * force * 0.12,
            y: y + dy * force * 0.12
        };
    }
    return { x, y };
}

// Line Particles simulating energy flow inside the singular timeline beam
const lineParticles = [];
function initLineParticles() {
    lineParticles.length = 0;
    const amount = Math.floor(width / 2); // Dense amount of particles
    for(let i=0; i < amount; i++) {
        spawnLineParticle(Math.random() * width);
    }
}

function spawnLineParticle(xPos = -50) {
    lineParticles.push({
        x: xPos,
        // Y spread based on thickness of the line (centered inside)
        yOffset: (Math.random() - 0.5) * 70, 
        speed: 2.5 + Math.random() * 4,
        size: Math.random() * 2.5 + 0.8,
        opacity: Math.random() * 0.7 + 0.3,
        color: Math.random() > 0.4 ? '#ffffff' : '#a0d0ff',
        wobbleSpeed: Math.random() * 0.05,
        wobbleOffset: Math.random() * Math.PI * 2
    });
}

function drawTimelineAndParticles() {
    ctx.clearRect(0, 0, width, height);
    
    mouse.x += (mouse.targetX - mouse.x) * 0.06;
    mouse.y += (mouse.targetY - mouse.y) * 0.06;
    
    perspectiveShiftX = (mouse.x - width / 2) * 0.05;
    perspectiveShiftY = (mouse.y - height / 2) * 0.05;

    ctx.globalCompositeOperation = 'lighter';

    // 1. Draw the Main Thick Line Frame
    const segments = Math.floor(width / 5); 
    
    // Outer Glow Layer
    ctx.beginPath();
    ctx.shadowBlur = 40;
    ctx.shadowColor = mainTimeline.glow;
    ctx.strokeStyle = mainTimeline.color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 14 * mainTimeline.thickness;

    for (let i = 0; i <= segments; i++) {
        const x = width * (i / segments);
        const y = getTimelineY(x, time);
        const pos = applyInteraction(x, y);

        if (i === 0) ctx.moveTo(pos.x, pos.y);
        else ctx.lineTo(pos.x, pos.y);
    }
    ctx.stroke();

    // Inner Diffused Core Layer
    ctx.beginPath();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#60a0ff';
    ctx.strokeStyle = mainTimeline.core;
    ctx.lineWidth = 6 * mainTimeline.thickness;

    for (let i = 0; i <= segments; i++) {
        const x = width * (i / segments);
        const y = getTimelineY(x, time);
        const pos = applyInteraction(x, y);

        if (i === 0) ctx.moveTo(pos.x, pos.y);
        else ctx.lineTo(pos.x, pos.y);
    }
    ctx.stroke();

    // 2. Draw interior particles flowing
    // Regenerate particles to keep visual density high
    if(lineParticles.length < Math.floor(width / 1.5)) {
        spawnLineParticle(-20 - Math.random() * 50);
        spawnLineParticle(-20 - Math.random() * 50);
    }

    ctx.shadowBlur = 8;
    for (let i = lineParticles.length - 1; i >= 0; i--) {
        const p = lineParticles[i];
        p.x += p.speed;
        
        // Remove particles off-screen
        if (p.x > width + 50) {
            lineParticles.splice(i, 1);
            continue;
        }

        // Slight vertical oscillation to make particle stream feel alive
        const localWobble = Math.sin(time * p.wobbleSpeed + p.wobbleOffset) * 10;
        
        const baseY = getTimelineY(p.x, time);
        const actualY = baseY + p.yOffset + localWobble;

        const pos = applyInteraction(p.x, actualY);

        ctx.beginPath();
        ctx.fillStyle = p.color;
        
        // Smooth fade in and out at screen edges
        let fade = 1.0;
        if (p.x < 100) fade = p.x / 100;
        if (p.x > width - 100) fade = (width - p.x) / 100;
        
        ctx.globalAlpha = p.opacity * Math.max(0, Math.min(1, fade));
        ctx.shadowColor = p.color;
        ctx.arc(pos.x, pos.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;
}

function animate() {
    time += 0.015; 
    drawStars();
    drawTimelineAndParticles();
    requestAnimationFrame(animate);
}

// Initialization
resize();
animate();
