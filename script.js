// Default cached list of cities to populate Saved Cities grid on first use
const defaultCities = [
    { name: 'New Delhi', lat: 28.6139, lon: 77.2090, country: 'India' },
    { name: 'London', lat: 51.5085, lon: -0.1257, country: 'United Kingdom' },
    { name: 'New York', lat: 40.7128, lon: -74.0060, country: 'United States' },
    { name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: 'Japan' },
    { name: 'Sydney', lat: -33.8688, lon: 151.2093, country: 'Australia' }
];

// Active State variables
let currentScreen = 'weather';
let weatherCanvasInstance = null;
let searchTimeout = null;
let currentCityData = null;

// Particle Weather Animation System
class WeatherCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animationFrameId = null;
        this.weatherCode = 0;
        this.isDay = 1;
        this.active = false;
        
        this.resize = this.resize.bind(this);
        this.loop = this.loop.bind(this);
        
        window.addEventListener('resize', this.resize);
        this.resize();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.initParticles();
    }
    
    setWeather(code, isDay) {
        this.weatherCode = code;
        this.isDay = isDay;
        this.initParticles();
        if (!this.active) {
            this.active = true;
            this.loop();
        }
    }
    
    initParticles() {
        this.particles = [];
        const isMobile = window.innerWidth < 768;
        const code = this.weatherCode;
        
        // Rain / Storm codes
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99)) {
            const count = isMobile ? 40 : 120;
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height - this.canvas.height,
                    vy: 8 + Math.random() * 8,
                    vx: -1.5 + Math.random() * 1.5,
                    length: 8 + Math.random() * 12,
                    opacity: 0.1 + Math.random() * 0.35
                });
            }
        } 
        // Snow codes
        else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
            const count = isMobile ? 25 : 70;
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    vy: 0.8 + Math.random() * 1.5,
                    vx: -0.8 + Math.random() * 0.8,
                    r: 1.5 + Math.random() * 3,
                    opacity: 0.2 + Math.random() * 0.5,
                    swing: Math.random() * 100,
                    swingSpeed: 0.01 + Math.random() * 0.02
                });
            }
        } 
        // Fog codes
        else if (code >= 45 && code <= 48) {
            const count = isMobile ? 3 : 5;
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    vx: (Math.random() - 0.5) * 0.15,
                    vy: (Math.random() - 0.5) * 0.05,
                    r: 120 + Math.random() * 120,
                    opacity: 0.02 + Math.random() * 0.04
                });
            }
        } 
        // Cloud codes (Mainly cloudy/overcast)
        else if (code === 2 || code === 3) {
            const count = isMobile ? 2 : 4;
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width * 1.5 - this.canvas.width * 0.25,
                    y: Math.random() * this.canvas.height * 0.35,
                    vx: 0.04 + Math.random() * 0.06,
                    r: 100 + Math.random() * 60,
                    opacity: 0.06 + Math.random() * 0.06
                });
            }
        } 
        // Clear / Sunny day beams
        else if ((code === 0 || code === 1) && this.isDay) {
            const count = isMobile ? 2 : 3;
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: this.canvas.width * 0.85,
                    y: this.canvas.height * 0.15,
                    angle: Math.random() * Math.PI * 2,
                    length: 150 + Math.random() * 150,
                    vx: 0.0001 + Math.random() * 0.0002, // slow rotate
                    opacity: 0.015 + Math.random() * 0.02
                });
            }
        }
    }
    
    loop() {
        if (!this.active) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const code = this.weatherCode;
        const isDark = document.documentElement.classList.contains('dark');
        
        // Rain rendering
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99)) {
            this.ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.45)' : 'rgba(59, 130, 246, 0.35)';
            this.ctx.lineWidth = 1.2;
            for (let p of this.particles) {
                this.ctx.beginPath();
                this.ctx.moveTo(p.x, p.y);
                this.ctx.lineTo(p.x + p.vx, p.y + p.length);
                this.ctx.stroke();
                
                p.y += p.vy;
                p.x += p.vx;
                
                if (p.y > this.canvas.height) {
                    p.y = -p.length;
                    p.x = Math.random() * this.canvas.width;
                }
            }
            
            // Storm flash trigger
            if (code >= 95 && code <= 99 && Math.random() < 0.003) {
                this.ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.35)';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            }
        } 
        // Snow rendering
        else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
            this.ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.75)' : 'rgba(100, 116, 139, 0.55)';
            for (let p of this.particles) {
                this.ctx.beginPath();
                this.ctx.arc(p.x + Math.sin(p.swing) * 4, p.y, p.r, 0, Math.PI * 2);
                this.ctx.fill();
                
                p.y += p.vy;
                p.swing += p.swingSpeed;
                
                if (p.y > this.canvas.height) {
                    p.y = -p.r;
                    p.x = Math.random() * this.canvas.width;
                }
            }
        } 
        // Fog rendering
        else if (code >= 45 && code <= 48) {
            for (let p of this.particles) {
                let grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
                grad.addColorStop(0, `rgba(${isDark ? '190, 200, 215' : '160, 170, 180'}, ${p.opacity})`);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                this.ctx.fillStyle = grad;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                this.ctx.fill();
                
                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x - p.r > this.canvas.width) p.x = -p.r;
                if (p.x + p.r < 0) p.x = this.canvas.width + p.r;
                if (p.y - p.r > this.canvas.height) p.y = -p.r;
                if (p.y + p.r < 0) p.y = this.canvas.height + p.r;
            }
        } 
        // Clouds rendering
        else if (code === 2 || code === 3) {
            for (let p of this.particles) {
                let grad = this.ctx.createRadialGradient(p.x, p.y, p.r * 0.2, p.x, p.y, p.r);
                grad.addColorStop(0, `rgba(${isDark ? '255, 255, 255' : '148, 163, 184'}, ${p.opacity})`);
                grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                this.ctx.fillStyle = grad;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                this.ctx.fill();
                
                p.x += p.vx;
                if (p.x - p.r > this.canvas.width) {
                    p.x = -p.r;
                    p.y = Math.random() * this.canvas.height * 0.35;
                }
            }
        } 
        // Sunbeam rendering
        else if ((code === 0 || code === 1) && this.isDay) {
            for (let p of this.particles) {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.angle);
                
                let grad = this.ctx.createLinearGradient(0, 0, 0, p.length);
                grad.addColorStop(0, `rgba(${isDark ? '253, 224, 71' : '234, 179, 8'}, ${p.opacity})`);
                grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
                this.ctx.fillStyle = grad;
                
                this.ctx.beginPath();
                this.ctx.moveTo(-10, 0);
                this.ctx.lineTo(10, 0);
                this.ctx.lineTo(35, p.length);
                this.ctx.lineTo(-35, p.length);
                this.ctx.closePath();
                this.ctx.fill();
                
                this.ctx.restore();
                p.angle += p.vx;
            }
        }
        
        this.animationFrameId = requestAnimationFrame(this.loop);
    }
    
    destroy() {
        window.removeEventListener('resize', this.resize);
        cancelAnimationFrame(this.animationFrameId);
        this.active = false;
    }
}

// Return descriptive name and icon for WMO weather code
function getWeatherInfo(code, isDay = 1) {
    const mapping = {
        0: { name: 'Clear Sky', icon: isDay ? 'sunny' : 'nights_stay' },
        1: { name: 'Mainly Clear', icon: isDay ? 'wb_sunny' : 'nights_stay' },
        2: { name: 'Partly Cloudy', icon: isDay ? 'partly_cloudy_day' : 'partly_cloudy_night' },
        3: { name: 'Overcast', icon: 'cloud' },
        45: { name: 'Foggy', icon: 'foggy' },
        48: { name: 'Foggy Mist', icon: 'foggy' },
        51: { name: 'Light Drizzle', icon: 'grain' },
        53: { name: 'Moderate Drizzle', icon: 'grain' },
        55: { name: 'Dense Drizzle', icon: 'grain' },
        61: { name: 'Light Rain', icon: 'rainy' },
        63: { name: 'Moderate Rain', icon: 'rainy' },
        65: { name: 'Heavy Rain', icon: 'rainy' },
        71: { name: 'Light Snow', icon: 'snowing' },
        73: { name: 'Moderate Snow', icon: 'snowing' },
        75: { name: 'Heavy Snow', icon: 'snowing' },
        80: { name: 'Light Showers', icon: 'rainy_light' },
        81: { name: 'Heavy Showers', icon: 'rainy_heavy' },
        82: { name: 'Violent Showers', icon: 'rainy_heavy' },
        95: { name: 'Thunderstorm', icon: 'thunderstorm' },
        96: { name: 'Storm with Hail', icon: 'thunderstorm' },
        99: { name: 'Heavy Storm', icon: 'thunderstorm' }
    };
    return mapping[code] || { name: 'Hazy', icon: 'foggy' };
}

