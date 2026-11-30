<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, reducedMotion, SplitText } from '../../motion'

/*
  Текст, който се появява буква по буква или дума по дума (по SplitText от React Bits, с GSAP SplitText).
  Важно: текстът НЕ избледнява (без autoAlpha) – появата е само с движение/мащаб, затова надписът е
  плътен и четим през цялото време, дори анимацията да не се доизпълни. Ако нещо се обърка (напр.
  document.fonts.ready увисне или SplitText хвърли), показваме текста нормално вместо да го крием.
*/
const props = defineProps({
  text: { type: String, required: true },
  tag: { type: String, default: 'p' },
  split: { type: String, default: 'chars' }, // 'chars' | 'words'
  delay: { type: Number, default: 0 },
  stagger: { type: Number, default: 0.03 },
  duration: { type: Number, default: 0.7 },
  ease: { type: String, default: 'back.out(1.7)' },
  from: { type: Object, default: () => ({ yPercent: 100, rotation: 6 }) }
})

const el = ref(null)
const pending = ref(!reducedMotion())
let split = null
let tween = null

function restore() {
  split?.revert()
  split = null
}

function cleanup() {
  tween?.kill()
  restore()
  tween = null
}

async function play() {
  cleanup()
  if (reducedMotion()) {
    pending.value = false
    return
  }
  pending.value = true
  // изчакай шрифтовете, но не безкрайно – ако увиснат, продължаваме пак
  try {
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 600))])
  } catch { /* без значение */ }
  await nextTick()
  const node = el.value
  if (!node) {
    pending.value = false
    return
  }
  try {
    split = SplitText.create(node, {
      type: props.split === 'words' ? 'words' : 'words,chars',
      aria: 'auto'
    })
    const targets = props.split === 'words' ? split.words : split.chars
    pending.value = false
    tween = gsap.from(targets, {
      ...props.from,
      duration: props.duration,
      stagger: props.stagger,
      delay: props.delay,
      ease: props.ease,
      onComplete: restore,
      onInterrupt: restore // прекъсне ли се – връщаме текста плътен, не го оставяме местен
    })
  } catch {
    // SplitText се провали – покажи текста нормално, без анимация
    pending.value = false
    cleanup()
  }
}

onMounted(play)
// текстът „Кафета“ и подобни са константи; не пускаме повторно при всяка промяна на пропс
onBeforeUnmount(cleanup)
</script>

<template>
  <component :is="tag" :key="text" ref="el" class="split-text" :class="{ 'split-pending': pending }">{{ text }}</component>
</template>

<style scoped>
/* скрива само докато се разбива на букви (кратко); ако play() не стигне дотам, текстът остава видим */
.split-pending { visibility: hidden; }
</style>
