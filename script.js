const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let branches = [];
const treeColor = "#5c4033"; 
const heartColors = ['#ff5e7e', '#ff99ac', '#f06292', '#ba68c8']; 

function createTree(startX, startY, len, angle, branchWidth) {
    let endX = startX + Math.sin(angle * Math.PI / 180) * len;
    let endY = startY - Math.cos(angle * Math.PI / 180) * len;

    branches.push({ startX, startY, endX, endY, branchWidth, len, currentLen: 0, finished: false });

    if (len < 12) return;

    createTree(endX, endY, len * 0.8, angle - 20, branchWidth * 0.7);
    createTree(endX, endY, len * 0.8, angle + 20, branchWidth * 0.7);
}

function drawHeart(x, y, size) {
    ctx.fillStyle = heartColors[Math.floor(Math.random() * heartColors.length)];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x, y - size/2, x - size, y - size, x - size, y);
    ctx.bezierCurveTo(x - size, y + size, x, y + size * 1.5, x, y + size * 2);
    ctx.bezierCurveTo(x, y + size * 1.5, x + size, y + size, x + size, y);
    ctx.bezierCurveTo(x + size, y - size, x, y - size/2, x, y);
    ctx.fill();
}

// Optimized Animation Logic
let activeBranchCount = 1; // Start with the trunk

function animate() {
    let completedInThisFrame = 0;

    // Process all active branches at once to speed up the "blooming" phase
    for (let i = 0; i < activeBranchCount; i++) {
        let b = branches[i];
        if (b.finished) continue;

        ctx.beginPath();
        ctx.strokeStyle = treeColor;
        ctx.lineWidth = b.branchWidth;
        ctx.lineCap = "round";
        ctx.moveTo(b.startX, b.startY);
        
        // SPEED MULTIPLIER: Increased from 2 to 6 for much faster growth
        b.currentLen += 6; 
        
        let angle = Math.atan2(b.endX - b.startX, b.startY - b.endY);
        let currentX = b.startX + Math.sin(angle) * b.currentLen;
        let currentY = b.startY - Math.cos(angle) * b.currentLen;
        
        ctx.lineTo(currentX, currentY);
        ctx.stroke();

        if (b.currentLen >= b.len) {
            b.finished = true;
            if (b.len < 12) drawHeart(b.endX, b.endY, 5);
            completedInThisFrame++;
        }
    }

    // Move to next set of branches as soon as one layer finishes
    if (completedInThisFrame > 0 || branches[activeBranchCount - 1].finished) {
        if (activeBranchCount < branches.length) {
            // Accelerate the discovery of new branches
            activeBranchCount = Math.min(activeBranchCount + 5, branches.length); 
        }
    }

    if (activeBranchCount < branches.length || !branches[branches.length - 1].finished) {
        requestAnimationFrame(animate);
    }
}

// Positioned at 70% width (Right side)
createTree(canvas.width * 0.7, canvas.height, 120, 0, 10);
animate();