// Return a modern CSS background sky gradient based on weather code and isDay
function getBackgroundGradient(code, isDay = 1) {
    if (!isDay) {
        if (code === 0 || code === 1) return 'linear-gradient(to bottom, #030712, #0b1528)'; // Clear night
        if (code >= 2 && code <= 3) return 'linear-gradient(to bottom, #0b0f19, #1e293b)'; // Cloudy night
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'linear-gradient(to bottom, #020617, #0f172a)'; // Rain night
        if (code >= 95 && code <= 99) return 'linear-gradient(to bottom, #080711, #020205)'; // Storm night
        return 'linear-gradient(to bottom, #0f172a, #1e293b)'; // Fog/Snow night
    } else {
        if (code === 0 || code === 1) return 'linear-gradient(to bottom, #3b82f6, #60a5fa, #fef08a)'; // Clear day (Sunny Sky Blue to Warm Horizon)
        if (code === 2 || code === 3) return 'linear-gradient(to bottom, #64748b, #94a3b8, #e2e8f0)'; // Cloudy day
        if (code >= 45 && code <= 48) return 'linear-gradient(to bottom, #475569, #64748b, #cbd5e1)'; // Foggy day
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'linear-gradient(to bottom, #1e293b, #334155, #475569)'; // Rain day
        if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'linear-gradient(to bottom, #bae6fd, #e0f2fe, #f1f5f9)'; // Snowy day (Ice Blue)
        if (code >= 95 && code <= 99) return 'linear-gradient(to bottom, #2e1065, #1e1b4b, #0f172a)'; // Storm day
        return 'linear-gradient(to bottom, #3b82f6, #f8fafc)'; // Default Clear
    }
}

// Setup Screen view routing
function switchScreen(screenId) {
    const oldScreen = document.getElementById(`screen-${currentScreen}`);
    const newScreen = document.getElementById(`screen-${screenId}`);
    
    if (oldScreen && currentScreen !== screenId) {
        oldScreen.classList.add('opacity-0', 'translate-y-4');
        setTimeout(() => {
            oldScreen.classList.add('hidden');
            
            if (newScreen) {
                newScreen.classList.remove('hidden');
                requestAnimationFrame(() => {
                    newScreen.classList.remove('opacity-0', 'translate-y-4');
                });
            }
        }, 150);
    } else if (newScreen) {
        newScreen.classList.remove('hidden');
        requestAnimationFrame(() => {
            newScreen.classList.remove('opacity-0', 'translate-y-4');
        });
    }
    
    currentScreen = screenId;
    
    // Highlight bottom navigation button
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        const screenAttr = btn.getAttribute('data-screen');
        if (screenAttr === screenId) {
            btn.classList.add('text-primary', 'active');
            btn.classList.remove('text-on-surface/75');
            updateNavIndicator(btn);
        } else {
            btn.classList.remove('text-primary', 'active');
            btn.classList.add('text-on-surface/75');
        }
    });
    
    // Custom event trigger when screen activates
    if (screenId === 'cities') {
        loadSavedCitiesList();
    } else if (screenId === 'forecast' && currentCityData) {
        document.getElementById('forecast-location-name').textContent = currentCityData.name;
    }
}

// Drag to scroll control for custom SVG line chart
function makeDraggable(container) {
    let isDown = false;
    let startX;
    let scrollLeft;
    
    container.addEventListener('mousedown', (e) => {
        isDown = true;
        container.classList.add('cursor-grabbing');
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
    });
    
    container.addEventListener('mouseleave', () => {
        isDown = false;
        container.classList.remove('cursor-grabbing');
    });
    
    container.addEventListener('mouseup', () => {
        isDown = false;
        container.classList.remove('cursor-grabbing');
    });
    
    container.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 1.5;
        container.scrollLeft = scrollLeft - walk;
    });
}

