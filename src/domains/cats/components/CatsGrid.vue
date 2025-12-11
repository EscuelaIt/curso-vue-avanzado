<script setup lang="ts">
import { Cat } from '../types/Cat'

defineProps<{
  cats: Cat[]
}>()
</script>

<template>
  <div class="grid grid-cols-3 gap-4">
    <img v-for="cat in cats" :key="cat.id" :src="cat.url" alt="Cat image" />
  </div>
</template>
