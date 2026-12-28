<template>
  <div class="controls">
    <div class="dimensions">
      <div
        v-for="{ key, id, label } in dimensions"
        :key="key"
        class="dimension"
      >
        <label :for="id">{{ label }}</label>
        <button
          type="button"
          :aria-label="`Decrease ${label.toLowerCase()}`"
          :disabled="store[key] <= 1"
          @click="store[key] = step(store[key], -1)"
        >
          −
        </button>
        <input
          :id="id"
          v-model.number="store[key]"
          type="number"
          inputmode="numeric"
          min="1"
          :max="MAX_GRID_DIMENSION"
        />
        <button
          type="button"
          :aria-label="`Increase ${label.toLowerCase()}`"
          :disabled="store[key] >= MAX_GRID_DIMENSION"
          @click="store[key] = step(store[key], 1)"
        >
          +
        </button>
      </div>
    </div>
    <div class="colours hide-on-mobile">
      <ColourSwatch
        v-for="(colour, index) in store.panelColours"
        :colour="colour"
        :index="index"
        :key="index"
      />
    </div>
    <div class="button-controls">
      <button
        class="square-icon-button hide-on-large"
        id="open_edit_colours"
        type="button"
        @click="store.showColourControls = true"
      >
        <PaletteIcon /><span>Edit colours</span>
      </button>
      <button
        class="square-icon-button hide-on-mobile"
        id="open_add_colour"
        type="button"
        @click="store.showColourPicker = true"
      >
        <PaletteIcon /><span>Add colour</span>
      </button>
      <button
        class="square-icon-button hide-on-mobile"
        id="toggle_numbers"
        type="button"
        @click="store.showNumbers = !store.showNumbers"
      >
        <GridIcon />
        <span>{{ store.showNumbers ? "Hide" : "Show" }} numbers</span>
      </button>
      <button
        class="square-icon-button"
        id="shuffle"
        type="button"
        @click="store.attemptGenerateMatrix"
      >
        <ShuffleIcon />
        <span>{{ store.matrix.length ? "Shuffle" : "Generate" }}</span>
      </button>
      <div class="secondary-button-controls">
        <button
          class="secondary-button"
          id="open_about"
          type="button"
          aria-label="About"
          @click="store.showAbout = true"
        >
          <InfoIcon />
        </button>
        <button
          id="print"
          type="button"
          class="secondary-button hide-on-mobile"
          aria-label="Print"
          @click="printPage"
        >
          <PrintIcon />
        </button>
        <button
          class="secondary-button hide-on-large"
          id="toggle_numbers_mobile"
          type="button"
          :aria-label="store.showNumbers ? 'Hide numbers' : 'Show numbers'"
          @click="store.showNumbers = !store.showNumbers"
        >
          <GridIcon />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { MAX_GRID_DIMENSION, useMatrixStore } from "../useMatrixStore"
  import ColourSwatch from "./ColourSwatch.vue"
  import PaletteIcon from "./icons/PaletteIcon.vue"
  import ShuffleIcon from "./icons/ShuffleIcon.vue"
  import InfoIcon from "./icons/InfoIcon.vue"
  import PrintIcon from "./icons/PrintIcon.vue"
  import GridIcon from "./icons/GridIcon.vue"

  const store = useMatrixStore()

  const printPage = () => window.print()

  const dimensions = [
    { key: "numberOfRows", id: "number_of_rows", label: "Rows" },
    { key: "numberOfColumns", id: "number_of_columns", label: "Columns" },
  ] as const

  function step(value: number, delta: -1 | 1) {
    // Step to a whole number even after an empty or fractional entry.
    const current = delta > 0 ? Math.floor(value) : Math.ceil(value)
    return Math.min(MAX_GRID_DIMENSION, Math.max(1, current + delta))
  }
</script>

<style lang="scss" scoped>
  .controls {
    display: flex;
    align-items: center;
    gap: 10px;
    height: var(--controls-height);
    max-width: min(100%, 1800px);
    padding: 0 10px;
  }

  .dimensions {
    display: grid;
    gap: 4px;
    width: 148px;
    flex: none;
  }

  .dimension {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 44px;
    gap: 2px 4px;
    label {
      grid-column: 1 / -1;
      text-align: center;
      font-size: 16px;
      line-height: 18px;
    }
    button {
      height: 44px;
      align-items: center;
      padding: 0;
      font-size: 28px;
      line-height: 1;
      touch-action: manipulation;
      &:disabled {
        cursor: default;
        opacity: 0.45;
      }
      &:active:enabled {
        background-color: hsl(33, 10%, 77%);
      }
    }
    input {
      width: 100%;
      height: 44px;
      padding: 0;
      text-align: center;
      font: inherit;
      appearance: textfield;
      &::-webkit-inner-spin-button,
      &::-webkit-outer-spin-button {
        appearance: none;
        margin: 0;
      }
    }
  }

  .colours {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 120px;
    gap: 10px;
    padding: 10px 0;
    overflow-x: auto;
  }

  .button-controls,
  .secondary-button-controls {
    display: flex;
    gap: 10px;
  }

  .square-icon-button {
    display: grid;
    grid-template-rows: 80px 40px;
    width: 120px;
    height: 120px;
    padding: 0;
    font-size: 16px;
    svg {
      margin: auto;
      height: 60px;
      width: 60px;
    }
  }

  .secondary-button-controls {
    flex-direction: column;
    .secondary-button {
      width: 55px;
      height: 55px;
      padding: 0;
      svg {
        height: 30px;
        width: 30px;
      }
    }
  }

  @media (width > 840px) {
    .hide-on-large {
      display: none;
    }
  }

  @media (width <= 840px) {
    .hide-on-mobile {
      display: none;
    }
  }

  @media (width <= 500px) {
    .controls {
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      width: 100%;
      padding: 0 8px;
    }
    .dimensions {
      width: 100%;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .button-controls {
      width: 100%;
      gap: 6px;
    }
    .square-icon-button {
      flex: 1;
      height: 54px;
      grid-template-rows: 32px 18px;
      font-size: 14px;
      line-height: 18px;
      svg {
        height: 26px;
        width: 26px;
      }
    }
    .secondary-button-controls {
      flex-direction: row;
      gap: 6px;
      .secondary-button {
        width: 48px;
        height: 54px;
      }
    }
  }

  @media print {
    .controls {
      display: none;
    }
  }
</style>