// Draw dynamic scrollable SVG line chart for temperature & precipitation
function drawHourlyChart(hourlyData) {
    const svg = document.getElementById('hourly-chart-svg');
    if (!svg) return;
    
    svg.innerHTML = '';
    
    // Extract the next 24 hours
    const temps = hourlyData.temperature_2m.slice(0, 24);
    const times = hourlyData.time.slice(0, 24);
    const rains = hourlyData.precipitation_probability.slice(0, 24);
    
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const tempRange = maxTemp - minTemp || 1;
    
    const pointSpacing = 60;
    const svgWidth = 24 * pointSpacing;
    svg.setAttribute('width', svgWidth);
    
    // Create points arrays
    const points = [];
    for (let i = 0; i < 24; i++) {
        const x = i * pointSpacing + pointSpacing / 2;
        // Scale temp values between y = 45 and y = 105 of the 150px high SVG canvas
        const y = 105 - ((temps[i] - minTemp) / tempRange) * 60;
        points.push({ x, y, temp: Math.round(temps[i]), rain: rains[i], timeStr: times[i] });
    }
    
    // Build gradient defs
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
        <linearGradient id="chart-fill-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
        </linearGradient>
    `;
    svg.appendChild(defs);
    
    // Grid lines (vertical separators)
    for (let i = 0; i < 24; i++) {
        const x = i * pointSpacing;
        const gridLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        gridLine.setAttribute('x1', x);
        gridLine.setAttribute('y1', 15);
        gridLine.setAttribute('x2', x);
        gridLine.setAttribute('y2', 135);
        gridLine.setAttribute('stroke', 'rgba(255, 255, 255, 0.05)');
        gridLine.setAttribute('stroke-width', '1');
        svg.appendChild(gridLine);
    }
    
    // Draw smooth Bezier curve line
    let dPath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cp1x = p0.x + pointSpacing / 3;
        const cp1y = p0.y;
        const cp2x = p1.x - pointSpacing / 3;
        const cp2y = p1.y;
        dPath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }
    
    const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathElement.setAttribute('d', dPath);
    pathElement.setAttribute('fill', 'none');
    pathElement.setAttribute('stroke', '#eab308');
    pathElement.setAttribute('stroke-width', '2.5');
    svg.appendChild(pathElement);
    
    // Draw filled region below line
    const fillPath = dPath + ` L ${points[points.length - 1].x} 135 L ${points[0].x} 135 Z`;
    const fillElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    fillElement.setAttribute('d', fillPath);
    fillElement.setAttribute('fill', 'url(#chart-fill-gradient)');
    svg.appendChild(fillElement);
    
    // Render points nodes, temperature text labels, and precipitation bars
    points.forEach((p, i) => {
        // Circle marker
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', p.x);
        circle.setAttribute('cy', p.y);
        circle.setAttribute('r', '3.5');
        circle.setAttribute('fill', '#eab308');
        circle.setAttribute('stroke', 'rgba(255,255,255,0.85)');
        circle.setAttribute('stroke-width', '1.5');
        svg.appendChild(circle);
        
        // Temperature numeric text label
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', p.x);
        label.setAttribute('y', p.y - 10);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('class', 'text-[10px] font-bold fill-on-surface');
        label.textContent = `${p.temp}°`;
        svg.appendChild(label);
        
        // Rain probability label
        if (p.rain > 0) {
            const rainLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            rainLabel.setAttribute('x', p.x);
            rainLabel.setAttribute('y', 123);
            rainLabel.setAttribute('text-anchor', 'middle');
            rainLabel.setAttribute('class', 'text-[8px] font-bold fill-primary/80');
            rainLabel.textContent = `💧${p.rain}%`;
            svg.appendChild(rainLabel);
        }
        
        // Time label
        const dateObj = new Date(p.timeStr);
        const hour = dateObj.getHours();
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = (hour % 12 || 12) + ' ' + ampm;
        
        const timeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        timeLabel.setAttribute('x', p.x);
        timeLabel.setAttribute('y', 138);
        timeLabel.setAttribute('text-anchor', 'middle');
        timeLabel.setAttribute('class', 'text-[9px] font-medium fill-on-surface-variant');
        timeLabel.textContent = i === 0 ? 'Now' : formattedHour;
        svg.appendChild(timeLabel);
    });
}

// Toggle Expand Forecast rows
function toggleForecastExpand(element) {
    const parent = element.parentElement;
    const panel = parent.querySelector('div:nth-child(2)');
    const chevron = parent.querySelector('.chevron-icon');
    
    if (panel.style.maxHeight && panel.style.maxHeight !== '0px') {
        panel.style.maxHeight = '0px';
        chevron.style.transform = 'rotate(0deg)';
    } else {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        chevron.style.transform = 'rotate(180deg)';
    }
}

// Render 7-day weather list
function renderForecast(dailyData) {
    const listContainer = document.getElementById('forecast-list-container');
    if (!listContainer) return;
    
    listContainer.innerHTML = '';
    
    const times = dailyData.time;
    const codes = dailyData.weather_code;
    const maxTemps = dailyData.temperature_2m_max;
    const minTemps = dailyData.temperature_2m_min;
    const appMax = dailyData.apparent_temperature_max || maxTemps;
    const appMin = dailyData.apparent_temperature_min || minTemps;
    const uvMax = dailyData.uv_index_max || [];
    const rainProb = dailyData.precipitation_probability_max || [];
    
    const globalMin = Math.min(...minTemps);
    const globalMax = Math.max(...maxTemps);
    const tempRange = globalMax - globalMin || 1;
    
    for (let i = 0; i < times.length; i++) {
        const dateObj = new Date(times[i]);
        let dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        if (i === 0) dayName = 'Today';
        
        const weather = getWeatherInfo(codes[i]);
        const minT = Math.round(minTemps[i]);
        const maxT = Math.round(maxTemps[i]);
        
        // Align range indicator bar offset percentages
        const leftPercent = ((minT - globalMin) / tempRange) * 100;
        const rightPercent = ((globalMax - maxT) / tempRange) * 100;
        const widthPercent = 100 - leftPercent - rightPercent;
        
        const card = document.createElement('div');
        card.className = 'glass-card border border-white/10 dark:border-white/5 rounded-2xl overflow-hidden transition-all duration-300';
        
        card.innerHTML = `
            <div class="p-3.5 flex items-center justify-between cursor-pointer hover:bg-white/5 active:bg-white/10 transition-colors" onclick="toggleForecastExpand(this)">
                <div class="w-16">
                    <p class="font-bold text-on-surface text-sm">${dayName}</p>
                    <p class="text-[10px] text-on-surface-variant">${dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                </div>
                <div class="flex items-center gap-1.5 flex-grow justify-center px-2">
                    <span class="material-symbols-outlined text-secondary text-2xl" style="font-variation-settings: 'FILL' 1;">${weather.icon}</span>
                    <span class="text-xs text-on-surface-variant hidden sm:inline truncate max-w-[80px]">${weather.name}</span>
                </div>
                <div class="flex items-center gap-2.5 flex-grow max-w-[130px] justify-end">
                    <span class="text-on-surface-variant font-medium text-xs w-6 text-right">${minT}°</span>
                    <div class="relative flex-grow h-1.5 bg-white/10 dark:bg-white/5 rounded-full overflow-hidden">
                        <div class="absolute h-full bg-gradient-to-r from-primary to-secondary rounded-full" style="left: ${leftPercent}%; width: ${widthPercent}%;"></div>
                    </div>
                    <span class="text-on-surface font-semibold text-xs w-6 text-right">${maxT}°</span>
                </div>
                <div class="w-5 flex justify-end">
                    <span class="material-symbols-outlined text-on-surface-variant text-sm transition-transform duration-300 chevron-icon">expand_more</span>
                </div>
            </div>
            
            <div class="max-h-0 overflow-hidden transition-all duration-300 ease-in-out bg-white/5 dark:bg-black/15 border-t border-white/5">
                <div class="p-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                        <p class="text-on-surface-variant uppercase tracking-wider text-[9px] font-bold">Feels Like</p>
                        <p class="text-on-surface font-semibold mt-0.5">${Math.round(appMin[i])}° - ${Math.round(appMax[i])}°C</p>
                    </div>
                    <div>
                        <p class="text-on-surface-variant uppercase tracking-wider text-[9px] font-bold">Max UV Index</p>
                        <p class="text-on-surface font-semibold mt-0.5">${uvMax[i] ? uvMax[i].toFixed(1) : '--'}</p>
                    </div>
                    <div>
                        <p class="text-on-surface-variant uppercase tracking-wider text-[9px] font-bold">Rain Probability</p>
                        <p class="text-on-surface font-semibold mt-0.5">${rainProb[i] !== undefined ? rainProb[i] + '%' : '0%'}</p>
                    </div>
                    <div>
                        <p class="text-on-surface-variant uppercase tracking-wider text-[9px] font-bold">Condition Details</p>
                        <p class="text-on-surface font-semibold mt-0.5">${weather.name}</p>
                    </div>
                </div>
            </div>
        `;
        
        listContainer.appendChild(card);
    }
}

// Render Air Quality details & health advice
function renderAQI(aqiData) {
    const aqiValue = Math.round(aqiData.us_aqi);
    const rawPm25 = aqiData.pm2_5;
    const rawPm10 = aqiData.pm10;
    const rawNo2 = aqiData.nitrogen_dioxide;
    const rawO3 = aqiData.ozone;
    const rawSo2 = aqiData.sulphur_dioxide;
    const rawCo = aqiData.carbon_monoxide;
    
    // Set basic values
    document.getElementById('home-aqi-value').textContent = aqiValue;
    document.getElementById('health-aqi-value').textContent = aqiValue;
    
    // Circular progress ring updates
    const progressRing = document.getElementById('aqi-progress-ring');
    if (progressRing) {
        const maxScale = 300;
        const pct = Math.min(1, aqiValue / maxScale);
        const offset = 263.89 - (pct * 263.89);
        progressRing.setAttribute('stroke-dashoffset', offset);
    }
    
    // Determine AQI category & status
    let aqiCategory = 'Good';
    let aqiColor = 'bg-green-500';
    let aqiTitle = 'Clean Air';
    let aqiDesc = 'Perfect day for outdoor sports and opening windows.';
    
    if (aqiValue > 50 && aqiValue <= 100) {
        aqiCategory = 'Moderate';
        aqiColor = 'bg-yellow-500';
        aqiTitle = 'Moderate Air Quality';
        aqiDesc = 'Sensitive individuals should limit prolonged outdoor exertion.';
    } else if (aqiValue > 100 && aqiValue <= 150) {
        aqiCategory = 'Unhealthy SG';
        aqiColor = 'bg-orange-500';
        aqiTitle = 'Unhealthy for Sensitive Groups';
        aqiDesc = 'Wear a face mask. Reduce duration of outdoor work/sports.';
    } else if (aqiValue > 150 && aqiValue <= 200) {
        aqiCategory = 'Unhealthy';
        aqiColor = 'bg-red-500';
        aqiTitle = 'Unhealthy Air Quality';
        aqiDesc = 'Limit active outdoor exposure. Keep room windows closed.';
    } else if (aqiValue > 200) {
        aqiCategory = 'Hazardous';
        aqiColor = 'bg-purple-600';
        aqiTitle = 'Severe Polluted Air';
        aqiDesc = 'Avoid going outdoors. Keep indoor air purifiers running.';
    }
    
    // Apply badges
    const homeBadge = document.getElementById('home-aqi-badge');
    const healthBadge = document.getElementById('health-aqi-badge');
    
    [homeBadge, healthBadge].forEach(badge => {
        if (badge) {
            badge.textContent = aqiCategory;
            badge.className = `text-[9px] px-2 py-0.5 rounded-full inline-block font-bold uppercase tracking-wider text-white ${aqiColor} shadow-sm`;
        }
    });
    
    document.getElementById('health-status-title').textContent = aqiTitle;
    document.getElementById('health-status-desc').textContent = aqiDesc;
    
    // Detailed Pollutant Grid layout
    const pollutantContainer = document.getElementById('pollutant-grid-container');
    if (!pollutantContainer) return;
    
    const pollutants = [
        { name: 'PM2.5', value: Math.round(rawPm25), limit: 12, unit: 'µg/m³', desc: 'Fine dust' },
        { name: 'PM10', value: Math.round(rawPm10), limit: 50, unit: 'µg/m³', desc: 'Coarse dust' },
        { name: 'NO₂', value: Math.round(rawNo2), limit: 40, unit: 'µg/m³', desc: 'Nitrogen oxide' },
        { name: 'O₃', value: Math.round(rawO3), limit: 100, unit: 'µg/m³', desc: 'Ozone' },
        { name: 'CO', value: Math.round(rawCo), limit: 4000, unit: 'µg/m³', desc: 'Carbon Monoxide' },
        { name: 'SO₂', value: Math.round(rawSo2), limit: 20, unit: 'µg/m³', desc: 'Sulphur Dioxide' }
    ];
    
    pollutantContainer.innerHTML = '';
    pollutants.forEach(p => {
        const pct = Math.min(100, (p.value / (p.limit * 2)) * 100);
        let barColor = 'bg-primary';
        if (p.value > p.limit) barColor = 'bg-secondary-fixed-dim';
        if (p.value > p.limit * 1.5) barColor = 'bg-error';
        
        const card = document.createElement('div');
        card.className = 'glass-card rounded-2xl p-3 flex flex-col justify-between';
        card.innerHTML = `
            <div class="flex justify-between items-start">
                <div>
                    <h5 class="font-bold text-xs text-on-surface">${p.name}</h5>
                    <p class="text-[9px] text-on-surface-variant font-medium">${p.desc}</p>
                </div>
                <span class="text-[10px] font-bold text-on-surface">${p.value} <span class="text-[8px] text-on-surface-variant font-normal">${p.unit}</span></span>
            </div>
            <div class="mt-2.5">
                <div class="w-full h-1 bg-white/10 dark:bg-white/5 rounded-full overflow-hidden">
                    <div class="h-full rounded-full ${barColor}" style="width: ${pct}%"></div>
                </div>
                <div class="flex justify-between text-[7px] text-on-surface-variant mt-1 uppercase font-bold tracking-wider">
                    <span>Good</span>
                    <span>Limit: ${p.limit}</span>
                </div>
            </div>
        `;
        pollutantContainer.appendChild(card);
    });
}

// Sunrise and sunset dynamic visual updates
function updateSunriseSunset(sunriseStr, sunsetStr) {
    const sunDot = document.getElementById('sun-position-dot');
    const sunriseLabel = document.getElementById('sunrise-time-label');
    const sunsetLabel = document.getElementById('sunset-time-label');
    const daylightRemaining = document.getElementById('daylight-remaining-text');
    
    if (!sunriseStr || !sunsetStr) return;
    
    const sunrise = new Date(sunriseStr);
    const sunset = new Date(sunsetStr);
    const now = new Date();
    
    // Format sunrise/sunset timestamps
    const formatOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
    if (sunriseLabel) sunriseLabel.textContent = sunrise.toLocaleTimeString('en-US', formatOptions);
    if (sunsetLabel) sunsetLabel.textContent = sunset.toLocaleTimeString('en-US', formatOptions);
    
    const totalDaylightMs = sunset - sunrise;
    const currentProgressMs = now - sunrise;
    let t = currentProgressMs / totalDaylightMs;
    
    if (t >= 0 && t <= 1) {
        // If daylight is active, compute coordinates on semi-circle SVG path
        const theta = Math.PI - t * Math.PI; // Go from left (180deg) to right (0deg)
        const cx = 50 + 40 * Math.cos(theta);
        const cy = 45 - 40 * Math.sin(theta);
        
        if (sunDot) {
            sunDot.setAttribute('cx', cx);
            sunDot.setAttribute('cy', cy);
            sunDot.style.display = 'block';
        }
        
        const remainingMs = sunset - now;
        const hours = Math.floor(remainingMs / (1000 * 60 * 60));
        const mins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
        if (daylightRemaining) {
            daylightRemaining.textContent = `${hours}h ${mins}m of daylight remaining`;
        }
    } else {
        // Night state, hide sun pointer
        if (sunDot) sunDot.style.display = 'none';
        if (daylightRemaining) {
            if (now < sunrise) {
                const diffMs = sunrise - now;
                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                daylightRemaining.textContent = `Sunrise in ${hours}h ${mins}m`;
            } else {
                daylightRemaining.textContent = 'Sunset has passed (Night)';
            }
        }
    }
}

// Active Theme setting storage & retrieval
function initTheme() {
    const isDark = localStorage.getItem('theme') !== 'light';
    setDarkClass(isDark);
    
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentDark = document.documentElement.classList.contains('dark');
            setDarkClass(!currentDark);
        });
    }
}

function setDarkClass(isDark) {
    const root = document.documentElement;
    const themeIcon = document.getElementById('theme-icon');
    
    if (isDark) {
        root.classList.add('dark');
        root.classList.remove('light');
        if (themeIcon) themeIcon.textContent = 'light_mode';
        localStorage.setItem('theme', 'dark');
    } else {
        root.classList.remove('dark');
        root.classList.add('light');
        if (themeIcon) themeIcon.textContent = 'dark_mode';
        localStorage.setItem('theme', 'light');
    }
    
    // Re-render location weather gradient background and update dynamic accents
    if (currentCityData && currentCityData.code !== undefined) {
        document.getElementById('bg-sky-gradient').style.background = getBackgroundGradient(currentCityData.code, currentCityData.isDay);
        updateDynamicAccentColors(currentCityData.code, currentCityData.isDay);
    }
}

function updateDynamicAccentColors(code, isDay) {
    const root = document.documentElement;
    if (!isDay) {
        // Night -> Dark Navy theme settings
        root.style.setProperty('--color-primary', '#60a5fa');
        root.style.setProperty('--color-primary-rgb', '96, 165, 250');
        root.style.setProperty('--color-secondary', '#3b82f6');
        return;
    }
    
    // Sunny -> Golden Yellow
    if (code === 0 || code === 1) {
        root.style.setProperty('--color-primary', '#eab308');
        root.style.setProperty('--color-primary-rgb', '234, 179, 8');
        root.style.setProperty('--color-secondary', '#f59e0b');
    }
    // Cloudy -> Soft Gray
    else if (code === 2 || code === 3) {
        root.style.setProperty('--color-primary', '#94a3b8');
        root.style.setProperty('--color-primary-rgb', '148, 163, 184');
        root.style.setProperty('--color-secondary', '#64748b');
    }
    // Rain -> Blue
    else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        root.style.setProperty('--color-primary', '#3b82f6');
        root.style.setProperty('--color-primary-rgb', '59, 130, 246');
        root.style.setProperty('--color-secondary', '#1e40af');
    }
    // Thunderstorm -> Purple
    else if (code >= 95 && code <= 99) {
        root.style.setProperty('--color-primary', '#a855f7');
        root.style.setProperty('--color-primary-rgb', '168, 85, 247');
        root.style.setProperty('--color-secondary', '#7e22ce');
    }
    // Snow -> Ice Blue
    else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        root.style.setProperty('--color-primary', '#06b6d4');
        root.style.setProperty('--color-primary-rgb', '6, 182, 212');
        root.style.setProperty('--color-secondary', '#0891b2');
    }
    // Sunset / twilight
    else {
        root.style.setProperty('--color-primary', '#f97316');
        root.style.setProperty('--color-primary-rgb', '249, 115, 22');
        root.style.setProperty('--color-secondary', '#db2777');
    }
}

// Handle Saved Cities data store
function getSavedCities() {
    const list = localStorage.getItem('saved_cities');
    if (!list) {
        localStorage.setItem('saved_cities', JSON.stringify(defaultCities));
        return defaultCities;
    }
    return JSON.parse(list);
}

function saveCity(cityObj) {
    let saved = getSavedCities();
    if (!saved.some(c => c.name.toLowerCase() === cityObj.name.toLowerCase())) {
        saved.push(cityObj);
        localStorage.setItem('saved_cities', JSON.stringify(saved));
    }
}

function deleteCity(name) {
    let saved = getSavedCities();
    saved = saved.filter(c => c.name.toLowerCase() !== name.toLowerCase());
    localStorage.setItem('saved_cities', JSON.stringify(saved));
    loadSavedCitiesList();
}

// Display list of Saved Cities in Cities screen view
async function loadSavedCitiesList() {
    const container = document.getElementById('saved-cities-list');
    if (!container) return;
    
    container.innerHTML = '';
    const list = getSavedCities();
    
    // Loading layout helper
    container.innerHTML = '<div class="text-xs text-on-surface-variant text-center py-4">Updating city conditions...</div>';
    
    const promises = list.map(async (city) => {
        try {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`);
            const data = await res.json();
            return {
                ...city,
                temp: Math.round(data.current.temperature_2m),
                code: data.current.weather_code,
                isDay: data.current.is_day
            };
        } catch (e) {
            console.error('Failed to load city conditions', e);
            return { ...city, temp: '--', code: 0, isDay: 1 };
        }
    });
    
    const updated = await Promise.all(promises);
    container.innerHTML = '';
    
    updated.forEach(city => {
        const weather = getWeatherInfo(city.code, city.isDay);
        const card = document.createElement('div');
        card.className = 'glass-card glass-card-interactive p-3.5 rounded-2xl flex items-center justify-between cursor-pointer group relative overflow-hidden';
        
        card.innerHTML = `
            <div class="z-10">
                <h4 class="font-bold text-sm text-on-surface">${city.name}</h4>
                <p class="text-[10px] text-on-surface-variant font-medium">${city.country}</p>
                <p class="text-xs mt-1.5 text-primary font-semibold">${weather.name}</p>
            </div>
            <div class="flex items-center gap-2.5 z-10">
                <span class="material-symbols-outlined text-3xl text-secondary" style="font-variation-settings: 'FILL' 1;">${weather.icon}</span>
                <span class="font-light text-2xl text-on-surface">${city.temp}°</span>
            </div>
            <button class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-on-surface flex items-center justify-center z-20" onclick="event.stopPropagation(); deleteCity('${city.name}')">
                <span class="material-symbols-outlined text-[12px]">close</span>
            </button>
        `;
        
        card.addEventListener('click', () => {
            selectCity(city.lat, city.lon, city.name, city.country);
        });
        
        container.appendChild(card);
    });
}

