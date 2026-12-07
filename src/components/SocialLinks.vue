<template>
  <div class="social-links" ref="containerRef" @mousemove="onMouseMove" @mouseleave="onMouseLeave">
    <!-- Avatar com giroscópio de anéis 3D -->
    <div class="profile-wrapper">
      <div class="gyro-ring gyro-1" aria-hidden="true"></div>
      <div class="gyro-ring gyro-2" aria-hidden="true"></div>
      <div class="orbital-glow" aria-hidden="true"></div>

      <button
        type="button"
        class="profile-button"
        :aria-label="`Animar foto de ${userProfileStore.profile.name}`"
        @click="userProfileStore.toggleProfileAnimation"
      >
        <img
          :src="userProfileStore.profile.profilePic"
          :alt="`Foto de ${userProfileStore.profile.name}`"
          class="profile-pic"
          :class="{ animate: userProfileStore.isAnimating }"
        />
      </button>
    </div>

    <!-- Palco do card: mantém os orbitais posicionados em relação ao card -->
    <div class="card-stage">
      <!-- Card com 3D Tilt e Tracing Border Beam -->
      <div class="content-container" :style="cardTransformStyle">
        <!-- Feixe de luz correndo pela borda (Border Beam) -->
        <div class="border-beam" aria-hidden="true"></div>
        <div class="card-sheen" :style="cardSheenStyle" aria-hidden="true"></div>

        <!-- Badge de escassez interativo -->
        <div class="status-badge">
          <span class="status-dot"></span>
          <span class="status-text">Agenda lotada</span>
        </div>

        <div class="info-container">
          <h1 class="name">{{ userProfileStore.profile.name }}</h1>
          <p class="role">{{ userProfileStore.profile.role }}</p>
        </div>

        <div class="links-container">
          <a
            v-for="link in userProfileStore.profile.socialLinks"
            :key="link.name"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            :class="link.name.toLowerCase()"
            :title="link.title"
            @mousemove="onButtonHover"
            @mouseleave="onButtonLeave"
          >
            <span class="btn-shimmer" aria-hidden="true"></span>
            <img :src="link.icon" :alt="link.name" class="social-icon" />
            <span class="link-label">{{ link.name }}</span>
            <span class="arrow-indicator" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <!-- Elementos 3D Visuais ao redor do Card (Orbitais e Flutuantes) -->
      <div class="card-orbiters" aria-hidden="true">
        <div class="orb-3d orb-sphere-1" :style="orbSphere1Style"></div>
        <div class="orb-3d orb-ring-1" :style="orbRing1Style"></div>
        <div class="orb-3d orb-sphere-2" :style="orbSphere2Style"></div>
        <div class="orb-3d orb-pill-1" :style="orbPill1Style"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserProfileStore } from '../modules/userProfile'

const userProfileStore = useUserProfileStore()
const containerRef = ref<HTMLElement | null>(null)

const rotateX = ref(0)
const rotateY = ref(0)
const sheenX = ref(50)
const sheenY = ref(50)

function onMouseMove(e: MouseEvent) {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  const centerX = rect.width / 2
  const centerY = rect.height / 2

  rotateY.value = Number(((x - centerX) / (centerX || 1) * 9).toFixed(2))
  rotateX.value = Number(((centerY - y) / (centerY || 1) * 9).toFixed(2))

  sheenX.value = Number(((x / (rect.width || 1)) * 100).toFixed(1))
  sheenY.value = Number(((y / (rect.height || 1)) * 100).toFixed(1))
}

function onMouseLeave() {
  rotateX.value = 0
  rotateY.value = 0
  sheenX.value = 50
  sheenY.value = 50
}

// Em dispositivos sem hover real (toque), o transform magnético fica preso
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches

function onButtonHover(e: MouseEvent) {
  if (!canHover) return
  const btn = e.currentTarget as HTMLElement
  const rect = btn.getBoundingClientRect()
  const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.12
  const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.12
  btn.style.transform = `translate3d(${offsetX}px, ${offsetY - 3}px, 12px) scale(1.025)`
}

