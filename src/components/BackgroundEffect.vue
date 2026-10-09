<template>
  <div class="background-effect" aria-hidden="true">
    <!-- Feixes de luz volumétrica 3D (God Rays) -->
    <div class="light-ray ray-left"></div>
    <div class="light-ray ray-right"></div>

    <!-- Spotlight dinâmico que segue a posição do mouse -->
    <div class="mouse-spotlight" :style="spotlightStyle"></div>

    <!-- Grid 3D de perspectiva cibernética -->
    <div class="perspective-grid"></div>

    <!-- Canvas de Constelação 3D & Conexões Neurais Interativas -->
    <canvas ref="canvasRef" class="interactive-canvas"></canvas>

    <!-- OBJETOS 3D VISUAIS EM MOVIMENTO NO FUNDO -->
    <!-- 1. Esfera Cromada Dourada Grande (Top-Right) -->
    <div class="obj3d-item obj3d-sphere-gold" :style="objSphereGoldStyle">
      <div class="sphere-specular"></div>
      <div class="sphere-ring-orbit"></div>
    </div>

    <!-- 2. Anel Torus 3D Giratório Multi-Eixo (Top-Left) -->
    <div class="obj3d-item obj3d-torus-wrap" :style="objTorusStyle">
      <div class="torus-3d"></div>
      <div class="torus-core-dot"></div>
    </div>

    <!-- 3. Prisma / Gema de Vidro Lapidada 3D (Mid-Left) -->
    <div class="obj3d-item obj3d-gem-wrap" :style="objGemStyle">
      <div class="gem-3d"></div>
    </div>

    <!-- 4. Esfera Perolada de Vidro Translúcido (Mid-Right) -->
    <div class="obj3d-item obj3d-pearl-sphere" :style="objPearlStyle">
      <div class="pearl-highlight"></div>
    </div>

    <!-- 5. Giroscópio Orbital com Anéis Cruzados (Bottom-Right) -->
    <div class="obj3d-item obj3d-gyro-wrap" :style="objGyroStyle">
      <div class="gyro-outer"></div>
      <div class="gyro-inner"></div>
      <div class="gyro-nucleus"></div>
    </div>

    <!-- 6. Cápsula / Cilindro 3D Flutuante (Bottom-Left) -->
    <div class="obj3d-item obj3d-pill-wrap" :style="objPillStyle">
      <div class="pill-3d"></div>
    </div>

    <!-- 7. Satélites / Mini Esferas Binárias em Rotação Mútua -->
    <div class="obj3d-item obj3d-binary-system" :style="objBinaryStyle">
      <div class="binary-star star-1"></div>
      <div class="binary-star star-2"></div>
    </div>

    <!-- Orbes de Luz Volumétrica com Profundidade -->
    <div class="orb orb-1" :style="orb1Style"></div>
    <div class="orb orb-2" :style="orb2Style"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface NodeParticle {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  size: number
  alpha: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const mouseX = ref(window.innerWidth / 2)
const mouseY = ref(window.innerHeight / 2)
const smoothX = ref(window.innerWidth / 2)
const smoothY = ref(window.innerHeight / 2)

let rafId: number | null = null
const nodes: NodeParticle[] = []

// Coordenadas relativas centralizadas (-1 a 1)
const relX = computed(() => (smoothX.value - window.innerWidth / 2) / (window.innerWidth / 2 || 1))
const relY = computed(() => (smoothY.value - window.innerHeight / 2) / (window.innerHeight / 2 || 1))

const spotlightStyle = computed(() => ({
  background: `radial-gradient(850px circle at ${smoothX.value}px ${smoothY.value}px, rgba(255, 221, 72, 0.35) 0%, rgba(255, 221, 72, 0.12) 40%, transparent 75%)`
}))

// Paralaxe 3D para cada objeto com profundidade Z diferente
const objSphereGoldStyle = computed(() => ({
  transform: `translate3d(${relX.value * 35}px, ${relY.value * 35}px, 60px) rotate(${relX.value * 12}deg)`
}))

const objTorusStyle = computed(() => ({
  transform: `translate3d(${relX.value * -40}px, ${relY.value * -40}px, 45px) rotateX(${relY.value * 20}deg) rotateY(${relX.value * 20}deg)`
}))

const objGemStyle = computed(() => ({
  transform: `translate3d(${relX.value * -25}px, ${relY.value * 25}px, 35px) rotate(${relY.value * 15}deg)`
}))

const objPearlStyle = computed(() => ({
  transform: `translate3d(${relX.value * 30}px, ${relY.value * -25}px, 50px)`
}))

const objGyroStyle = computed(() => ({
  transform: `translate3d(${relX.value * 45}px, ${relY.value * 45}px, 70px) rotateX(${relY.value * -25}deg)`
}))

const objPillStyle = computed(() => ({
  transform: `translate3d(${relX.value * -35}px, ${relY.value * -30}px, 40px) rotate(${relX.value * -15}deg)`
}))

const objBinaryStyle = computed(() => ({
  transform: `translate3d(${relX.value * 20}px, ${relY.value * 20}px, 30px)`
}))

const orb1Style = computed(() => ({
  transform: `translate3d(${relX.value * 20}px, ${relY.value * 20}px, 0)`
}))

const orb2Style = computed(() => ({
  transform: `translate3d(${relX.value * -25}px, ${relY.value * -25}px, 0)`
}))

function initNodes(width: number, height: number) {
  nodes.length = 0
  const count = Math.min(48, Math.floor((width * height) / 24000))
  for (let i = 0; i < count; i++) {
    const z = Math.random() * 0.8 + 0.2
    nodes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      z,
      vx: (Math.random() - 0.5) * 0.5 * z,
      vy: (Math.random() - 0.5) * 0.5 * z,
      size: (Math.random() * 2 + 1) * z,
      alpha: (Math.random() * 0.5 + 0.3) * z
    })
  }
}

function updateAndDrawCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)
  const maxDist = 110
  const mouseDistMax = 150

  for (const n of nodes) {
    n.x += n.vx
    n.y += n.vy
    if (n.x < 0) n.x = width
    if (n.x > width) n.x = 0
    if (n.y < 0) n.y = height
    if (n.y > height) n.y = 0

    const dx = n.x - smoothX.value
    const dy = n.y - smoothY.value
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < mouseDistMax && dist > 0) {
      const force = (mouseDistMax - dist) / mouseDistMax
      n.x += (dx / dist) * force * 1.8 * n.z
      n.y += (dy / dist) * force * 1.8 * n.z
    }
  }

  ctx.save()
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const n1 = nodes[i]
      const n2 = nodes[j]
      const dx = n1.x - n2.x
      const dy = n1.y - n2.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < maxDist) {
        const lineAlpha = (1 - dist / maxDist) * 0.25 * Math.min(n1.z, n2.z)
        ctx.beginPath()
        ctx.moveTo(n1.x, n1.y)
        ctx.lineTo(n2.x, n2.y)
        ctx.strokeStyle = `rgba(255, 221, 72, ${lineAlpha})`
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
  }
  ctx.restore()

  for (const n of nodes) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255, 221, 72, ${n.alpha})`
    ctx.shadowColor = '#ffdd48'
    ctx.shadowBlur = 6 * n.z
    ctx.fill()
    ctx.restore()
  }
}

function onMouseMove(e: MouseEvent) {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
}

function updatePositions() {
  smoothX.value += (mouseX.value - smoothX.value) * 0.065
  smoothY.value += (mouseY.value - smoothY.value) * 0.065

  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      updateAndDrawCanvas(ctx, canvasRef.value.width, canvasRef.value.height)
    }
  }
  rafId = requestAnimationFrame(updatePositions)
}

function resizeCanvas() {
  if (canvasRef.value) {
    canvasRef.value.width = window.innerWidth
    canvasRef.value.height = window.innerHeight
    initNodes(window.innerWidth, window.innerHeight)
  }
}

onMounted(() => {
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  rafId = requestAnimationFrame(updatePositions)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
  window.removeEventListener('mousemove', onMouseMove)
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<style scoped>
.background-effect {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
  perspective: 1200px;
}

/* Raios de luz volumétrica */
.light-ray {
  position: absolute;
  top: -20%;
  width: 380px;
  height: 140%;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 221, 72, 0.15) 40%, transparent 80%);
  filter: blur(40px);
  opacity: 0.6;
}
.ray-left {
  left: -5%;
  transform: rotate(-25deg);
  animation: raySweep 12s ease-in-out infinite alternate;
}
.ray-right {
  right: -5%;
  transform: rotate(25deg);
  animation: raySweep 16s ease-in-out infinite alternate-reverse;
}
@keyframes raySweep {
  0%   { opacity: 0.4; transform: rotate(-22deg) scale(0.95); }
  100% { opacity: 0.75; transform: rotate(-28deg) scale(1.05); }
}

.mouse-spotlight {
  position: absolute;
  inset: 0;
  will-change: background;
}

.perspective-grid {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  background-image: radial-gradient(circle, rgba(255, 221, 72, 0.22) 1.5px, transparent 1.5px);
  background-size: 38px 38px;
  opacity: 0.8;
  mask-image: radial-gradient(circle at center, black 45%, transparent 85%);
  -webkit-mask-image: radial-gradient(circle at center, black 45%, transparent 85%);
}

.interactive-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* ESTILOS DOS OBJETOS 3D DO FUNDO */
.obj3d-item {
  position: absolute;
  pointer-events: none;
  will-change: transform;
  transform-style: preserve-3d;
}

/* 1. Esfera Dourada Grande */
.obj3d-sphere-gold {
  top: 9%;
  right: 11%;
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #ffea79 30%, #e5b800 70%, #8c6a00 100%);
  box-shadow: 0 16px 40px rgba(180, 135, 0, 0.45), inset -3px -3px 10px rgba(0, 0, 0, 0.3);
  animation: floatAndSpin 11s ease-in-out infinite;
}
.sphere-specular {
  position: absolute;
  top: 14%;
  left: 20%;
  width: 22px;
  height: 14px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  filter: blur(2px);
  transform: rotate(-30deg);
}
.sphere-ring-orbit {
  position: absolute;
  top: -12px;
  left: -12px;
  width: 114px;
  height: 114px;
  border-radius: 50%;
  border: 2px dashed rgba(255, 221, 72, 0.6);
  animation: spinRing 7s linear infinite;
}

/* 2. Anel Torus 3D Giratório */
.obj3d-torus-wrap {
  top: 14%;
  left: 9%;
  width: 85px;
  height: 85px;
  animation: torusOrbit 14s ease-in-out infinite;
}
.torus-3d {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 10px solid rgba(255, 221, 72, 0.8);
  box-shadow: 0 12px 30px rgba(255, 221, 72, 0.4), inset 0 0 14px rgba(255, 221, 72, 0.35);
  animation: torusSpin3D 8s linear infinite;
}
.torus-core-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 12px #ffdd48;
}

/* 3. Prisma de Vidro 3D */
.obj3d-gem-wrap {
  top: 48%;
  left: 7%;
  width: 65px;
  height: 65px;
  animation: gemFloat 9s ease-in-out infinite;
}
.gem-3d {
  width: 100%;
  height: 100%;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 221, 72, 0.15) 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 30px rgba(255, 221, 72, 0.3), inset 0 1px 4px #ffffff;
  animation: gemSpin 10s ease-in-out infinite alternate;
}

/* 4. Esfera Perolada */
.obj3d-pearl-sphere {
  top: 46%;
  right: 7%;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #fff4be 50%, #f0c500 100%);
  box-shadow: 0 12px 32px rgba(230, 180, 0, 0.4), inset -2px -2px 6px rgba(0, 0, 0, 0.2);
  animation: floatAndSpin 8s ease-in-out infinite 1s;
}
.pearl-highlight {
  position: absolute;
  top: 16%;
  left: 22%;
  width: 14px;
  height: 10px;
  border-radius: 50%;
  background: #ffffff;
  filter: blur(1.5px);
}

/* 5. Giroscópio Orbital (Bottom-Right) */
.obj3d-gyro-wrap {
  bottom: 11%;
  right: 9%;
  width: 100px;
  height: 100px;
  animation: floatAndSpin 13s ease-in-out infinite 2s;
}
.gyro-outer {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 3px solid rgba(255, 221, 72, 0.75);
  box-shadow: 0 0 18px rgba(255, 221, 72, 0.35);
  animation: gyroRot1 6s linear infinite;
}
.gyro-inner {
  position: absolute;
  inset: 12px;
  border-radius: 50%;
  border: 2px dashed #ffffff;
  animation: gyroRot2 4s linear infinite reverse;
}
.gyro-nucleus {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 20px;
  height: 20px;
  margin: -10px 0 0 -10px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff, #ffdd48);
  box-shadow: 0 0 14px #ffdd48;
}

/* 6. Cápsula 3D (Bottom-Left) */
.obj3d-pill-wrap {
  bottom: 12%;
  left: 10%;
  width: 32px;
  height: 75px;
  animation: pillFloat 10s ease-in-out infinite;
}
.pill-3d {
  width: 100%;
  height: 100%;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 221, 72, 0.4) 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 25px rgba(255, 221, 72, 0.25);
  animation: pillWobble 7s ease-in-out infinite alternate;
}

/* 7. Sistema Binário */
.obj3d-binary-system {
  top: 28%;
  right: 18%;
  width: 50px;
  height: 50px;
  animation: binaryOrbit 6s linear infinite;
}
.binary-star {
  position: absolute;
  border-radius: 50%;
}
.star-1 {
  top: 0;
  left: 0;
  width: 18px;
  height: 18px;
  background: radial-gradient(circle, #ffffff, #ffdd48);
  box-shadow: 0 0 10px #ffdd48;
}
.star-2 {
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  background: radial-gradient(circle, #ffffff, #ffe575);
  box-shadow: 0 0 8px #ffdd48;
}

/* Animações contínuas de rotação 3D e flutuação */
@keyframes floatAndSpin {
  0%, 100% { margin-top: 0px; margin-left: 0px; }
  50%      { margin-top: -24px; margin-left: 12px; }
}

@keyframes spinRing {
  to { transform: rotate(360deg); }
}

@keyframes torusOrbit {
  0%, 100% { margin-top: 0px; }
  50%      { margin-top: -20px; }
}

@keyframes torusSpin3D {
  0%   { transform: rotateX(60deg) rotateY(0deg) rotateZ(0deg); }
  100% { transform: rotateX(60deg) rotateY(360deg) rotateZ(360deg); }
}

@keyframes gemFloat {
  0%, 100% { margin-top: 0px; }
  50%      { margin-top: 18px; }
}

@keyframes gemSpin {
  0%   { transform: rotate(15deg) rotateX(10deg); }
  100% { transform: rotate(75deg) rotateX(45deg); }
}

@keyframes gyroRot1 {
  to { transform: rotateX(70deg) rotateZ(360deg); }
}

@keyframes gyroRot2 {
  to { transform: rotateY(70deg) rotateZ(360deg); }
}

@keyframes pillFloat {
  0%, 100% { margin-top: 0px; }
  50%      { margin-top: -18px; }
}

@keyframes pillWobble {
  0%   { transform: rotate(-15deg); }
  100% { transform: rotate(20deg); }
}

@keyframes binaryOrbit {
  to { transform: rotate(360deg); }
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.55;
}
.orb-1 {
  top: 4%;
  left: 12%;
  width: 360px;
  height: 360px;
  background: radial-gradient(circle, #ffdd48 0%, rgba(255, 221, 72, 0.4) 60%, transparent 80%);
}
.orb-2 {
  bottom: 8%;
  right: 14%;
  width: 420px;
  height: 420px;
  background: radial-gradient(circle, #ffe066 0%, rgba(255, 230, 110, 0.3) 60%, transparent 85%);
}

@media (max-width: 640px) {
  .obj3d-item {
    display: none;
  }
  .light-ray {
    width: 240px;
    opacity: 0.35;
  }
}
</style>