// Toggle focus autocomplete search input box
function focusSearch() {
    switchScreen('cities');
    const searchInput = document.getElementById('city-search-input');
    if (searchInput) {
        searchInput.focus();
    }
}

// Core weather details loading & renderer
async function fetchWeatherData(lat, lon, cityName) {
    const skeleton = document.getElementById('loading-skeleton');
    skeleton.classList.remove('hidden');
    
    // Hide dashboard
    document.querySelectorAll('.screen-view').forEach(view => {
        view.classList.add('hidden', 'opacity-0', 'translate-y-4');
    });
    
    try {
        // Fetch weather details + air quality index metrics concurrently
        const [weatherRes, aqiRes] = await Promise.all([
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`),
            fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`)
        ]);
        
        const weatherData = await weatherRes.json();
        const aqiData = await aqiRes.json();
        
        // Store active variables
        currentCityData = {
            name: cityName,
            lat: lat,
            lon: lon,
            code: weatherData.current.weather_code,
            isDay: weatherData.current.is_day
        };
        
        // Render view panels
        document.getElementById('current-city-name').innerHTML = `<span class="material-symbols-outlined text-primary text-[15px] align-middle mr-1">location_on</span>${cityName}`;
        document.getElementById('current-temp-label').innerHTML = `${Math.round(weatherData.current.temperature_2m)}<span class="text-2xl align-top mt-2 inline-block">°C</span>`;
        
        // Date formatting
        const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        document.getElementById('current-date-label').textContent = `Today, ${dateLabel}`;
        
        // Icon & Description
        const weatherMeta = getWeatherInfo(weatherData.current.weather_code, weatherData.current.is_day);
        document.getElementById('current-weather-name').textContent = weatherMeta.name;
        
        const currentIconEl = document.getElementById('current-weather-icon');
        currentIconEl.textContent = weatherMeta.icon;
        
        // Max/Min temperatures
        document.getElementById('current-max-temp').textContent = `${Math.round(weatherData.daily.temperature_2m_max[0])}°C`;
        document.getElementById('current-min-temp').textContent = `${Math.round(weatherData.daily.temperature_2m_min[0])}°C`;
        
        // Wind details
        document.getElementById('wind-speed-text').textContent = `${Math.round(weatherData.current.wind_speed_10m)} km/h`;
        document.getElementById('wind-dir-text').textContent = getWindDirectionText(weatherData.current.wind_direction_10m);
        document.getElementById('wind-arrow').style.transform = `rotate(${weatherData.current.wind_direction_10m}deg)`;
        
        // Feels like scale
        const feelsLike = Math.round(weatherData.current.apparent_temperature);
        const actual = Math.round(weatherData.current.temperature_2m);
        document.getElementById('feels-like-temp').textContent = `${feelsLike}°C`;
        
        const diff = feelsLike - actual;
        let feelsDesc = 'Similar to the actual temperature.';
        if (diff > 0.5) feelsDesc = `${diff.toFixed(0)}°C warmer than actual.`;
        else if (diff < -0.5) feelsDesc = `${Math.abs(diff).toFixed(0)}°C cooler than actual.`;
        document.getElementById('feels-like-text').textContent = feelsDesc;
        
        // Relative Feels Like indicator slider (-10 to 50 scale)
        const feelsPct = Math.max(0, Math.min(100, ((feelsLike - (-10)) / 60) * 100));
        document.getElementById('feels-like-bar-indicator').style.left = `${feelsPct}%`;
        
        // Humidity details
        const humidity = weatherData.current.relative_humidity_2m;
        document.getElementById('humidity-value').textContent = `${humidity}%`;
        
        // Simple dew point formula: T - ((100 - RH)/5)
        const dewPoint = Math.round(actual - ((100 - humidity) / 5));
        document.getElementById('humidity-dewpoint').textContent = `Dew point: ${dewPoint}°`;
        
        // Animate drop fill height (from bottom = 40 to top = 0)
        const dropFillY = 40 - (humidity / 100) * 40;
        document.getElementById('humidity-droplet-fill').setAttribute('y', dropFillY);
        
        // Pressure status (standard is 1013.25)
        const pressure = Math.round(weatherData.current.pressure_msl);
        document.getElementById('pressure-value').textContent = `${pressure} hPa`;
        
        let pStatus = 'Normal';
        if (pressure > 1022) pStatus = 'High Barometer';
        else if (pressure < 1008) pStatus = 'Low Barometer';
        document.getElementById('pressure-status-label').textContent = pStatus;
        
        const pressPct = Math.max(0, Math.min(100, ((pressure - 950) / 100) * 100));
        document.getElementById('pressure-indicator-bar').style.width = `${pressPct}%`;
        
        // Sunrise & Sunset visuals
        updateSunriseSunset(weatherData.daily.sunrise[0], weatherData.daily.sunset[0]);
        
        // Draw custom SVG chart
        drawHourlyChart(weatherData.hourly);
        
        // Render Forecast list
        renderForecast(weatherData.daily);
        
        // Render AQI dials & status recommendations
        renderAQI(aqiData.current);
        
        // Update canvas animation background
        if (weatherCanvasInstance) {
            weatherCanvasInstance.setWeather(weatherData.current.weather_code, weatherData.current.is_day);
        }
        
        // Set transition backgrounds and accent colors
        document.getElementById('bg-sky-gradient').style.background = getBackgroundGradient(weatherData.current.weather_code, weatherData.current.is_day);
        updateDynamicAccentColors(weatherData.current.weather_code, weatherData.current.is_day);
        
        // UV Index Card populating
        const uvValue = weatherData.daily.uv_index_max ? weatherData.daily.uv_index_max[0] : 0;
        const uvValEl = document.getElementById('uv-index-value');
        const uvStatEl = document.getElementById('uv-index-status');
        const uvBarEl = document.getElementById('uv-index-bar-indicator');
        if (uvValEl) uvValEl.textContent = uvValue.toFixed(1);
        
        let uvStatus = 'Low';
        if (uvValue > 2 && uvValue <= 5) uvStatus = 'Moderate';
        else if (uvValue > 5 && uvValue <= 7) uvStatus = 'High';
        else if (uvValue > 7 && uvValue <= 10) uvStatus = 'Very High';
        else if (uvValue > 10) uvStatus = 'Extreme';
        if (uvStatEl) uvStatEl.textContent = `${uvStatus} risk of harm.`;
        
        const uvPct = Math.max(0, Math.min(100, (uvValue / 12) * 100));
        if (uvBarEl) uvBarEl.style.left = `${uvPct}%`;

        // Visibility Card populating (calculated based on cloud cover and fog weather codes)
        const visibilityValEl = document.getElementById('visibility-value');
        const visibilityStatEl = document.getElementById('visibility-status');
        const visibilityBarEl = document.getElementById('visibility-bar-indicator');
        
        let visKm = 10;
        if (weatherData.current.cloud_cover !== undefined) {
            visKm = 10 - (weatherData.current.cloud_cover / 100) * 8;
            if (weatherData.current.weather_code >= 45 && weatherData.current.weather_code <= 48) {
                visKm = 1.5; // Foggy visibility degradation
            }
        }
        if (visibilityValEl) visibilityValEl.textContent = `${visKm.toFixed(1)} km`;
        
        let visStatus = 'Clear';
        if (visKm < 1) visStatus = 'Dense Fog';
        else if (visKm < 2) visStatus = 'Fog';
        else if (visKm < 5) visStatus = 'Mist';
        else if (visKm < 8) visStatus = 'Haze';
        if (visibilityStatEl) visibilityStatEl.textContent = `Visibility is ${visStatus.toLowerCase()}.`;
        
        const visPct = Math.max(0, Math.min(100, (visKm / 10) * 100));
        if (visibilityBarEl) visibilityBarEl.style.left = `${visPct}%`;
        
    } catch (e) {
        console.warn('Error fetching dynamic weather api, falling back to mock data:', e);
        loadFallbackStaticData(cityName);
    } finally {
        // Remove loading skeleton screen overlay
        skeleton.classList.add('hidden');
        switchScreen(currentScreen);
    }
}

