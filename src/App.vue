<script setup lang="ts">
import { RouterView } from 'vue-router'
import Titlebar from './Components/Titlebar.vue';
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import router from './router';

const route = useRoute()
const page = ref<string>('')

watch(
  () => route.path,
  (path) => setNewPageName(path),
  { immediate: true }
)

function setNewPageName(path: string) {
  if (path === '/' || path === '') {
    page.value = 'Home'
  } else {
    const cleanName = path.replace('/', '')
    page.value = cleanName.charAt(0).toUpperCase() + cleanName.slice(1)
  }
}
</script>



<template>
<div id="root" class="flex-column">
    <Titlebar data-tauri-drag-region :page="page"/>
    <main id="router" class="flex-column p-10 gv-20">
        <button v-if="page != 'Home'" 
        id="btn-back" class="ata-btn-back bg-accent bd-accent-dark ata-shadow-dark-ts"
        @click="router.back()">
            <h3 class="ata-h3 ata-font-icons main">arrow_back_ios</h3>
        </button>
        <RouterView />
    </main>
</div>
</template>



<style lang="scss">
#root {
    height: 100%;

    border-radius: 24px;
    overflow: hidden;

    interpolate-size: allow-keywords;
}

#router {
    flex: 1;
    
    background-color: $main;
}

#btn-back {
    position: absolute;
    left: 10px;
    top: 42px;
}

#content {
    flex: 1;
}

.flex {
    flex: 1;
    min-width: 0;
}
.flex-column {
    display: flex;
    flex-direction: column;
}
.flex-row {
    display: flex;
    flex-direction: row
}

.flipped-h {
    transform: scaleX(-1);
}

.full {
    width: 100%;
    height: 100%;
}


input:focus,
select:focus,
textarea:focus,
button:focus {
    outline: none;
}

*, *::before, *::after {
    box-sizing: border-box;
}

html, body, #app {
    margin: 0;
    padding: 0;
    height: 100vh;
}
</style>