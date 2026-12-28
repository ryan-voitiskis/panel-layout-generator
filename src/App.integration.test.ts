import { type DOMWrapper, mount, type VueWrapper } from "@vue/test-utils"
import { createPinia, setActivePinia } from "pinia"
import { nextTick } from "vue"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import App from "./App.vue"
import { useMatrixStore } from "./useMatrixStore"

describe("App", () => {
  let store: ReturnType<typeof useMatrixStore>
  let wrapper: VueWrapper
  let toggleNumbersButton: DOMWrapper<Element>
  let shuffleButton: DOMWrapper<Element>
  let rowsInput: DOMWrapper<HTMLInputElement>
  let columnsInput: DOMWrapper<HTMLInputElement>
  let grid: DOMWrapper<Element>

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useMatrixStore()
    wrapper = mount(App, { attachTo: document.body })

    toggleNumbersButton = wrapper.find("#toggle_numbers")
    shuffleButton = wrapper.find("#shuffle")
    rowsInput = wrapper.find("#number_of_rows")
    columnsInput = wrapper.find("#number_of_columns")
    grid = wrapper.find("#grid")
  })

  afterEach(() => {
    wrapper.unmount()
  })

  test("mobile swatch labels target their own quantity inputs", async () => {
    await wrapper.get("#open_edit_colours").trigger("click")
    const swatches = wrapper.findAll(".modal .colour-swatch")
    expect(swatches).toHaveLength(store.panelColours.length)
    for (const swatch of swatches) {
      expect(swatch.get("label").element.control).toBe(
        swatch.get("input").element,
      )
    }
  })

  test.each(["#open_about", "#open_add_colour", "#open_edit_colours"])(
    "moves focus into the dialog and returns it to %s on close",
    async (selector) => {
      const opener = wrapper.get<HTMLButtonElement>(selector)
      opener.element.focus()
      await opener.trigger("click")
      expect(document.activeElement).toBe(wrapper.get(".modal .close").element)
      expect(wrapper.get(".app").attributes("inert")).toBeDefined()

      await wrapper.get(".modal .close").trigger("click")
      expect(document.activeElement).toBe(opener.element)
      expect(wrapper.get(".app").attributes("inert")).toBeUndefined()
    },
  )

  test("Tab wraps in both directions between visible dialog controls", async () => {
    await wrapper.get("#open_about").trigger("click")
    const first = wrapper.get(".modal-header .close")
    const last = wrapper.get(".modal-footer .close")
    // jsdom does not lay out elements. Only these buttons have visible boxes here.
    for (const button of [first, last]) {
      Object.defineProperty(button.element, "getClientRects", {
        value: () => [new DOMRect(0, 0, 38, 38)],
      })
    }

    await first.trigger("keydown", { key: "Tab", shiftKey: true })
    expect(document.activeElement).toBe(last.element)
    await last.trigger("keydown", { key: "Tab" })
    expect(document.activeElement).toBe(first.element)
  })

  test.each(["rows", "columns"])(
    "stepping %s after typing changes only that dimension and stops at 1 and 50",
    async (dimension) => {
      const rows = dimension === "rows"
      const input = rows ? rowsInput : columnsInput
      const other = rows ? columnsInput : rowsInput
      const decrease = wrapper.get<HTMLButtonElement>(
        `[aria-label="Decrease ${dimension}"]`,
      )
      const increase = wrapper.get<HTMLButtonElement>(
        `[aria-label="Increase ${dimension}"]`,
      )

      function checkSize(size: number) {
        expect(input.element.valueAsNumber).toBe(size)
        expect(other.element.valueAsNumber).toBe(2)
        expect(grid.findAll(".column")).toHaveLength(rows ? 2 : size)
        expect(grid.get(".column").findAll(".panel")).toHaveLength(
          rows ? size : 2,
        )
      }

      await other.setValue(2)
      await input.setValue(2)
      checkSize(2)
      await decrease.trigger("click")
      checkSize(1)
      expect(decrease.element.disabled).toBe(true)
      await increase.trigger("click")
      checkSize(2)

      await input.setValue(49)
      await increase.trigger("click")
      checkSize(50)
      expect(increase.element.disabled).toBe(true)
      await decrease.trigger("click")
      checkSize(49)
    },
  )

  test("the buttons recover from incomplete and invalid input", async () => {
    const increase = wrapper.get('[aria-label="Increase rows"]')
    const decrease = wrapper.get('[aria-label="Decrease rows"]')
    await rowsInput.setValue("")
    expect(grid.find(".panel").exists()).toBe(false)
    await increase.trigger("click")
    expect(rowsInput.element.valueAsNumber).toBe(1)
    await rowsInput.setValue(4.5)
    await decrease.trigger("click")
    expect(rowsInput.element.valueAsNumber).toBe(4)
    await rowsInput.setValue(99)
    await decrease.trigger("click")
    expect(rowsInput.element.valueAsNumber).toBe(50)
  })

  test("increasing grid size beyond what panels can cover displays #not_enough_panels_msg", async () => {
    expect(wrapper.find("#not_enough_panels_msg").exists()).toBe(false)
    const totalAvailablePanels = store.panelColours.reduce(
      (total, colour) => total + colour.quantity,
      0,
    )
    const newGridSize = Math.ceil(Math.sqrt(totalAvailablePanels))
    await rowsInput.setValue(newGridSize)
    await columnsInput.setValue(newGridSize + 1)
    expect(wrapper.find("#not_enough_panels_msg").exists()).toBe(true)
  })

  test("deleting a ColourSwatch removes it", async () => {
    const colourSwatches = wrapper.findAllComponents({
      name: "ColourSwatch",
    })
    await colourSwatches[0]!.find("button").trigger("click")
    expect(wrapper.findAllComponents({ name: "ColourSwatch" }).length).toBe(
      colourSwatches.length - 1,
    )
  })

  test("adding a colour adds a ColourSwatch", async () => {
    const colourSwatches = wrapper.findAllComponents({
      name: "ColourSwatch",
    })
    await wrapper.find("#open_add_colour").trigger("click")
    await wrapper
      .findComponent({ name: "AddColourForm" })
      .find("form")
      .trigger("submit")
    expect(wrapper.findAllComponents({ name: "ColourSwatch" }).length).toBe(
      colourSwatches.length + 1,
    )
  })

  test("change quantity of a colour updates store", async () => {
    const colourSwatches = wrapper.findAllComponents({
      name: "ColourSwatch",
    })
    await colourSwatches[0]!.find("input").setValue(10)
    expect(store.panelColours[0]!.quantity).toBe(10)
  })

  test("clicking add colour button opens ColourPickerModal", async () => {
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      false,
    )
    await wrapper.find("#open_add_colour").trigger("click")
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      true,
    )
  })

  test("clicking close button on ColourPickerModal closes it", async () => {
    await wrapper.find("#open_add_colour").trigger("click")
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      true,
    )
    await wrapper
      .findComponent({ name: "ColourPickerModal" })
      .find(".close")
      .trigger("click")
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      false,
    )
  })

  test("esc key closes ColourPickerModal", async () => {
    await wrapper.find("#open_add_colour").trigger("click")
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      true,
    )
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    await nextTick()
    expect(wrapper.findComponent({ name: "ColourPickerModal" }).exists()).toBe(
      false,
    )
  })

  test("toggle numbers button toggles numbers", async () => {
    await toggleNumbersButton.trigger("click")
    let matrixPanels = wrapper
      .findComponent({ name: "PanelMatrix" })
      .findAll('[data-test="panel"]')
    matrixPanels.forEach((panel) => {
      expect(panel.find("svg").exists()).toBe(true)
    })
    await toggleNumbersButton.trigger("click")
    matrixPanels.forEach((panel) => {
      expect(panel.find("svg").exists()).toBe(false)
    })
  })

  test("shuffle button shuffles panels", async () => {
    const coloursFromPanelMatrix = wrapper
      .findComponent({ name: "PanelMatrix" })
      .findAll('[data-test="panel"]')
      .map((panel) => panel.attributes("style"))
    await shuffleButton.trigger("click")
    const newColoursFromPanelMatrix = wrapper
      .findComponent({ name: "PanelMatrix" })
      .findAll('[data-test="panel"]')
      .map((panel) => panel.attributes("style"))
    expect(coloursFromPanelMatrix).not.toEqual(newColoursFromPanelMatrix)
  })

  test("clicking info button opens about modal", async () => {
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(false)
    await wrapper.find("#open_about").trigger("click")
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(true)
  })

  test("clicking close button on about modal closes about modal", async () => {
    await wrapper.find("#open_about").trigger("click")
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(true)
    await wrapper
      .findComponent({ name: "AboutModal" })
      .find(".close")
      .trigger("click")
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(false)
  })

  test("esc key closes about modal", async () => {
    await wrapper.find("#open_about").trigger("click")
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(true)
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    await nextTick()
    expect(wrapper.findComponent({ name: "AboutModal" }).exists()).toBe(false)
  })

  test("esc key closes ColourControlsModal", async () => {
    await wrapper.find("#open_edit_colours").trigger("click")
    expect(
      wrapper.findComponent({ name: "ColourControlsModal" }).exists(),
    ).toBe(true)
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    await nextTick()
    expect(
      wrapper.findComponent({ name: "ColourControlsModal" }).exists(),
    ).toBe(false)
  })
})