// Degrading fallback mock dataset
function loadFallbackStaticData(cityName) {
    document.getElementById('current-city-name').innerHTML = `<span class="material-symbols-outlined text-primary text-[15px] align-middle mr-1">location_on</span>${cityName}`;
    document.getElementById('current-temp-label').innerHTML = `22<span class="text-2xl align-top mt-2 inline-block">°C</span>`;
    document.getElementById('current-weather-name').textContent = 'Partly Cloudy';
    document.getElementById('current-weather-icon').textContent = 'partly_cloudy_day';
    document.getElementById('current-max-temp').textContent = '26°C';
    document.getElementById('current-min-temp').textContent = '14°C';
    document.getElementById('wind-speed-text').textContent = '10 km/h';
    document.getElementById('wind-dir-text').textContent = 'NW';
    document.getElementById('feels-like-temp').textContent = '21°C';
    document.getElementById('feels-like-text').textContent = 'Similar to the actual temperature.';
    document.getElementById('feels-like-bar-indicator').style.left = '50%';
    document.getElementById('humidity-value').textContent = '60%';
    document.getElementById('humidity-dewpoint').textContent = 'Dew point: 13°';
    document.getElementById('humidity-droplet-fill').setAttribute('y', '16');
    document.getElementById('pressure-value').textContent = '1016 hPa';
    document.getElementById('pressure-status-label').textContent = 'Normal';
    document.getElementById('pressure-indicator-bar').style.width = '66%';
    
    // Hide Sunrise SVG
    const sunDot = document.getElementById('sun-position-dot');
    if (sunDot) sunDot.style.display = 'none';
    document.getElementById('sunrise-time-label').textContent = '06:12 AM';
    document.getElementById('sunset-time-label').textContent = '05:45 PM';
    document.getElementById('daylight-remaining-text').textContent = 'Sunset has passed (Night)';
    
    // Update fallback background
    if (weatherCanvasInstance) {
        weatherCanvasInstance.setWeather(2, 1);
    }
    document.getElementById('bg-sky-gradient').style.background = getBackgroundGradient(2, 1);
    updateDynamicAccentColors(2, 1);
    
    // Fallback UV & Visibility metrics
    const uvValEl = document.getElementById('uv-index-value');
    const uvStatEl = document.getElementById('uv-index-status');
    const uvBarEl = document.getElementById('uv-index-bar-indicator');
    if (uvValEl) uvValEl.textContent = '4.2';
    if (uvStatEl) uvStatEl.textContent = 'Moderate risk of harm.';
    if (uvBarEl) uvBarEl.style.left = '35%';

    const visibilityValEl = document.getElementById('visibility-value');
    const visibilityStatEl = document.getElementById('visibility-status');
    const visibilityBarEl = document.getElementById('visibility-bar-indicator');
    if (visibilityValEl) visibilityValEl.textContent = '9.5 km';
    if (visibilityStatEl) visibilityStatEl.textContent = 'Visibility is clear.';
    if (visibilityBarEl) visibilityBarEl.style.left = '95%';
}

