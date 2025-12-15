// 获取 Canvas 元素和 2D 绘图上下文
const canvas = document.getElementById('christmasTreeCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const particleCount = 400; // 增加粒子数量
let audioContext, audioElement, sourceNode, gainNode;
let isPlaying = false;
let photos = [];
let currentPhotoIndex = 0;

// 存储鼠标/触摸点的坐标
let pointer = {
    x: 0,
    y: 0,
    radius: 100 // 鼠标/触摸影响范围
};

// 音乐播放列表
const playlist = [
    { title: "Christmas Magic", src: "https://assets.codepen.io/1468070/Jingle-Bells.mp3" },
    { title: "Winter Dreams", src: "https://assets.codepen.io/1468070/Silent-Night.mp3" },
    { title: "Snowflake Waltz", src: "https://assets.codepen.io/1468070/We-Wish-You.mp3" }
];
let currentTrackIndex = 0;

// 图片列表（使用在线示例图片，实际使用时替换为您的图片）
photos = [
    "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&h=300&fit=crop"
];

// 初始化
function init() {
    // 设置 Canvas 大小与窗口一致
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    
    // 初始化图片
    document.getElementById('mainPhoto').src = photos[currentPhotoIndex];
    
    // 清空旧粒子并生成新粒子
    particles = [];
    createParticles();
    
    // 创建雪花
    createSnowflakes();
    
    // 初始化音频
    initAudio();
}

// 音频初始化
function initAudio() {
    audioElement = new Audio(playlist[currentTrackIndex].src);
    audioElement.loop = true;
    audioElement.volume = 0.5;
    
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        sourceNode = audioContext.createMediaElementSource(audioElement);
        gainNode = audioContext.createGain();
        
        sourceNode.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 设置初始音量
        gainNode.gain.value = 0.5;
    } catch (e) {
        console.log("Web Audio API 不支持");
    }
}

// 创建雪花
function createSnowflakes() {
    const snowflakesContainer = document.querySelector('.snowflakes');
    snowflakesContainer.innerHTML = '';
    
    for (let i = 0; i < 50; i++) {
        const snowflake = document.createElement('div');
        snowflake.className = 'snowflake';
        snowflake.style.width = Math.random() * 5 + 3 + 'px';
        snowflake.style.height = snowflake.style.width;
        snowflake.style.left = Math.random() * 100 + 'vw';
        snowflake.style.opacity = Math.random() * 0.5 + 0.3;
        snowflake.style.animationDuration = Math.random() * 10 + 5 + 's';
        snowflake.style.animationDelay = Math.random() * 5 + 's';
        snowflakesContainer.appendChild(snowflake);
    }
}

// 粒子类定义
class Particle {
    constructor(x, y, color) {
        this.baseX = x;
        this.baseY = y;
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 3 + 1;
        this.density = Math.random() * 30 + 1;
        this.vx = 0;
        this.vy = 0;
        this.friction = 0.95;
        this.spring = 0.1;
    }

    draw() {
        // 添加发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    update() {
        let dx = pointer.x - this.x;
        let dy = pointer.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let maxDist = pointer.radius;

        // 交互逻辑
        if (distance < maxDist) {
            let force = (maxDist - distance) / maxDist;
            let angle = Math.atan2(dy, dx);
            
            // 根据鼠标速度增强效果
            let forceDirectionX = Math.cos(angle) * force * this.density * 0.5;
            let forceDirectionY = Math.sin(angle) * force * this.density * 0.5;
            
            this.vx -= forceDirectionX;
            this.vy -= forceDirectionY;
        }

        // 弹簧效果返回原位
        let dxToBase = this.baseX - this.x;
        let dyToBase = this.baseY - this.y;
        
        this.vx += dxToBase * this.spring;
        this.vy += dyToBase * this.spring;
        
        // 应用摩擦力和速度
        this.vx *= this.friction;
        this.vy *= this.friction;
        
        this.x += this.vx;
        this.y += this.vy;

        // 边界检查
        const bounce = 0.8;
        if (this.x < 0) {
            this.x = 0;
            this.vx = -this.vx * bounce;
        }
        if (this.x > width) {
            this.x = width;
            this.vx = -this.vx * bounce;
        }
        if (this.y < 0) {
            this.y = 0;
            this.vy = -this.vy * bounce;
        }
        if (this.y > height) {
            this.y = height;
            this.vy = -this.vy * bounce;
        }

        this.draw();
        
        // 创建粒子拖尾效果
        if (Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1) {
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }
}

// 生成圣诞树形状的粒子
function createParticles() {
    const centerX = width / 2;
    const centerY = height / 2;
    const treeHeight = Math.min(width, height) * 0.4;
    const treeWidth = Math.min(width, height) * 0.3;

    // 添加树干的粒子
    for (let i = 0; i < 30; i++) {
        let x = centerX + (Math.random() - 0.5) * treeWidth * 0.3;
        let y = centerY + treeHeight * 0.5 + Math.random() * treeHeight * 0.3;
        particles.push(new Particle(x, y, 'rgb(139, 69, 19)'));
    }

    // 生成树叶和装饰的粒子
    for (let i = 0; i < particleCount - 30; i++) {
        let x, y, color;
        let attempts = 0;

        do {
            x = centerX + (Math.random() - 0.5) * treeWidth * 2;
            y = centerY + (Math.random() - 0.5) * treeHeight * 2;
            
            let relativeY = y - (centerY - treeHeight * 0.5);
            let maxTreeWidthAtY = (relativeY / treeHeight) * treeWidth;
            let relativeX = Math.abs(x - centerX);
            let isInTreeHeight = relativeY >= 0 && relativeY <= treeHeight;

            if (isInTreeHeight && relativeX <= maxTreeWidthAtY / 2) {
                break;
            }
            attempts++;
        } while (attempts < 1000);

        const randColor = Math.random();
        if (randColor < 0.75) {
            // 多种绿色
            color = `hsl(${120 + Math.random() * 20}, 70%, ${Math.random() * 30 + 40}%)`;
        } else if (randColor < 0.85) {
            // 金色装饰
            color = `rgb(255, ${215 + Math.random() * 40}, 0)`;
        } else if (randColor < 0.95) {
            // 红色装饰
            color = `rgb(255, ${Math.random() * 100}, ${Math.random() * 100})`;
        } else {
            // 蓝色装饰
            color = `rgb(${Math.random() * 100}, ${Math.random() * 100}, 255)`;
        }

        particles.push(new Particle(x, y, color));
    }
}

// 动画循环
function animate() {
    // 创建渐变背景
    const gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.max(width, height) / 2
    );
    gradient.addColorStop(0, 'rgba(10, 10, 30, 0.1)');
    gradient.addColorStop(1, 'rgba(5, 5, 20, 0.3)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // 绘制粒子之间的连线
    drawConnections();
    
    // 更新所有粒子
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
    }

