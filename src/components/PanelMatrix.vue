<template>
  <div id="grid">
    <div
      v-for="(column, columnIndex) in store.matrix"
      :key="columnIndex"
      class="column"
    >
      <div
        v-for="(colour, rowIndex) in column"
        :key="rowIndex"
        class="panel"
        role="img"
        :style="{ backgroundColor: store.panelColours[colour]?.colour }"
        :aria-label="`Row ${rowIndex + 1}, column ${columnIndex + 1}, ${store.panelColours[colour]?.colour ?? 'unknown colour'}`"
        data-test="panel"
      >
        <svg
          v-if="store.showNumbers"
          viewBox="0 0 100 100"
          aria-hidden="true"
          :style="{
            fill: store.panelColours[colour]?.textColour,
          }"
        >
          <text x="50" y="36">R:{{ rowIndex + 1 }}</text>
          <text x="50" y="80">C:{{ columnIndex + 1 }}</text>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useMatrixStore } from "../useMatrixStore"

  const store = useMatrixStore()
</script>

<style scoped>
  #grid {
    display: flex;
    break-inside: avoid;
    --panel-size: min(
      100vw / v-bind("store.numberOfColumns"),
      (100dvh - var(--controls-height)) / v-bind("store.numberOfRows")
    );
  }

  .panel {
    width: var(--panel-size);
    height: var(--panel-size);
  }

  svg {
    /* Avoid an inline baseline gap that can add a blank page when printing. */
    display: block;
    font-size: 2em;
    height: 90%;
    width: 100%;
  }

  text {
    text-anchor: middle;
    dominant-baseline: middle;
  }
</style>