function getWindDirectionText(deg) {
    const sectors = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return sectors[Math.round(deg / 22.5) % 16];
}

// Autocomplete City Selection
function selectCity(lat, lon, name, country = '') {
    saveCity({ name, lat, lon, country });
    fetchWeatherData(lat, lon, name);
    switchScreen('weather');
}

// Align dynamic layout sliding navigations
function updateNavIndicator(activeBtn) {
    const indicator = document.getElementById('nav-indicator');
    if (!activeBtn || !indicator) return;
    
    const rect = activeBtn.getBoundingClientRect();
    const navRect = activeBtn.parentElement.getBoundingClientRect();
    
    indicator.style.left = `${rect.left - navRect.left}px`;
    indicator.style.width = `${rect.width}px`;
}

// Initialize bindings and geolocations on window load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    // Start weather background particles
    weatherCanvasInstance = new WeatherCanvas('weather-canvas');
    
    // Connect navigation button click listeners
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-screen');
            switchScreen(target);
        });
    });
    
    // Resize handler triggers sliding pill layout updates
    window.addEventListener('resize', () => {
        const activeBtn = document.querySelector('.nav-btn.active');
        if (activeBtn) updateNavIndicator(activeBtn);
    });
    
    // Initial positioning
    const activeBtn = document.querySelector('.nav-btn[data-screen="weather"]');
    if (activeBtn) {
        activeBtn.classList.add('text-primary', 'active');
        updateNavIndicator(activeBtn);
    }
    
    // Setup horizontal drag scrolls
    const scrollContainer = document.getElementById('hourly-chart-scroll-container');
    if (scrollContainer) {
        makeDraggable(scrollContainer);
    }
    
    // Search Autocomplete input handlers
    const searchInput = document.getElementById('city-search-input');
    const resultsDiv = document.getElementById('search-autocomplete-results');
    
    if (searchInput && resultsDiv) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value.trim();
            if (query.length < 2) {
                resultsDiv.classList.add('hidden');
                return;
            }
            
            searchTimeout = setTimeout(async () => {
                try {
                    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
                    const data = await res.json();
                    
                    resultsDiv.innerHTML = '';
                    resultsDiv.classList.remove('hidden');
                    
                    if (data.results && data.results.length > 0) {
                        data.results.forEach(city => {
                            const div = document.createElement('div');
                            div.className = 'px-4 py-2.5 hover:bg-white/10 dark:hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-b-0 text-sm flex items-center justify-between';
                            div.innerHTML = `
                                <div>
                                    <span class="font-bold text-on-surface">${city.name}</span>, 
                                    <span class="text-xs text-on-surface-variant">${city.admin1 ? city.admin1 + ', ' : ''}${city.country}</span>
                                </div>
                                <span class="material-symbols-outlined text-xs text-on-surface-variant">arrow_forward</span>
                            `;
                            div.addEventListener('click', () => {
                                selectCity(city.latitude, city.longitude, city.name, city.country);
                                searchInput.value = '';
                                resultsDiv.classList.add('hidden');
                            });
                            resultsDiv.appendChild(div);
                        });
                    } else {
                        resultsDiv.innerHTML = '<div class="px-4 py-3 text-xs text-on-surface-variant text-center">No locations found.</div>';
                    }
                } catch (err) {
                    console.error('Error fetching geocoding suggestions', err);
                }
            }, 300);
        });
        
        // Hide search suggestions on document blur
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !resultsDiv.contains(e.target)) {
                resultsDiv.classList.add('hidden');
            }
        });
    }
    
    // Check Geolocation or default coordinates on startup
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            // Try to look up geolocation city name using reverse lookup or default name
            fetchWeatherData(pos.coords.latitude, pos.coords.longitude, 'My Location');
        },
        (err) => {
            // Falls back to New Delhi on geolocation failure
            console.log('Geolocation denied or unavailable. Loading default city New Delhi.');
            fetchWeatherData(28.6139, 77.2090, 'New Delhi');
        }
    );

    // ===================== AI WEATHER CHATBOT INIT =====================
    initChatBot();
});

// ===================== AI WEATHER CHATBOT MODULE =====================

// Gemini API Key — stored in localStorage, prompted on first use
let GEMINI_API_KEY = localStorage.getItem('gemini_api_key') || '';

let chatHistory = []; // Gemini conversation history
let chatIsTyping = false;

function initChatBot() {
    // Set welcome timestamp
    const welcomeTime = document.getElementById('chat-welcome-time');
    if (welcomeTime) {
        welcomeTime.textContent = formatChatTime(new Date());
    }

    // Clean up if old key is in localStorage
    if (localStorage.getItem('gemini_api_key') === 'AQ.Ab8RN6Kthkd0EPk858kfnvueedpruO6Yv3zyT9tHpbqhNmzAvQ') {
        localStorage.removeItem('gemini_api_key');
        GEMINI_API_KEY = '';
    }

    // Send button handler
    const sendBtn = document.getElementById('chat-send-btn');
    const chatInput = document.getElementById('chat-input');

    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', handleChatSend);
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleChatSend();
            }
        });
    }

    // Clear chat button
    const clearBtn = document.getElementById('chat-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            chatHistory = [];
            const messagesDiv = document.getElementById('chat-messages');
            if (messagesDiv) {
                messagesDiv.innerHTML = `
                    <div class="chat-bubble-ai flex items-start gap-2.5">
                        <div class="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span class="material-symbols-outlined text-white text-[14px]" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
                        </div>
                        <div class="chat-message-ai glass-card rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]">
                            <p class="text-sm text-on-surface leading-relaxed">🗑️ Chat cleared! Ask me anything about the weather.</p>
                            <p class="text-[9px] text-on-surface-variant mt-1.5 text-right">${formatChatTime(new Date())}</p>
                        </div>
                    </div>
                `;
            }
        });
    }

    // Suggestion chips
    const chips = document.querySelectorAll('.chat-chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const chatInput = document.getElementById('chat-input');
            const text = chip.textContent.trim();
            if (chatInput) {
                chatInput.value = text;
                chatInput.focus();
                handleChatSend();
            }
        });
    });
}

// Prompt the user to enter their Gemini API key via native browser dialog
function promptForApiKey() {
    const key = prompt("Please enter your free Gemini API Key from aistudio.google.com to enable Weather AI:");
    if (key && key.trim().length > 10) {
        GEMINI_API_KEY = key.trim();
        localStorage.setItem('gemini_api_key', GEMINI_API_KEY);
        appendChatMessage('ai', "✅ API key saved! I'm ready to answer your weather questions.");
    }
}