    requestAnimationFrame(animate);
}

// 绘制粒子之间的连线
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 80) {
                const opacity = 1 - distance / 80;
                ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.2})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

// 事件处理
function handlePointerMove(event) {
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;

    // 添加移动速度检测
    const speed = Math.sqrt(
        Math.pow(clientX - pointer.x, 2) + Math.pow(clientY - pointer.y, 2)
    );
    
    // 根据移动速度调整影响半径
    pointer.radius = 100 + Math.min(speed * 0.5, 50);
    
    pointer.x = clientX;
    pointer.y = clientY;
    
    // 交互时改变图片大小
    if (event.type === 'mousemove') {
        const photo = document.getElementById('mainPhoto');
        photo.style.transform = 'scale(1.05)';
        setTimeout(() => {
            photo.style.transform = 'scale(1)';
        }, 300);
    }
}

// 音乐控制
function togglePlayPause() {
    const playPauseBtn = document.getElementById('playPauseBtn');
    const icon = playPauseBtn.querySelector('i');
    
    if (!isPlaying) {
        audioElement.play();
        icon.className = 'fas fa-pause';
        isPlaying = true;
        
        // 添加音频可视化效果
        if (audioContext) {
            startVisualizer();
        }
    } else {
        audioElement.pause();
        icon.className = 'fas fa-play';
        isPlaying = false;
    }
}

function changeTrack(direction) {
    currentTrackIndex = (currentTrackIndex + direction + playlist.length) % playlist.length;
    audioElement.src = playlist[currentTrackIndex].src;
    
    // 更新显示信息
    document.querySelector('.song-title').textContent = playlist[currentTrackIndex].title;
    
    if (isPlaying) {
        audioElement.play();
    }
}

function changeVolume(value) {
    const volume = value / 100;
    audioElement.volume = volume;
    if (gainNode) {
        gainNode.gain.value = volume;
    }
}

// 图片控制
function changePhoto(direction) {
    currentPhotoIndex = (currentPhotoIndex + direction + photos.length) % photos.length;
    const photo = document.getElementById('mainPhoto');
    
    // 添加淡入淡出效果
    photo.style.opacity = '0';
    setTimeout(() => {
        photo.src = photos[currentPhotoIndex];
        photo.style.opacity = '1';
    }, 300);
}

// 音频可视化
function startVisualizer() {
    if (!audioContext) return;
    
    const analyser = audioContext.createAnalyser();
    sourceNode.connect(analyser);
    analyser.connect(gainNode);
    
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    function updateVisualizer() {
        if (!isPlaying) return;
        
        analyser.getByteFrequencyData(dataArray);
        
        // 根据音频数据调整粒子效果
        const average = dataArray.reduce((a, b) => a + b) / bufferLength;
        pointer.radius = 100 + average * 0.3;
        
        // 添加一些随机运动
        if (average > 50) {
            particles.forEach(particle => {
                particle.vx += (Math.random() - 0.5) * average * 0.01;
                particle.vy += (Math.random() - 0.5) * average * 0.01;
            });
        }
        
        requestAnimationFrame(updateVisualizer);
    }
    
    updateVisualizer();
}

// 事件监听器
window.addEventListener('mousemove', handlePointerMove);
window.addEventListener('touchmove', handlePointerMove);
window.addEventListener('resize', init);

// 音乐控制事件
document.getElementById('playPauseBtn').addEventListener('click', togglePlayPause);
document.getElementById('prevBtn').addEventListener('click', () => changeTrack(-1));
document.getElementById('nextBtn').addEventListener('click', () => changeTrack(1));
document.getElementById('volumeSlider').addEventListener('input', (e) => changeVolume(e.target.value));

// 图片控制事件
document.getElementById('prevPhotoBtn').addEventListener('click', () => changePhoto(-1));
document.getElementById('nextPhotoBtn').addEventListener('click', () => changePhoto(1));

// 添加点击互动
canvas.addEventListener('click', (e) => {
    // 在点击位置添加特效粒子
    for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 30;
        const x = e.clientX + Math.cos(angle) * radius;
        const y = e.clientY + Math.sin(angle) * radius;
        
        const colors = ['#ff3366', '#33ffcc', '#ffcc00', '#9966ff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        particles.push(new Particle(x, y, color));
    }
});

// 初始化并启动动画
init();
animate();

// 页面加载完成后自动播放音乐（需要用户交互）
document.addEventListener('click', function initialPlay() {
    if (!isPlaying) {
        togglePlayPause();
        document.removeEventListener('click', initialPlay);
    }
}, { once: true });