function onButtonLeave(e: MouseEvent) {
  const btn = e.currentTarget as HTMLElement
  btn.style.transform = ''
}

const cardTransformStyle = computed(() => ({
  transform: `perspective(1000px) rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg) translateZ(12px)`
}))

const cardSheenStyle = computed(() => ({
  background: `radial-gradient(circle at ${sheenX.value}% ${sheenY.value}%, rgba(255, 221, 72, 0.28) 0%, transparent 65%)`
}))

const orbSphere1Style = computed(() => ({
  transform: `translate3d(${rotateY.value * -3.2}px, ${rotateX.value * 3.2}px, 45px) rotate(${rotateY.value * 2}deg)`
}))

const orbRing1Style = computed(() => ({
  transform: `translate3d(${rotateY.value * 2.8}px, ${rotateX.value * -2.8}px, 35px) rotateX(60deg) rotateZ(${rotateY.value * 3}deg)`
}))

const orbSphere2Style = computed(() => ({
  transform: `translate3d(${rotateY.value * 3.5}px, ${rotateX.value * 3.5}px, 50px)`
}))

const orbPill1Style = computed(() => ({
  transform: `translate3d(${rotateY.value * -2.4}px, ${rotateX.value * -2.4}px, 25px) rotate(-25deg)`
}))
</script>

<style scoped>
.social-links {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  width: 100%;
  position: relative;
  z-index: 2;
  perspective: 1200px;
  transform-style: preserve-3d;
  padding: 30px 16px;
  box-sizing: border-box;
}

/* Avatar e giroscópio orbital 3D */
.profile-wrapper {
  position: relative;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
}

.profile-button {
  position: relative;
  z-index: 2;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  line-height: 0;
}

.profile-button:focus-visible {
  outline: 3px solid #1f1f1f;
  outline-offset: 4px;
}

.gyro-ring {
  position: absolute;
  border-radius: 50%;
  border: 2px dashed #ffdd48;
  pointer-events: none;
}

.gyro-1 {
  width: 236px;
  height: 236px;
  opacity: 0.75;
  animation: gyroSpin1 7s linear infinite;
  box-shadow: 0 0 16px rgba(255, 221, 72, 0.4);
}

.gyro-2 {
  width: 218px;
  height: 218px;
  border-color: #ffffff;
  opacity: 0.6;
  animation: gyroSpin2 5s linear infinite reverse;
}

.orbital-glow {
  position: absolute;
  width: 210px;
  height: 210px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, #ffdd48, #ffffff, #ffe066, #ffdd48);
  filter: blur(14px);
  opacity: 0.85;
  animation: gyroSpin1 10s linear infinite;
}

.profile-pic {
  width: 196px;
  height: 196px;
  border-radius: 50%;
  object-fit: cover;
  position: relative;
  z-index: 2;
  border: 4px solid #ffffff;
  box-shadow: 0 12px 35px rgba(255, 221, 72, 0.55), 0 4px 12px rgba(0, 0, 0, 0.12);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
  will-change: transform;
}

.profile-pic:hover {
  transform: scale(1.06) translateZ(24px);
  box-shadow: 0 18px 45px rgba(255, 221, 72, 0.85), 0 6px 16px rgba(0, 0, 0, 0.15);
}

.profile-pic.animate {
  animation: profileBounce 0.9s cubic-bezier(.36, 1.56, .64, 1) both;
}

@keyframes gyroSpin1 {
  to { transform: rotate(360deg); }
}

@keyframes gyroSpin2 {
  to { transform: rotateX(55deg) rotate(360deg); }
}

@keyframes profileBounce {
  0%   { transform: scale(1) rotate(0deg); }
  20%  { transform: scale(1.1, 0.92) rotate(-6deg); }
  40%  { transform: scale(0.94, 1.08) rotate(4deg); }
  60%  { transform: scale(1.04, 0.96) rotate(-2deg); }
  80%  { transform: scale(0.98, 1.02) rotate(1deg); }
  100% { transform: scale(1) rotate(0deg); }
}

