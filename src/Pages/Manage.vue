<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Fzf } from 'fzf';
import { commands, MOD_TYPES, type Mod, type ModType } from '../bindings';
import { getLabelByTipo, getIconaByTipo, getColoreByTipo, getSfondoByTipo, getAccentoByTipo, getAccentoOppostoByTipo, removeGamePath } from '../Functions/manage'

const selectedFilters = ref<boolean[]>(MOD_TYPES.map(() => false))
const selectedTypes = computed<ModType[]>(() =>
  MOD_TYPES.filter((_, i) => selectedFilters.value[i])
)

const mods = ref<Mod[]>([])
onMounted(async () => {
  mods.value = await commands.listModsCommand()
})

const searchQuery = ref('')

const fzf = computed(() => new Fzf(mods.value, { selector: (mod: Mod) => mod.name }))

const searchedMods = computed<Mod[]>(() => {
  const query = searchQuery.value.trim()
  if (!query) return mods.value
  return fzf.value.find(query).map(result => result.item)
})

const orderedMods = computed(() => {
  const selected = selectedTypes.value
  const sortedMods: Mod[] = []
  let lastPushedIndex = 0

  for (const mod of searchedMods.value) {
    if (selected.includes(mod.mod_type)) {
      sortedMods.splice(lastPushedIndex, 0, mod)
      lastPushedIndex++
    } else {
      sortedMods.push(mod)
    }
  }

  return sortedMods
})

const filterMods = (event: Event) => {
  searchQuery.value = (event.target as HTMLInputElement).value
}

const toggleMod = async (modName: string) => {
  await commands.toggleModCommand([modName])
  mods.value = await commands.listModsCommand()
}


const hoveredMod = ref<Mod>()
</script>



<template>
<div id="title" class="flex-column align-center">
    <h1 class="ata-h1 ata-font-text">Manage</h1>
</div>

<div id="content" class="flex-row gh-40 ph-40">
    <div id="mods-filters" class="flex-column gv-20">
        <h2 class="ata-h2 ata-font-text">Filters</h2>
        <div id="filters" class="flex-column gv-20">
            <input id="filter-input" type="text" placeholder="Search" class="ata-input-text-small-long ata-h3 ata-font-text pl-10 accent-border main" @input="filterMods">
            <div id="filters-buttons" class="flex-column gv-20">
                <button v-for="(modType, i) in MOD_TYPES" :key="modType"
                    class="ata-btn-small-long filter flex-row gh-10 accent-border"
                    :class="{ 'ml-40': selectedFilters[i] }"
                    @click="selectedFilters[i]=!selectedFilters[i]">
                    <h3 class="ata-h3 ata-font-icons" :class="getColoreByTipo(modType)">{{ getIconaByTipo(modType) }}</h3>
                    <h3 class="ata-h3 ata-font-text main">{{ getLabelByTipo(modType) }}</h3>
                </button>
            </div>
        </div>
    </div>
    
    <div id="mods" class="flex-row gh-20">
        <div id="mods-list" class="flex-column align-self-end ata-border-small ata-border-solid">
            <div id="mods-scroll" v-if="orderedMods.length > 0" class="flex-column align-center gv-20 pb-20 pt-20 ph-20">
                <div v-for="mod in orderedMods" :key="mod.uid" @click="toggleMod(mod.name)"
                @mouseenter="hoveredMod=mod" @mouseleave="hoveredMod=undefined">
                    <div class="ata-option-big mod flex-column align-center justify-space-between pv-5"
                        :class="[mod.enabled ? 'ata-border-solid ata-shadow-big ata-shadow-dark-ts' : 'ata-border-dashed', getSfondoByTipo(mod.mod_type)]"
                        :style="{borderColor: getAccentoByTipo(mod.mod_type), opacity: mod.enabled ? 1 : 0.5}">
                        <h2 class="ata-h2 ata-font-text" :style="{color: getAccentoByTipo(mod.mod_type)}">{{mod.name}}</h2>
                        <div class="flex-row gh-10">
                            <div class="ph-5 pv-2 ata-radius-medium"
                                :style="{background: getAccentoByTipo(mod.mod_type), color: getAccentoOppostoByTipo(mod.mod_type)}">
                                <div class="flex-row align-center gh-5">
                                    <h3 class="ata-h3 ata-font-icons">files</h3>
                                    <h3 class="ata-h3 ata-font-text">{{mod.files.length}} Files</h3>
                                </div>
                            </div>
                            <div class="ph-5 pv-2 ata-radius-medium"
                                :style="{background: getAccentoByTipo(mod.mod_type), color: getAccentoOppostoByTipo(mod.mod_type)}">
                                <div class="flex-row align-center gh-5">
                                    <h3 class="ata-h3 ata-font-icons">download</h3>
                                    <h3 class="ata-h3 ata-font-text">{{(mod.size/1000000).toFixed(2)}} Mb</h3>
                                </div>
                            </div>
                            <div class="ph-5 pv-2 ata-radius-medium"
                                :style="{background: getAccentoByTipo(mod.mod_type), color: getAccentoOppostoByTipo(mod.mod_type)}">
                                <div class="flex-row align-center gh-5">
                                    <h3 class="ata-h3 ata-font-icons">calendar_today</h3>
                                    <h3 class="ata-h3 ata-font-text">{{mod.install_date.split('T')[0]}}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="full flex-column align-center justify-center text-center">
                <h2 class="ata-h2 ata-font-text italic grey">No mods installed</h2>
            </div>
        </div>
    
        <div id="mod-details" v-if="hoveredMod">
            <p v-for="f in hoveredMod?.files" class="ata-p ata-font-text">{{removeGamePath(f)}}</p>
        </div>
    </div>
</div>
</template>



<style scoped lang="scss">
.filter {
    transition: margin 200ms ease
}

#mods-list {
    min-width: 560px;
    height: 580px;

    border-radius: 48px 48px 0 0;
    border-bottom: none;
    overflow: hidden;

    margin-bottom: -10px;
}

#mods-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;

    scroll-behavior: smooth;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
        width: 0;
        height: 0;
    }
}

.mod {
    border-radius: 28px;
    transition: box-shadow .5s ease, opacity .5s ease;
}
</style>