function handleLocalCommand(commandText) {
    const cmd = commandText.toLowerCase().trim();
    
    // /setkey command to save API key
    if (cmd.startsWith('/setkey ')) {
        const key = commandText.slice(8).trim();
        if (key.length > 10) {
            GEMINI_API_KEY = key;
            localStorage.setItem('gemini_api_key', key);
            appendChatMessage('ai', "✅ API key saved! I'm now ready to answer your weather questions.");
        } else {
            appendChatMessage('ai', "❌ Invalid key. Usage: /setkey YOUR_API_KEY");
        }
        return;
    }

    if (cmd === '/clear') {
        chatHistory = [];
        const messagesDiv = document.getElementById('chat-messages');
        if (messagesDiv) {
            messagesDiv.innerHTML = `
                <div class="chat-bubble-ai flex items-start gap-2.5">
                    <div class="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span class="material-symbols-outlined text-white text-[14px]" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
                    </div>
                    <div class="chat-message-ai glass-card rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]">
                        <p class="text-sm text-on-surface leading-relaxed">🗑️ Chat cleared! Ask me anything about the weather.</p>
                        <p class="text-[9px] text-on-surface-variant mt-1.5 text-right">${formatChatTime(new Date())}</p>
                    </div>
                </div>
            `;
        }
        return;
    }
    
    if (cmd === '/help') {
        const helpMessage = `🤖 Available AI Chat Commands:
/weather or /home - Switch to Home screen
/forecast - Switch to 7-Day Forecast
/health or /aqi - Switch to Air Quality
/cities - Open City Search
/clear - Clear conversation
/setkey YOUR_KEY - Set your Gemini API key
/help - Show this help`;
        appendChatMessage('ai', helpMessage);
        return;
    }
    
    if (cmd === '/weather' || cmd === '/home') {
        switchScreen('weather');
        appendChatMessage('ai', "🔄 Switched to Home Weather view!");
        return;
    }
    
    if (cmd === '/forecast') {
        switchScreen('forecast');
        appendChatMessage('ai', "🔄 Switched to 7-Day Forecast view!");
        return;
    }
    
    if (cmd === '/health' || cmd === '/aqi') {
        switchScreen('health');
        appendChatMessage('ai', "🔄 Switched to Health & Air Quality view!");
        return;
    }
    
    if (cmd === '/cities') {
        switchScreen('cities');
        appendChatMessage('ai', "🔄 Switched to Cities & Location Search view!");
        return;
    }
    
    // Default fallback for unknown commands
    appendChatMessage('ai', `❌ Unknown command: ${commandText}. Type /help to see all supported commands.`);
}

async function handleChatSend() {
    if (chatIsTyping) return;

    const chatInput = document.getElementById('chat-input');
    const message = chatInput ? chatInput.value.trim() : '';
    if (!message) return;

    // Clear input immediately
    if (chatInput) chatInput.value = '';

    // Append user message
    appendChatMessage('user', message);

    // Intercept slash commands
    if (message.startsWith('/')) {
        handleLocalCommand(message);
        return;
    }

    // Show typing indicator (simulate thinking)
    const typingId = showTypingIndicator();
    chatIsTyping = true;

    // Simulate a short thinking delay for natural feel
    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 600));

    try {
        const reply = getLocalBotReply(message);
        removeTypingIndicator(typingId);
        appendChatMessage('ai', reply);
        chatHistory.push({ role: 'user', text: message });
        chatHistory.push({ role: 'model', text: reply });
    } catch (err) {
        removeTypingIndicator(typingId);
        appendChatMessage('ai', "⚠️ Something went wrong. Please try again.");
    } finally {
        chatIsTyping = false;
    }
}

