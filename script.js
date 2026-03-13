let pg;
const headerOffset = 0; 
const distortionRadius = 150; 
const margin = 200; 

// 性能优化：降低采样格数 (50->30)
let tilesX = 30;
let tilesY = 30;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1); // 强制 1x 像素密度，防止 Retina 屏卡顿
  pg = createGraphics(width + margin * 2, height + margin * 2);
  
  colorMode(HSB, 360, 100, 100);
  pg.colorMode(HSB, 360, 100, 100);
}

function calculateTextSize() {
  let calculatedSize = width / 8.5; 
  return constrain(calculatedSize, 30, 150); 
}

function draw() {
  let H = frameCount / 3 % 360;
  let backgroundH = (H + 180) % 360;
  background(backgroundH, 100, 50);

  pg.clear(); 
  
  let dynamicTextSize = calculateTextSize() * 1.25; 
  pg.textFont('Inter'); 
  pg.textSize(dynamicTextSize);
  pg.textLeading(dynamicTextSize * 0.9);
  pg.textStyle(BOLD);
  pg.textAlign(CENTER, CENTER);

  let depth = 40; 
  let layerSpacing = dynamicTextSize * 0.015; 
  let shadowOffsetY = (depth * layerSpacing) / 2;
  let shadowOffsetX = ((depth * layerSpacing) * tan(radians(25))) / 2; 

  for (let i = depth; i >= 0; i--) {
    pg.push();
    let waveTime = frameCount * 0.03;
    let waveOffsetX = sin(waveTime + i * 0.08); 
    let waveOffsetY = cos(waveTime + i * 0.08); 
    let layerY = i * layerSpacing; 
    
    pg.translate(
      (pg.width / 2 + shadowOffsetX), 
      (pg.height / 2 - headerOffset - shadowOffsetY) + layerY
    );
    
    pg.scale(1, 0.5); 
    pg.shearX(radians(-25)); 
    pg.translate(waveOffsetX * dynamicTextSize * 0.15, waveOffsetY * dynamicTextSize * 0.15); 
    pg.rotate(radians(waveOffsetX * 4)); 
    
    if (i === 0) {
      pg.fill(H, 100, 100); 
      pg.noStroke();
    } else {
      let layerBrightness = map(i, 0, depth, 90, 20);
      let sideHue = (H + 15) % 360; 
      pg.fill(sideHue, 100, layerBrightness);
      pg.strokeWeight(2);
      pg.stroke(sideHue, 100, layerBrightness - 20);
    }
    pg.text("LINZHI IS\nGETTING IT", 0, 0); 
    pg.pop();
  }
  
  let tileW = width / tilesX;
  let tileH = height / tilesY;
  
  for (let y = 0; y < tilesY; y++) {
    for (let x = 0; x < tilesX; x++) {
      let tileCenterX = x * tileW + tileW / 2;
      let tileCenterY = y * tileH + tileH / 2;
      let distance = dist(tileCenterX, tileCenterY, mouseX, mouseY);
      
      let localBoost = map(distance, 0, distortionRadius, 4.0, 1.05, true);
      let wave = sin((frameCount + (x * y)) * 0.01) * 10 * map(distance, 0, distortionRadius, 1.5, 1, true);

      let sw = tileW * localBoost;
      let sh = tileH * localBoost;
      let sx = (x * tileW + margin + wave) - (sw - tileW) / 2;
      let sy = (y * tileH + margin + wave) - (sh - tileH) / 2;
      
      copy(pg, sx, sy, sw, sh, x * tileW, y * tileH, tileW, tileH);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  pg = createGraphics(width + margin * 2, height + margin * 2);
  pg.colorMode(HSB, 360, 100, 100);
}
