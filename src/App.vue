<template>
  <main class="app" :inert="modalOpen || undefined">
    <MainControls />
    <p v-if="store.notEnoughPanels" id="not_enough_panels_msg" role="status">
      Not enough panels to fill the grid.
    </p>
    <p v-if="store.generateFailed" id="generate_failed_msg" role="status">
      Could not generate a grid with these settings. Try shuffling again.
    </p>
    <p v-if="store.notEnoughVariety" id="not_enough_variety_msg" role="status">
      Not enough colour variety. Add more panels in the other colours.
    </p>
    <PanelMatrix />
  </main>
  <ModalBox
    v-if="store.showColourPicker"
    label="Pick a colour"
    width="380px"
    @close="store.showColourPicker = false"
  >
    <ColourPickerModal />
  </ModalBox>
  <ModalBox
    v-if="store.showAbout"
    label="About Panel layout generator"
    width="640px"
    @close="store.showAbout = false"
  >
    <AboutModal />
  </ModalBox>
  <KeepAlive>
    <ModalBox
      v-if="store.showColourControls"
      label="Edit panel colours"
      width="800px"
      @close="store.showColourControls = false"
    >
      <ColourControlsModal />
    </ModalBox>
  </KeepAlive>
</template>

<script setup lang="ts">
  import { computed, watch } from "vue"
  import ColourPickerModal from "./components/ColourPickerModal.vue"
  import ColourControlsModal from "./components/ColourControlsModal.vue"
  import PanelMatrix from "./components/PanelMatrix.vue"
  import AboutModal from "./components/AboutModal.vue"
  import ModalBox from "./components/ModalBox.vue"
  import MainControls from "./components/MainControls.vue"
  import { useMatrixStore } from "./useMatrixStore"

  const store = useMatrixStore()
  const modalOpen = computed(
    () => store.showColourPicker || store.showAbout || store.showColourControls,
  )

  watch(
    [() => store.numberOfRows, () => store.numberOfColumns],
    () => store.attemptGenerateMatrix(),
    { immediate: true },
  )
</script>

<style scoped>
  .app {
    --controls-height: 140px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  @media print {
    .app {
      --controls-height: 0px;
    }
  }
</style>
