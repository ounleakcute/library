<template>
  <div
    class="generated-book-cover"
    :class="{ compact, 'has-thumbnail': coverImageUrl && !thumbnailFailed }"
    :style="coverStyle"
    role="img"
    :aria-label="`${title || 'Untitled Volume'} book cover`"
  >
    <img
      v-if="coverImageUrl && !thumbnailFailed"
      class="drive-cover"
      :src="coverImageUrl"
      :alt="`${title || 'Untitled Volume'} cover`"
      @error="thumbnailFailed = true"
    />
    <div v-else class="cover-frame">
      <span v-if="compact" class="cover-monogram">{{ initial }}</span>
      <div v-else class="cover-content">
        <span class="cover-ornament" aria-hidden="true">❦</span>
        <span class="cover-monogram">{{ initial }}</span>
        <h2 class="cover-title">{{ title || 'Untitled Volume' }}</h2>
        <span class="cover-rule"></span>
        <span class="cover-footer">PDF cover unavailable</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  title: { type: String, default: '' },
  pdfUrl: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  compact: { type: Boolean, default: false }
})

const getDriveFileId = (url) => {
  const source = url || ''
  const match = source.match(/\/(?:file|document|presentation)\/d\/([^/?#]+)/) || source.match(/[?&]id=([^&#]+)/)
  return match ? match[1] : ''
}
const coverImageUrl = computed(() => {
  const imageUrl = (props.imageUrl || '').trim()
  const driveFileId = getDriveFileId(imageUrl || props.pdfUrl)

  if (imageUrl && !driveFileId) return imageUrl
  return driveFileId
    ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveFileId)}&sz=w1000`
    : ''
})
const thumbnailFailed = ref(false)
watch(coverImageUrl, () => { thumbnailFailed.value = false })

const palettes = [
  ['#7a1f1f', '#351010', '#e3c776'],
  ['#2f4a33', '#15261a', '#d2bd78'],
  ['#1f3250', '#101a2b', '#cbb879'],
  ['#6b4423', '#302013', '#e0bd72'],
  ['#4e2a54', '#24132a', '#d7bd7a'],
  ['#3d4a52', '#1d262c', '#d5bd79']
]

const initial = computed(() => [...(props.title.trim() || 'V')][0].toUpperCase())

const coverStyle = computed(() => {
  let hash = 0
  for (const character of props.title || 'Untitled Volume') {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  const [main, deep, accent] = palettes[hash % palettes.length]
  return {
    '--cover-main': main,
    '--cover-deep': deep,
    '--cover-accent': accent
  }
})
</script>

<style scoped>
.generated-book-cover {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  container-type: inline-size;
  color: #f6ead0;
  background:
    radial-gradient(ellipse at 50% 42%, rgba(255, 255, 255, 0.1), transparent 60%),
    linear-gradient(145deg, var(--cover-main), var(--cover-deep));
}

.drive-cover {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #f3e7c9;
}

.has-thumbnail::before,
.has-thumbnail::after { display: none; }

.generated-book-cover::before,
.generated-book-cover::after {
  position: absolute;
  content: '';
  pointer-events: none;
}

.generated-book-cover::before {
  inset: 5%;
  border: 1px solid var(--cover-accent);
  box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(227, 199, 118, 0.25);
}

.generated-book-cover::after {
  inset: 8%;
  border: 1px solid rgba(227, 199, 118, 0.45);
}

.cover-frame {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 78%;
  height: 78%;
  text-align: center;
}

.cover-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-height: 100%;
}

.cover-footer {
  max-width: 100%;
  overflow: hidden;
  color: var(--cover-accent);
  font-family: Georgia, serif;
  font-size: clamp(5px, 3cqw, 10px);
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cover-ornament {
  margin: 8% 0 2%;
  color: var(--cover-accent);
  font-size: clamp(12px, 11cqw, 42px);
  line-height: 1;
}

.cover-monogram {
  color: var(--cover-accent);
  font-family: Georgia, serif;
  font-size: clamp(14px, 17cqw, 64px);
  line-height: 1;
  opacity: 0.78;
}

.cover-title {
  display: -webkit-box;
  max-width: 100%;
  margin: 8% 0;
  overflow: hidden;
  color: #fff3d4;
  font-family: Georgia, serif;
  font-size: clamp(9px, 8cqw, 26px);
  font-weight: 700;
  line-height: 1.15;
  overflow-wrap: anywhere;
  text-shadow: 0 2px 3px rgba(0, 0, 0, 0.55);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}

.cover-rule {
  width: 30%;
  height: 1px;
  margin-bottom: 8%;
  background: var(--cover-accent);
}

.compact .cover-frame {
  width: 84%;
  height: 84%;
}

.compact .cover-monogram {
  font-size: clamp(14px, 40cqw, 30px);
}
</style>