/* Palco do card: referência de posicionamento dos orbitais */
.card-stage {
  position: relative;
  width: 92%;
  max-width: 320px;
  transform-style: preserve-3d;
}

/* Card Principal com Border Beam */
.content-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: 24px 22px 28px;
  border-radius: 36px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    0 24px 50px rgba(0, 0, 0, 0.08),
    0 6px 20px rgba(255, 221, 72, 0.3),
    inset 0 1px 2px rgba(255, 255, 255, 0.95);
  width: 100%;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
  transform-style: preserve-3d;
  transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

.border-beam {
  position: absolute;
  inset: 0;
  border-radius: 36px;
  pointer-events: none;
  border: 1.5px solid transparent;
  background: conic-gradient(from 0deg, transparent 75%, #ffdd48 90%, #ffffff 96%, transparent 100%) border-box;
  -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: destination-out;
  mask-composite: exclude;
  animation: beamRotate 5s linear infinite;
  z-index: 3;
}

@keyframes beamRotate {
  to { transform: rotate(360deg); }
}

.card-sheen {
  position: absolute;
  inset: 0;
  border-radius: 36px;
  pointer-events: none;
  z-index: 1;
}

/* Badge de escassez */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(255, 120, 30, 0.12);
  border: 1px solid rgba(255, 120, 30, 0.45);
  padding: 5px 13px;
  border-radius: 20px;
  font-size: 0.76rem;
  font-weight: 700;
  color: #9e3600;
  margin-bottom: 14px;
  transform: translateZ(25px);
  box-shadow: 0 2px 10px rgba(255, 120, 30, 0.12);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff5722;
  box-shadow: 0 0 10px #ff5722;
  animation: pulseDot 1.6s ease-in-out infinite;
}

@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(1.45); }
}

.info-container {
  margin-bottom: 20px;
  position: relative;
  z-index: 2;
  transform: translateZ(28px);
}

.name {
  font-weight: 800;
  font-size: 1.85rem;
  margin: 0;
  color: #1f1f1f;
  letter-spacing: -0.02em;
}

.role {
  font-weight: 600;
  font-size: 1.02rem;
  margin: 4px 0 0;
  color: #555555;
}

/* Links Sociais com Efeito Magnético */
.links-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 13px;
  width: 100%;
  position: relative;
  z-index: 2;
  transform: translateZ(32px);
}

.social-link {
  width: 100%;
  max-width: 220px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  box-sizing: border-box;
  border-radius: 26px;
  text-decoration: none;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.98rem;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.28);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 0.2s ease;
  will-change: transform;
}

.link-label {
  position: relative;
  z-index: 2;
  flex: 1;
  text-align: center;
}

.social-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
  position: relative;
  z-index: 2;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.arrow-indicator {
  font-size: 1.1rem;
  opacity: 0.7;
  transform: translateX(-2px);
  transition: transform 0.25s ease, opacity 0.25s ease;
  position: relative;
  z-index: 2;
}

.social-link:hover .arrow-indicator {
  transform: translateX(2px) scale(1.15);
  opacity: 1;
}

.social-link:hover .social-icon {
  transform: scale(1.18) rotate(6deg);
}

.btn-shimmer {
  position: absolute;
  top: 0;
  left: -100%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transform: skewX(-20deg);
  transition: left 0.6s ease;
  z-index: 1;
}

.social-link:hover .btn-shimmer {
  left: 150%;
}

.social-link:active {
  transform: translateY(2px) scale(0.97) !important;
}

