<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import Console from '../Components/Console.vue'
import { listen, UnlistenFn } from '@tauri-apps/api/event'
import { open } from '@tauri-apps/plugin-dialog';
import { commands } from '../bindings';
import { InstallationInput, InstallationLogEntry } from '../Types/installation';

// Steps
enum StepProgress { NotDone, Doing, Done }
const steps = reactive([StepProgress.Doing, StepProgress.NotDone, StepProgress.NotDone, StepProgress.NotDone])
const stepsInputs = ref<InstallationInput[]>([])
const stepsLogs = ref<InstallationLogEntry[]>([])

// Events / Inputs
const EVENTS = [
  'setup', 'decompression', 'mod-analysis', 'conflicts-check',
  'installation', 'data-update', 'success', 'error',
]

const unlisteners: UnlistenFn[] = []
onMounted(async () => {
  for (const event of EVENTS) {
    unlisteners.push(
      await listen<string>(event, (e) => updateLogs(event, e.payload))
    )
  }
})
onUnmounted(() => {
  unlisteners.forEach(un => un())
  unlisteners.length = 0
})

const updateLogs: (event: string, message: string) => void = (event: string, message: string): void => {
  if (!stepsLogs.value.some(log => log.event === event))
    stepsLogs.value.push({ event, message })
};
const updateInputs = (title: string, icon: string, input: string) => {
  const index = stepsInputs.value.findIndex(input => input.title === title);
  if (index === -1) {
    stepsInputs.value.push({title, icon, input});
  } else {
    stepsInputs.value[index] = {title, icon, input};
  }
}

// HTML related
const titles = ['Select the archive', 'Give a name', 'Confirmation', 'Success']
const isActive = (i: number) =>
  steps[i] === StepProgress.Doing || steps[i] === StepProgress.Done
const lineHeight = (i: number) => {
  if (steps.every(x => x == StepProgress.Done)) return '122px'
  else return (steps[i] === StepProgress.Doing ? '245px' : '60px')
}
const goTo = (i: number) => {
  if (!installationOnGoing.value) {
    steps.fill(StepProgress.Done, 0, i)
    steps[i] = i === steps.length - 1 ? StepProgress.Done : StepProgress.Doing
    steps.fill(StepProgress.NotDone, i + 1)
  }
}

// Mod
const modArchive = ref<string>("")
const folderSelected = ref(false)
async function getArchive() {
  const userSelection = await open({
    multiple: false,
    directory: false,
    filters: [
      { name: 'Archives', extensions: ['zip', '7z', 'rar'] }
    ]
  });
  if (userSelection != null) {
    modArchive.value = userSelection
    updateInputs('Folder:', 'folder', modArchive.value)
    folderSelected.value = true
  }  
}

const modName = ref('')
const nameSelected = ref(false)
function onNameInput(e: Event) {
  modName.value = (e.target as HTMLInputElement).value
  nameSelected.value = false
}
function getName() {
  const name = modName.value.trim()
  if (name !== '') {
    updateInputs('Name:', 'label', name)
    nameSelected.value = true
  }
}

const installationOnGoing = ref(false)
async function installMod() {
  commands.installModCommand([modArchive.value], [modName.value], false)
  installationOnGoing.value = false
  goTo(3)
}
</script>



<template>
<div id="title" class="flex-column align-center">
    <h1 class="ata-h1 ata-font-text">Install</h1>
</div>

<div id="content" class="flex-row justify-space-between gh-40 ph-10">
    <div id="installation-steps" class="flex-column justify-space-between">
        <template v-for="(title, i) in titles" :key="i">
            <button class="unstyled-btn" @click="if (steps[i] == StepProgress.Done) goTo(i);">
                    <div class="flex-row">
                        <h1 class="ata-h1 ata-font-icons"
                            :class="isActive(i) ? 'accent-tertiary' : 'accent-secondary'">
                            {{"counter_" + (i+1)}}
                        </h1>
                        <h2 v-if="steps[i] == StepProgress.Doing || steps[steps.length-1] == StepProgress.Done"
                            class="ata-h2 ata-font-text align-self-center ml-10">
                            {{title}}
                        </h2>
                    </div>
            </button>
            <div class="flex-row">
                <div v-if="i < titles.length - 1"
                    class="vl"
                    :style="{ height: lineHeight(i) }">
                </div>
                <Transition name="grow">
                    <div v-if="i==0 && steps[i] === StepProgress.Doing" class="step-content flex-column align-self-center p-10">
                        <h2 class="ata-h2 ata-font-text mb-20">Extensions: .zip/.7z/.rar</h2>
                        <div class="flex-column gv-10">
                            <button class="ata-btn-medium-small flex-column accent-border"
                                @click="getArchive">
                                <h3 class="ata-h3 ata-font-icons main">drive_folder_upload</h3>
                                <h3 class="ata-h3 ata-font-text main">Select</h3>
                            </button>
                            <button v-if="folderSelected" class="ata-btn-small dark-tertiary-border" @click="goTo(i+1)">
                                <h3 class="ata-h3 ata-font-icons accent-tertiary">check</h3>
                            </button>
                        </div>
                    </div>
                    <div v-else-if="i==1 && steps[i] === StepProgress.Doing" class="step-content flex-column align-self-center p-10">
                        <h2 class="ata-h2 ata-font-text mb-20">Will be used for filtering and uninstalling</h2>
                        <div class="flex-column gv-10">
                            <input id="mod-name" type="text" placeholder="Name"
                                class="ata-input-text-small ata-h2 accent-border main"
                                :value="modName" @input="onNameInput" @change="getName">
                            <button v-if="nameSelected" class="ata-btn-small dark-tertiary-border" @click="goTo(i+1)">
                                <h3 class="ata-h3 ata-font-icons accent-tertiary">check</h3>
                            </button>
                        </div>
                    </div>
                    <div v-else-if="i==2 && steps[i] === StepProgress.Doing" class="step-content flex-column align-self-center justify-center p-10">
                        <Transition name="swap" mode="out-in">
                            <div v-if="!installationOnGoing" key="confirm">
                                <h2 class="ata-h2 ata-font-text mb-20">Install "{{modName}}"?</h2>
                                <button class="ata-btn-small dark-tertiary-border" @click="installationOnGoing = true; installMod()">
                                    <h3 class="ata-h3 ata-font-icons accent-tertiary">install_desktop</h3>
                                </button>
                            </div>
                            <div v-else key="installing">
                                <h2 class="ata-h2 ata-font-text">Installing "{{modName}}"</h2>
                                <h2 class="ata-h2 ata-font-text">Wait for the installation process to be complete</h2>
                            </div>
                        </Transition>
                    </div>
                </Transition>
            </div>
        </template>
    </div>

    <Console :inputs="stepsInputs" :logs="stepsLogs" class="accent-border"/>
</div>
</template>



<style scoped lang="scss">
.vl {
    width: 5px;

    margin-left: 17px;
    
    background-color: $dark;
    border-radius: 16px;
    
    transition: height 0.3s ease;
}

.step-content {
    width: 491px;
    height: 225px;

    border: 2px solid $dark;
    border-left: none;
    border-radius: 0 16px 16px 0;
}

.grow-enter-active{
    transition: width 0.5s ease, height 0.3s ease;
    overflow: hidden;
}
.grow-enter-from,
.grow-leave-to {
    width: 0;
    height: 0;
}

.swap-enter-active,
.swap-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
}
.swap-enter-from,
.swap-leave-to {
    opacity: 0;
    transform: scale(0.85);
}
</style>