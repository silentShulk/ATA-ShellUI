<script setup lang="ts">
import { InstallationInput, InstallationLogEntry } from '../Types/installation';

const props = defineProps<{
  inputs: InstallationInput[]
  logs: InstallationLogEntry[]
}>()
</script>



<template>
<div id="console" class="flex-column pt-10 ph-20 gv-20 ata-border-big ata-radius-big accent-border main ata-shadow-big">
    <div id="initializing" class="flex-row">
        <h1 class="ata-h1 ata-font-icons">list</h1>
        <h1 class="ata-h1 ata-font-text">Initializing...</h1>
    </div>
    
    <div id="inputs" class="flex-column gv-10">
        <div v-for="input in props.inputs" class="input-entry">
            <h2 class="ata-h2 ata-font-text">{{input.title}}</h2>
            <div class="input flex-row">
                <h3 class="ata-h3 ata-font-icons accent-tertiary">{{input.icon}}</h3>
                <h3 class="ata-h3 ata-font-text accent-tertiary">{{input.input}}</h3>
            </div>
        </div>
    </div>
    
    <div id="logs" class="flex-column gv-10">
        <div v-for="log in props.logs" class="log-entry flex-row">
            <h3 class="ata-h3 ata-font-text bolder main"
                :class="log.event === 'success' ? 'highlighted' : ''">
                [{{log.event}}]
            </h3>
            <h3 class="ata-h3 ata-font-text main"
                :class="log.event === 'success' ? 'highlighted' : ''">
                {{log.message}}
            </h3>
        </div>
    </div>
</div>
</template>



<style scoped lang="scss">
#console {
    width: 600px;
    height: 615px;

    pointer-events: none;
}
</style>