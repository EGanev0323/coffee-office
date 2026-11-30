<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap, reducedMotion } from '../../motion'

/*
  Падащ сняг за коледната тема. Снежинките са ясно видими (едри, почти бели, с лека сянка),
  но пропускат докосванията (pointer-events: none) и спират при prefers-reduced-motion.
  Елементите се създават с JS и се анимират с GSAP (безкраен цикъл), затова стиловете им са инлайн.
*/
const layer = ref(null)
let tweens = []
const GLYPHS = ['❄', '❅', '❆', '•']

onMounted(() => {
  if (reducedMotion() || !layer.value) return
  const el = layer.value
  const count = window.innerWidth < 540 ? 44 : 70
  for (let i = 0; i < count; i++) {
    const f = document.createElement('span')
    f.textContent = GLYPHS[i % GLYPHS.length]
    const size = gsap.utils.random(10, 22)
    f.style.cssText =
      `position:absolute;top:0;left:${gsap.utils.random(0, 100)}vw;` +
      `color:#fff;font-size:${size}px;line-height:1;pointer-events:none;` +
      `opacity:${gsap.utils.random(0.6, 1).toFixed(2)};` +
      `text-shadow:0 1px 3px rgba(20,45,32,.45);will-change:transform;`
    el.appendChild(f)
    const dur = gsap.utils.random(7, 15)
    const drift = gsap.utils.random(-70, 70)
    tweens.push(
      gsap.fromTo(
        f,
        { y: -40, x: 0, rotation: 0 },
        {
          y: () => window.innerHeight + 50,
          x: drift,
          rotation: gsap.utils.random(-180, 180),
          duration: dur,
          delay: -gsap.utils.random(0, dur),
          ease: 'none',
          repeat: -1
        }
      )
    )
  }
})

onBeforeUnmount(() => {
  tweens.forEach((t) => t.kill())
  tweens = []
})
</script>

<template>
  <div ref="layer" class="snow" aria-hidden="true"></div>
</template>

<style scoped>
.snow {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;
}
</style>
