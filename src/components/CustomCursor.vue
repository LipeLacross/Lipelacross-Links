<template>
  <div v-if="isEnabled" class="cursor-wrapper" aria-hidden="true">
    <!-- Canvas de rastro fluido e partículas estelares -->
    <canvas ref="canvasRef" class="cursor-canvas"></canvas>

    <!-- Ondas de choque ao clicar -->
    <div
      v-for="wave in shockwaves"
      :key="wave.id"
      class="click-shockwave"
      :style="{ left: `${wave.x}px`, top: `${wave.y}px` }"
    ></div>

    <!-- Ponto central de precisão 3D -->
    <div
      class="cursor-dot"
      :class="{ 'is-hovering': isHovering, 'is-clicking': isClicking }"
      :style="dotStyle"
    >
      <div class="dot-inner"></div>
    </div>

    <!-- Anel orbital 3D seguidor com giroscópio e lerp -->
    <div
      class="cursor-ring"
      :class="{ 'is-hovering': isHovering, 'is-clicking': isClicking }"
      :style="ringStyle"
    >
      <div class="ring-core"></div>
      <div class="ring-orbit-dot"></div>
      <div class="ring-aura"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  decay: number
}

interface Point {
  x: number
  y: number
}

interface Shockwave {
  id: number
  x: number
  y: number
}

const isEnabled = ref(false)
const isHovering = ref(false)
const isClicking = ref(false)

const mouseX = ref(-100)
const mouseY = ref(-100)
const ringX = ref(-100)
const ringY = ref(-100)
const tiltX = ref(0)
const tiltY = ref(0)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationFrameId: number | null = null

const particles: Particle[] = []
const trailPoints: Point[] = []
const shockwaves = ref<Shockwave[]>([])
let shockwaveCounter = 0

const dotStyle = computed(() => ({
  transform: `translate3d(${mouseX.value}px, ${mouseY.value}px, 0)`
}))

const ringStyle = computed(() => ({
  transform: `translate3d(${ringX.value}px, ${ringY.value}px, 0) rotateX(${tiltX.value}deg) rotateY(${tiltY.value}deg) scale(${isClicking.value ? 0.8 : 1})`
}))

function createParticle(x: number, y: number, burst = false) {
  const count = burst ? 12 : 2
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = burst ? Math.random() * 4 + 1.5 : Math.random() * 1.2
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * (burst ? 4.5 : 2.5) + 1,
      alpha: 1,
      decay: burst ? 0.025 : 0.035
    })
  }
}

function updateCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)

  // 1. Desenhar rastro de luz fluida (Ribbon de luz dourada)
  if (trailPoints.length > 2) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(trailPoints[0].x, trailPoints[0].y)
    for (let i = 1; i < trailPoints.length - 1; i++) {
      const xc = (trailPoints[i].x + trailPoints[i + 1].x) / 2
      const yc = (trailPoints[i].y + trailPoints[i + 1].y) / 2
      ctx.quadraticCurveTo(trailPoints[i].x, trailPoints[i].y, xc, yc)
    }

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = isHovering.value ? 4 : 2.5
    ctx.strokeStyle = 'rgba(255, 221, 72, 0.45)'
    ctx.shadowColor = '#ffdd48'
    ctx.shadowBlur = 12
    ctx.stroke()
    ctx.restore()
  }

  // 2. Atualizar e desenhar partículas douradas
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.x += p.vx
    p.y += p.vy
    p.alpha -= p.decay

    if (p.alpha <= 0) {
      particles.splice(i, 1)
      continue
    }

    ctx.save()
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255, 221, 72, ${p.alpha * 0.9})`
    ctx.shadowColor = '#ffdd48'
    ctx.shadowBlur = 10
    ctx.fill()
    ctx.restore()
  }
}

function handleMouseMove(e: MouseEvent) {
  const prevX = mouseX.value
  const prevY = mouseY.value
  mouseX.value = e.clientX
  mouseY.value = e.clientY

  // Adicionar ao rastro suave
  trailPoints.push({ x: e.clientX, y: e.clientY })
  if (trailPoints.length > 14) {
    trailPoints.shift()
  }

  const dx = e.clientX - prevX
  const dy = e.clientY - prevY
  const speed = Math.sqrt(dx * dx + dy * dy)

  tiltX.value = Math.max(-28, Math.min(28, -dy * 1.4))
  tiltY.value = Math.max(-28, Math.min(28, dx * 1.4))

  if (speed > 6) {
    createParticle(e.clientX, e.clientY)
  }
}

function handleMouseDown(e: MouseEvent) {
  isClicking.value = true
  createParticle(e.clientX, e.clientY, true)

  const newWave: Shockwave = {
    id: ++shockwaveCounter,
    x: e.clientX,
    y: e.clientY
  }
  shockwaves.value.push(newWave)
  setTimeout(() => {
    shockwaves.value = shockwaves.value.filter((w) => w.id !== newWave.id)
  }, 750)
}

function handleMouseUp() {
  isClicking.value = false
}

function checkHoverTargets(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  const interactive = target.closest('a, button, .profile-pic, .social-link, [role="button"]')
  isHovering.value = Boolean(interactive)
}

function renderLoop() {
  const factor = isHovering.value ? 0.24 : 0.18
  ringX.value += (mouseX.value - ringX.value) * factor
  ringY.value += (mouseY.value - ringY.value) * factor

  tiltX.value += (0 - tiltX.value) * 0.08
  tiltY.value += (0 - tiltY.value) * 0.08

  // Encolher cauda quando parado
  if (trailPoints.length > 2) {
    trailPoints.shift()
  }

  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      updateCanvas(ctx, canvasRef.value.width, canvasRef.value.height)
    }
  }

  animationFrameId = requestAnimationFrame(renderLoop)
}

function resizeCanvas() {
  if (canvasRef.value) {
    canvasRef.value.width = window.innerWidth
    canvasRef.value.height = window.innerHeight
  }
}

onMounted(async () => {
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!hasFinePointer) return

  isEnabled.value = true
  // O canvas só existe no DOM depois do re-render disparado por isEnabled
  await nextTick()
  resizeCanvas()

  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('mousemove', handleMouseMove, { passive: true })
  window.addEventListener('mousemove', checkHoverTargets, { passive: true })
  window.addEventListener('mousedown', handleMouseDown)
  window.addEventListener('mouseup', handleMouseUp)

  renderLoop()
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  window.removeEventListener('resize', resizeCanvas)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mousemove', checkHoverTargets)
  window.removeEventListener('mousedown', handleMouseDown)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<style scoped>
.cursor-wrapper {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 999999;
  overflow: hidden;
  perspective: 900px;
}

.cursor-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* Ondas de choque 3D no clique */
.click-shockwave {
  position: absolute;
  width: 20px;
  height: 20px;
  margin: -10px 0 0 -10px;
  border-radius: 50%;
  border: 2px solid #ffdd48;
  box-shadow: 0 0 20px #ffdd48;
  animation: shockwaveExpand 0.75s cubic-bezier(0.1, 0.9, 0.2, 1) forwards;
}

@keyframes shockwaveExpand {
  0% {
    transform: scale(0.5);
    opacity: 1;
  }
  100% {
    transform: scale(7.5);
    opacity: 0;
  }
}

/* Dot central */
.cursor-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff 25%, #ffdd48 90%);
  box-shadow: 0 0 12px #ffdd48, 0 0 24px #ffdd48;
  transition: width 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              height 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              background 0.2s ease;
  will-change: transform;
}

.dot-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #ffffff;
  animation: dotPulse 1.6s ease-in-out infinite alternate;
}

.cursor-dot.is-hovering {
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  box-shadow: 0 0 18px #ffffff, 0 0 32px #ffdd48;
}

/* Anel 3D seguidor */
.cursor-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 42px;
  height: 42px;
  margin: -21px 0 0 -21px;
  border-radius: 50%;
  transform-style: preserve-3d;
  transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              height 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              margin 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

.ring-core {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px dashed rgba(255, 221, 72, 0.9);
  box-shadow: 0 0 18px rgba(255, 221, 72, 0.5),
              inset 0 0 12px rgba(255, 221, 72, 0.25);
  animation: ringSpin 5s linear infinite;
}

.ring-orbit-dot {
  position: absolute;
  top: -3px;
  left: 50%;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 10px #ffdd48;
  animation: orbitTrack 3s ease-in-out infinite alternate;
}

.ring-aura {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 221, 72, 0.2) 0%, transparent 70%);
}

.cursor-ring.is-hovering {
  width: 68px;
  height: 68px;
  margin: -34px 0 0 -34px;
}

.cursor-ring.is-hovering .ring-core {
  border-style: solid;
  border-color: #ffdd48;
  background: rgba(255, 221, 72, 0.16);
  box-shadow: 0 0 32px rgba(255, 221, 72, 0.8),
              inset 0 0 20px rgba(255, 221, 72, 0.35);
  backdrop-filter: blur(2px);
}

.cursor-dot.is-clicking {
  box-shadow: 0 0 24px #ffffff, 0 0 44px #ffdd48;
}

@keyframes ringSpin {
  to { transform: rotate(360deg); }
}

@keyframes orbitTrack {
  0%   { transform: rotate(0deg) translateX(4px); }
  100% { transform: rotate(180deg) translateX(-4px); }
}

@keyframes dotPulse {
  0%   { transform: scale(0.85); opacity: 0.8; }
  100% { transform: scale(1.15); opacity: 1; }
}
</style>