/* Paletas 3D */
.instagram {
  background: linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045);
  box-shadow: 0 6px 0 #61218b, 0 12px 20px rgba(131, 58, 180, 0.35);
}
.instagram:active { box-shadow: 0 2px 0 #61218b; }

.linkedin {
  background: linear-gradient(135deg, #0a66c2, #0077b5);
  box-shadow: 0 6px 0 #084d93, 0 12px 20px rgba(10, 102, 194, 0.35);
}
.linkedin:active { box-shadow: 0 2px 0 #084d93; }

.youtube {
  background: linear-gradient(135deg, #ff0000, #c4302b);
  box-shadow: 0 6px 0 #93221e, 0 12px 20px rgba(196, 48, 43, 0.35);
}
.youtube:active { box-shadow: 0 2px 0 #93221e; }

.github {
  background: linear-gradient(135deg, #24292e, #181717);
  box-shadow: 0 6px 0 #0d1117, 0 12px 20px rgba(36, 41, 46, 0.35);
}
.github:active { box-shadow: 0 2px 0 #0d1117; }

.lacrosstech {
  background: linear-gradient(135deg, #ffdd48, #f5c400);
  color: #1f1f1f !important;
  box-shadow: 0 6px 0 #cfa300, 0 12px 20px rgba(255, 221, 72, 0.5);
}
.lacrosstech:active { box-shadow: 0 2px 0 #cfa300; }

/* Elementos 3D Visuais Orbitais ao Redor do Card */
.card-orbiters {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.orb-3d {
  position: absolute;
  pointer-events: none;
  will-change: transform;
}

/* Esfera 3D Dourada com reflexo especular */
.orb-sphere-1 {
  width: 52px;
  height: 52px;
  top: 18%;
  left: -28px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #ffdd48 40%, #cfa300 80%, #7a6000 100%);
  box-shadow: 0 12px 25px rgba(207, 163, 0, 0.4), inset -2px -2px 6px rgba(0, 0, 0, 0.25);
  animation: orbHover1 8s ease-in-out infinite;
}

/* Anel Torus 3D Translúcido */
.orb-ring-1 {
  width: 64px;
  height: 64px;
  bottom: 22%;
  right: -32px;
  border-radius: 50%;
  border: 7px solid rgba(255, 221, 72, 0.75);
  background: transparent;
  box-shadow: 0 10px 24px rgba(255, 221, 72, 0.35), inset 0 0 12px rgba(255, 221, 72, 0.3);
  animation: orbHover2 10s ease-in-out infinite reverse;
}

/* Micro-esfera de luz */
.orb-sphere-2 {
  width: 26px;
  height: 26px;
  top: 4%;
  right: -14px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ffffff 10%, #ffe575 55%, #e5b300 100%);
  box-shadow: 0 6px 18px rgba(255, 221, 72, 0.5);
  animation: orbHover1 6s ease-in-out infinite 1s;
}

/* Cápsula de vidro 3D */
.orb-pill-1 {
  width: 18px;
  height: 44px;
  bottom: 6%;
  left: -12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 221, 72, 0.3) 100%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  animation: orbHover2 7s ease-in-out infinite 2s;
}

@keyframes orbHover1 {
  0%, 100% { margin-top: 0px; }
  50%      { margin-top: -15px; }
}

@keyframes orbHover2 {
  0%, 100% { margin-top: 0px; }
  50%      { margin-top: 15px; }
}

/* Responsividade Mobile & Tablet */
@media (max-width: 640px) {
  .social-links {
    padding: 24px 12px 28px;
    min-height: 100dvh;
    justify-content: center;
  }

  .profile-wrapper {
    margin-bottom: 18px;
  }

  .profile-pic {
    width: 154px;
    height: 154px;
  }

  .gyro-1 {
    width: 186px;
    height: 186px;
  }

  .gyro-2 {
    width: 172px;
    height: 172px;
  }

  .orbital-glow {
    width: 164px;
    height: 164px;
  }

  .card-stage {
    width: 95%;
    max-width: 320px;
  }

  .content-container {
    padding: 20px 16px 24px;
    border-radius: 30px;
  }

  .status-badge {
    padding: 4px 10px;
    font-size: 0.72rem;
    margin-bottom: 10px;
  }

  .name {
    font-size: 1.6rem;
  }

  .role {
    font-size: 0.95rem;
  }

  .links-container {
    gap: 11px;
  }

  .social-link {
    height: 48px;
    padding: 0 16px;
    font-size: 0.92rem;
  }

  .social-icon {
    width: 22px;
    height: 22px;
  }

  .card-orbiters {
    display: none;
  }
}
</style>
