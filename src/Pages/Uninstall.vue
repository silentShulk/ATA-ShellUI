<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { commands, type Mod } from '../bindings';
import Select from '../Components/Select.vue';

const mods = ref<Mod[]>([])
onMounted(async () => {
  mods.value = await commands.listModsCommand();
})

const selectedMods = ref<string[]>([])
const enabledSelectedMods = computed(() => {
  const enabled: string[] = []
  mods.value.forEach((m) => {
    if (selectedMods.value.includes(m.name) && m.enabled) { enabled.push(m.name) }
  })
  return enabled
})
const heavySelectedMods = computed(() => {
  const heavy: string[] = []
  mods.value.forEach((m) => {
    if (selectedMods.value.includes(m.name) && m.size/1000000 > 100) { heavy.push(m.name) }
  })
  return heavy
})

const uninstallMods = async () => {
  await commands.uninstallModCommand(selectedMods.value)
  selectedMods.value = []
  mods.value = await commands.listModsCommand()
}

const toggleMods = async () => {
  const enabledSet = new Set(enabledSelectedMods.value)
  await commands.toggleModCommand(enabledSelectedMods.value)
  mods.value = await commands.listModsCommand()
  selectedMods.value = selectedMods.value.filter((name) => !enabledSet.has(name))
}
</script>



<template>
    <div id="title" class="flex-column align-center">
        <h1 class="ata-h1 ata-font-text">Uninstall</h1>
    </div>

    <div class="flex-row justify-center align-center">
        <div class="select-holder" :class="{ shifted: selectedMods.length > 0 }">
            <Select v-model="selectedMods" :mods="mods"></Select>
        </div>

        <Transition name="slide">
            <div v-if="selectedMods.length > 0" class="confirm-wrapper">
                <div id="confirm" class="flex-column ata-border-solid ata-radius-medium ata-border-small bd-dark pv-20 ph-20 gv-20">
                    <h1 class="ata-h1 ata-font-text">Uninstall {{selectedMods.length}} mod{{selectedMods.length==1 ? '' : 's'}}?</h1>
                    <div id="warnings" class="flex-column gv-10 align-center">
                        <div v-if="enabledSelectedMods.length > 0"
                        class="flex-row ata-option-medium ata-radius-medium bg-dark bd-accent-secondary-dark main pv-5 ph-10 gh-10 justify-space-between align-center">
                            <div class="flex-column flex">
                                <h3 class="ata-h3 ata-font-text">{{enabledSelectedMods.length}} mod{{enabledSelectedMods.length > 1 ? 's' : ''}} enabled</h3>
                                <p class="ata-p ata-font-text ellipse" :title="enabledSelectedMods.join(', ')">List: {{ enabledSelectedMods.join(', ') }}</p>
                            </div>
                            <button class="ata-btn-small bg-dark bd-accent-secondary-dark ata-border-solid"
                            @click="toggleMods">
                                <h3 class="ata-font-icons ata-h3 main">toggle_off</h3>
                            </button>
                        </div>
                        <div v-if="heavySelectedMods.length > 0"
                        class="flex-row ata-option-medium ata-radius-medium bg-dark bd-accent-secondary-dark main pv-5 ph-10 justify-center align-center">
                            <div class="flex-column align-center flex">
                                <h3 class="ata-h3 ata-font-text">{{heavySelectedMods.length}} heavy mod{{heavySelectedMods.length > 1 ? 's' : ''}} selected</h3>
                                <p class="ata-p ata-font-text ellipse" :title="heavySelectedMods.join(', ')">List: {{ heavySelectedMods.join(', ') }}</p>
                            </div>
                        </div>
                    </div>
                    <div class="flex-row gh-10">
                        <button class="ata-btn-medium-big ata-shadow-accent-secondary bg-accent-secondary bd-accent-secondary-dark ata-border-solid"
                        @click="uninstallMods()">
                            <h1 class="ata-h1 ata-font-icons">delete</h1>
                            <h1 class="ata-h1 ata-font-text">Uninstall</h1>
                        </button>
                        <div class="flex-column align-center text-center justify-space-between bg-accent-secondary ata-radius-small ph-5 pv-10">
                            <p class="ata-p ata-font-text">Removal of<br>files is<br><span class="bold">permanent</span></p>
                            <p class="ata-p ata-font-text">It cannot<br>be undone</p>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>



<style scoped lang="scss">
.select-holder {
    transition: transform 0.5s ease;
}
.shifted {
    transform: translateX(-50%);
}

.confirm-wrapper {
    position: absolute;
    right: 0px;
}
#confirm {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
}

.slide-enter-active,
.slide-leave-active {
    transition: transform 0.5s ease;
}

.slide-enter-from,
.slide-leave-to {
    transform: translateX(100%);
}
</style>