// ===================== OFFLINE LOCAL BOT ENGINE =====================
function getLocalBotReply(message) {
    const q = message.toLowerCase();

    // Read live weather data from DOM
    const city     = currentCityData?.name || 'your city';
    const temp     = document.getElementById('current-temp-label')?.textContent?.trim() || '--';
    const weather  = document.getElementById('current-weather-name')?.textContent?.trim() || '--';
    const maxT     = document.getElementById('current-max-temp')?.textContent?.trim() || '--';
    const minT     = document.getElementById('current-min-temp')?.textContent?.trim() || '--';
    const humidity = document.getElementById('humidity-value')?.textContent?.trim() || '--';
    const wind     = document.getElementById('wind-speed-text')?.textContent?.trim() || '--';
    const windDir  = document.getElementById('wind-dir-text')?.textContent?.trim() || '--';
    const feels    = document.getElementById('feels-like-temp')?.textContent?.trim() || '--';
    const feelsD   = document.getElementById('feels-like-text')?.textContent?.trim() || '';
    const pressure = document.getElementById('pressure-value')?.textContent?.trim() || '--';
    const dew      = document.getElementById('humidity-dewpoint')?.textContent?.trim() || '--';
    const sunrise  = document.getElementById('sunrise-time-label')?.textContent?.trim() || '--';
    const sunset   = document.getElementById('sunset-time-label')?.textContent?.trim() || '--';
    const daylight = document.getElementById('daylight-remaining-text')?.textContent?.trim() || '--';
    const aqi      = document.getElementById('health-aqi-value')?.textContent?.trim() || '--';
    const aqiLabel = document.getElementById('health-aqi-badge')?.textContent?.trim() || '--';
    const aqiDesc  = document.getElementById('health-status-desc')?.textContent?.trim() || '';

    // Parse numeric temperature for advice
    const tempNum = parseFloat(temp);

    // ── Greetings ──
    if (/^(hi|hello|hey|good morning|good evening|howdy|sup|yo)\b/.test(q)) {
        return `👋 Hey there! I'm your offline Weather AI for ${city}. It's currently ${temp} and ${weather}. What would you like to know?`;
    }

    // ── How are you ──
    if (/how are you|how r u|how's it going/.test(q)) {
        return `😊 I'm doing great! Ready to help with your weather questions. Currently in ${city}: ${temp}, ${weather}. Ask me anything!`;
    }

    // ── Temperature ──
    if (/\b(temp|temperature|how hot|how cold|how warm|degrees|celsius|°c)\b/.test(q)) {
        let advice = '';
        if (!isNaN(tempNum)) {
            if (tempNum >= 38) advice = "It's extremely hot — stay hydrated and avoid direct sunlight! ☀️";
            else if (tempNum >= 33) advice = "It's quite hot — light clothes and sunscreen recommended. 🌞";
            else if (tempNum >= 27) advice = "Warm and pleasant weather today. 😊";
            else if (tempNum >= 20) advice = "Comfortable temperature — a light jacket may help in shade. 🌤️";
            else if (tempNum >= 12) advice = "It's cool — wear a jacket or sweater. 🧥";
            else advice = "It's cold — bundle up warm! 🧤";
        }
        return `🌡️ Right now in ${city} it's **${temp}** and ${weather}.\nToday's range: High ${maxT} / Low ${minT}.\nFeels like: ${feels} ${feelsD ? `(${feelsD})` : ''}.\n${advice}`;
    }

    // ── Feels like ──
    if (/feels like|real feel|apparent/.test(q)) {
        return `🌡️ It feels like **${feels}** in ${city} right now. ${feelsD ? `The AI describes this as "${feelsD}".` : ''} The actual temperature is ${temp}.`;
    }

    // ── Rain / umbrella ──
    if (/\b(rain|raining|umbrella|drizzle|shower|precipitation|wet)\b/.test(q)) {
        const isRainy = /rain|shower|drizzle|thunder/i.test(weather);
        if (isRainy) {
            return `☂️ Yes, it looks like **${weather}** in ${city} right now. Definitely bring an umbrella! Humidity is at ${humidity}.`;
        } else {
            return `🌤️ No rain expected currently in ${city}. The weather is **${weather}** with ${humidity} humidity. You should be fine without an umbrella for now!`;
        }
    }

    // ── Wind ──
    if (/\b(wind|windy|breeze|gust|blowing)\b/.test(q)) {
        const windNum = parseFloat(wind);
        let windDesc = '';
        if (!isNaN(windNum)) {
            if (windNum > 60) windDesc = 'Strong winds — be careful outdoors! 💨';
            else if (windNum > 30) windDesc = 'Moderate winds — hold on to your hat! 🌬️';
            else if (windNum > 10) windDesc = 'Light breeze — pleasant outdoors. 😊';
            else windDesc = 'Very calm, barely any wind today. 🍃';
        }
        return `💨 Wind in ${city}: **${wind}** from the **${windDir}** direction.\n${windDesc}`;
    }

    // ── Humidity ──
    if (/\b(humid|humidity|muggy|moisture|dew point|dewpoint)\b/.test(q)) {
        const humNum = parseFloat(humidity);
        let humDesc = '';
        if (!isNaN(humNum)) {
            if (humNum > 80) humDesc = 'Very humid — it may feel uncomfortable and sticky. 😓';
            else if (humNum > 60) humDesc = 'Moderately humid — relatively comfortable. 😐';
            else humDesc = 'Low humidity — air feels dry and fresh. 😊';
        }
        return `💧 Humidity in ${city} is at **${humidity}**.\nDew point: ${dew}.\n${humDesc}`;
    }

    // ── What to wear ──
    if (/\b(wear|outfit|dress|clothes|clothing|attire)\b/.test(q)) {
        let outfit = '';
        if (!isNaN(tempNum)) {
            if (tempNum >= 35) outfit = '👕 Light t-shirt and shorts. Sunglasses and sunscreen are a must!';
            else if (tempNum >= 28) outfit = '👕 Light t-shirt is perfect. Consider a cap for sun protection.';
            else if (tempNum >= 22) outfit = '👕 Casual clothes. A light layer in the evening would be handy.';
            else if (tempNum >= 15) outfit = '🧥 Jeans and a long-sleeve shirt or light jacket.';
            else if (tempNum >= 8)  outfit = '🧥 A warm jacket or coat. Layers are key!';
            else outfit = '🧤 Full winter gear — warm coat, scarf, gloves, and boots!';
        }
        const isRainy = /rain|shower|drizzle/i.test(weather);
        const rainTip = isRainy ? '\n☂️ Also bring an umbrella — rain expected!' : '';
        return `👗 For ${city} at ${temp} (${weather}):\n${outfit}${rainTip}`;
    }

    // ── Umbrella ──
    if (/umbrella/.test(q)) {
        const isRainy = /rain|shower|drizzle|thunder/i.test(weather);
        return isRainy
            ? `☂️ Yes! The weather shows **${weather}** — bring an umbrella!`
            : `🌤️ Shouldn't need one today — it's **${weather}** in ${city}.`;
    }

    // ── Air quality / AQI ──
    if (/\b(aqi|air quality|pollution|pm2\.5|pollutant|breathe|smog|clean air)\b/.test(q)) {
        return `🌬️ Air Quality in ${city}: AQI **${aqi}** (${aqiLabel}).\n${aqiDesc}`;
    }

    // ── Sunrise / Sunset ──
    if (/\b(sunrise|dawn|morning light)\b/.test(q)) {
        return `🌅 Sunrise in ${city} is at **${sunrise}**.`;
    }
    if (/\b(sunset|dusk|evening light)\b/.test(q)) {
        return `🌇 Sunset in ${city} is at **${sunset}**. Daylight remaining: ${daylight}.`;
    }
    if (/\b(daylight|sunlight|day length)\b/.test(q)) {
        return `☀️ Daylight remaining in ${city}: **${daylight}**.\nSunrise: ${sunrise} | Sunset: ${sunset}.`;
    }

    // ── Pressure ──
    if (/\b(pressure|barometric|baro)\b/.test(q)) {
        return `📊 Atmospheric pressure in ${city}: **${pressure}**.`;
    }

    // ── General weather / summary ──
    if (/\b(weather|forecast|today|how's outside|outside|conditions|sky)\b/.test(q)) {
        return `🌤️ Current weather in **${city}**:\n• Condition: ${weather}\n• Temp: ${temp} (feels like ${feels})\n• High / Low: ${maxT} / ${minT}\n• Humidity: ${humidity}\n• Wind: ${wind} from ${windDir}\n• AQI: ${aqi} (${aqiLabel})`;
    }

    // ── Outdoor activities ──
    if (/\b(outdoor|outside|exercise|run|jog|walk|picnic|trip|park|play)\b/.test(q)) {
        const isRainy = /rain|shower|drizzle|thunder/i.test(weather);
        const isHot = !isNaN(tempNum) && tempNum >= 35;
        if (isRainy) return `🌧️ Outdoor activities might be affected — ${weather} in ${city}. Consider indoor alternatives or bring rain gear.`;
        if (isHot)   return `🥵 It's ${temp} in ${city}! Outdoor activities are possible but stay hydrated and avoid peak afternoon sun.`;
        return `✅ Great conditions for outdoor activities in ${city}! It's ${temp} and ${weather}. Enjoy!`;
    }

    // ── Thank you ──
    if (/\b(thank|thanks|thx|ty)\b/.test(q)) {
        return `😊 You're welcome! If you have more weather questions, just ask anytime!`;
    }

    // ── Goodbye ──
    if (/\b(bye|goodbye|see you|ciao|take care)\b/.test(q)) {
        return `👋 Take care! Stay safe in ${weather} weather. Come back anytime for weather updates!`;
    }

    // ── Fallback ──
    return `🤔 I'm your offline Weather AI for ${city}. I can answer questions about:\n• 🌡️ Temperature & feels like\n• ☂️ Rain & precipitation\n• 💨 Wind conditions\n• 💧 Humidity\n• 🌅 Sunrise & sunset\n• 👕 What to wear\n• 🌬️ Air quality\n\nTry asking: "How hot today?" or "Will it rain?"`;
}


// Build weather context string from current live data
function buildWeatherContext() {
    if (!currentCityData) {
        return 'No weather data is currently loaded. The user has not selected a city yet.';
    }

    const city = currentCityData.name || 'Unknown';

    // Pull live values from the rendered DOM elements (populated by fetchWeatherData)
    const temp = document.getElementById('current-temp-label')?.textContent?.replace(/<[^>]+>/g, '') || '--';
    const weatherName = document.getElementById('current-weather-name')?.textContent || '--';
    const maxTemp = document.getElementById('current-max-temp')?.textContent || '--';
    const minTemp = document.getElementById('current-min-temp')?.textContent || '--';
    const humidity = document.getElementById('humidity-value')?.textContent || '--';
    const windSpeed = document.getElementById('wind-speed-text')?.textContent || '--';
    const windDir = document.getElementById('wind-dir-text')?.textContent || '--';
    const feelsLike = document.getElementById('feels-like-temp')?.textContent || '--';
    const feelsDesc = document.getElementById('feels-like-text')?.textContent || '--';
    const pressure = document.getElementById('pressure-value')?.textContent || '--';
    const pressureStatus = document.getElementById('pressure-status-label')?.textContent || '--';
    const dewPoint = document.getElementById('humidity-dewpoint')?.textContent || '--';
    const sunrise = document.getElementById('sunrise-time-label')?.textContent || '--';
    const sunset = document.getElementById('sunset-time-label')?.textContent || '--';
    const daylight = document.getElementById('daylight-remaining-text')?.textContent || '--';
    const aqiVal = document.getElementById('health-aqi-value')?.textContent || '--';
    const aqiBadge = document.getElementById('health-aqi-badge')?.textContent || '--';
    const aqiDesc = document.getElementById('health-status-desc')?.textContent || '--';

    return `CURRENT WEATHER DATA for ${city}:
- Condition: ${weatherName}
- Temperature: ${temp} (feels like ${feelsLike} — ${feelsDesc})
- Today's Range: High ${maxTemp} / Low ${minTemp}
- Humidity: ${humidity} (${dewPoint})
- Wind: ${windSpeed} from ${windDir}
- Pressure: ${pressure} (${pressureStatus})
- Sunrise: ${sunrise} | Sunset: ${sunset}
- Daylight: ${daylight}
- Air Quality Index (US AQI): ${aqiVal} — ${aqiBadge}
- AQI Advice: ${aqiDesc}`;
}

// Append a chat message bubble to the messages container
function appendChatMessage(role, text) {
    const messagesDiv = document.getElementById('chat-messages');
    if (!messagesDiv) return;

    const timeStr = formatChatTime(new Date());

    const wrapper = document.createElement('div');

    if (role === 'ai') {
        wrapper.className = 'chat-bubble-ai flex items-start gap-2.5';
        wrapper.innerHTML = `
            <div class="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                <span class="material-symbols-outlined text-white text-[14px]" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
            </div>
            <div class="chat-message-ai glass-card rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]">
                <p class="text-sm text-on-surface leading-relaxed">${escapeHTML(text).replace(/\n/g, '<br>')}</p>
                <p class="text-[9px] text-on-surface-variant mt-1.5 text-right">${timeStr}</p>
            </div>
        `;
    } else {
        wrapper.className = 'chat-bubble-user flex items-end gap-2.5 justify-end';
        wrapper.innerHTML = `
            <div class="chat-message-user rounded-2xl rounded-br-sm px-3.5 py-2.5 max-w-[80%]">
                <p class="text-sm text-on-surface leading-relaxed">${escapeHTML(text).replace(/\n/g, '<br>')}</p>
                <p class="text-[9px] text-on-surface-variant mt-1.5 text-right">${timeStr}</p>
            </div>
            <div class="w-7 h-7 rounded-full bg-white/10 dark:bg-white/5 flex items-center justify-center flex-shrink-0 mb-0.5">
                <span class="material-symbols-outlined text-on-surface-variant text-[14px]">person</span>
            </div>
        `;
    }

    messagesDiv.appendChild(wrapper);

    // Auto-scroll to bottom
    requestAnimationFrame(() => {
        messagesDiv.scrollTo({ top: messagesDiv.scrollHeight, behavior: 'smooth' });
    });
}

// Show animated typing indicator, return unique ID
function showTypingIndicator() {
    const messagesDiv = document.getElementById('chat-messages');
    if (!messagesDiv) return null;

    const id = `typing-${Date.now()}`;
    const wrapper = document.createElement('div');
    wrapper.id = id;
    wrapper.className = 'chat-bubble-ai flex items-start gap-2.5';
    wrapper.innerHTML = `
        <div class="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
            <span class="material-symbols-outlined text-white text-[14px]" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
        </div>
        <div class="chat-message-ai glass-card rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
    `;
    messagesDiv.appendChild(wrapper);
    requestAnimationFrame(() => {
        messagesDiv.scrollTo({ top: messagesDiv.scrollHeight, behavior: 'smooth' });
    });
    return id;
}

function removeTypingIndicator(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.remove();
}

function formatChatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

