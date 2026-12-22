<script setup lang="ts">
import { computed, ref } from 'vue';
import { Fzf } from 'fzf';
import { type Mod } from '../bindings'
import { getCortoByTipo } from '../Functions/uninstall';

const props = defineProps<{ mods: Mod[] }>()

const searchQuery = ref('')

const fzf = computed(() => new Fzf(props.mods, { selector: (mod: Mod) => mod.name }))

const filteredMods = computed<Mod[]>(() => {
  const query = searchQuery.value.trim()
  if (!query) return props.mods
  return fzf.value.find(query).map(result => result.item)
})

const selected = defineModel<string[]>({ default: () => [] })

const isSelected = (name: string) => {
  return selected.value.includes(name)
}

const toggleMod = (name: string) => {
  if (isSelected(name)) {
    selected.value.splice(selected.value.findIndex((n) => n === name), 1)
  } else {
    selected.value.push(name)
  }
}

const formatInstallDate = (isoString: string): string => {
  const dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) return 'Invalid Date';

  const month = dateObj.toLocaleString('en-US', { month: 'short' });
  const day = String(dateObj.getDate()).padStart(2, '0');

  return `${month} ${day}`;
};

</script>



<template>
<div id="select" class="ata-select-big bg-main bd-accent-dark">
    <div class="ata-input-text-big-select flex-row align-center gh-10 bg-accent bd-accent-dark">
        <h1 class="ata-h1 ata-font-icons main">search</h1>
        <input id="input-field" type="text" placeholder="Search" v-model="searchQuery" class="ata-h1 ata-font-text bg-accent main">
    </div>
    
    <div id="mod-list" class="flex-column">
        <div id="mods-scroll" v-if="props.mods.length > 0" class="flex-column">
            <div v-if="filteredMods.length>0" v-for="mod in filteredMods" :key="mod.name"
                class="ata-option-big flex-row align-center justify-space-between pv-10 ph-20 gv-5 ata-radius-big bd-dark"
                :class="{'bg-main-dark': isSelected(mod.name)}"
                @click="toggleMod(mod.name)">
                <div class="flex-column">
                    <h2 class="ata-h2 ata-font-text">{{mod.name}}</h2>
                    <div class="flex-row align-baseline gh-5">
                        <h3 class="ata-h3 ata-font-text">{{getCortoByTipo(mod.mod_type)}}</h3>
                        <h3 class="ata-h3 ata-font-text">-</h3>
                        <div class="flex-row gh-5">
                            <p class="ata-p ata-font-icons">files</p>
                            <p class="ata-p ata-font-text">{{mod.files.length}}</p>
                        </div>
                        <p class="ata-p ata-font-text">-</p>
                        <div class="flex-row gh-5">
                            <p class="ata-p ata-font-icons">download</p>
                            <p class="ata-p ata-font-text">{{(mod.size/1000000).toFixed(2)}} Mb</p>
                        </div>
                        <p class="ata-p ata-font-text">-</p>
                        <div class="flex-row gh-5">
                            <p class="ata-p ata-font-icons">calendar_today</p>
                            <p class="ata-p ata-font-text">{{formatInstallDate(mod.install_date)}}</p>
                        </div>
                    </div>
                </div>
                <div class="flex-row align-center p-5 gh-5 ata-radius-big ata-border-smaller ata-border-solid bd-dark">
                    <span class="ata-h3 ata-font-icons" :class="mod.enabled ? 'accent-tertiary' : 'accent-secondary'">{{mod.enabled ? "radio_button_checked" : "radio_button_unchecked"}}</span>
                    <p class="ata-p ata-font-text">{{mod.enabled ? "Enabled" : "Disabled"}}</p>
                </div>
            </div>
    
            <div v-else class="full flex-column align-center justify-center text-center">
                <h2 class="ata-h2 ata-font-text italic grey">{{ searchQuery.trim() ? 'No matches' : 'Nothing to select' }}</h2>
            </div>
        </div>
    </div>
</div>
</template>



<style scoped lang="scss">
#input-field {
    border: none;
}

.ata-input-text-big-select {
    flex-shrink: 0;
}

#mod-list {
    flex: 1;
    min-height: 0;
}

#mods-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: scroll;
    overflow-x: hidden;

    scroll-behavior: smooth;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
        width: 0;
        height: 0;
    }
}
</style>