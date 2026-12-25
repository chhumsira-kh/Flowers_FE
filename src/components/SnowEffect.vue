
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const snowflakes = ref([])
let interval

const createSnowflake = () => ({
  id: Math.random(),
  left: Math.random() * 100,
  size: Math.random() * 8 + 3,
  duration: Math.random() * 8 + 5,
  delay: Math.random() * 3,
  opacity: Math.random() * 0.7 + 0.3,
  drift: Math.random() * 150 - 75
})

onMounted(() => {
  snowflakes.value = Array.from(
    { length: 60 },
    createSnowflake
  )

  interval = setInterval(() => {
    snowflakes.value.shift()
    snowflakes.value.push(createSnowflake())
  }, 1000)
})

onUnmounted(() => {
  clearInterval(interval)
})
</script>

<template>
  <div class="snow-container">
    <span
      v-for="snow in snowflakes"
      :key="snow.id"
      class="snowflake"
      :style="{
        left: snow.left + '%',
        fontSize: snow.size + 'px',
        animationDuration: snow.duration + 's',
        animationDelay: '-' + snow.delay + 's',
        opacity: snow.opacity,
        '--drift': snow.drift + 'px'
      }"
    >
      ❄
    </span>
  </div>
</template>

<style scoped>
.snow-container {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 9999;
}

.snowflake {
  position: absolute;
  top: -30px;
  color: white;
  user-select: none;
  animation: snowfall linear infinite;
  will-change: transform;
}

@keyframes snowfall {
  0% {
    transform: translate3d(0, -30px, 0) rotate(0deg);
  }

  100% {
    transform: translate3d(var(--drift), 105vh, 0)
      rotate(360deg);
  }
}
</style>
