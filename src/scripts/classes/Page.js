import gsap from "gsap";

import { events } from "../utils/events";

export default class Page {
  constructor() {
    this.updateColors();

    events.on("page:changed", this.updateColors);
  }

  updateColors = () => {
    const page = document.querySelector(".page");

    if (!page) return;

    const background = page.getAttribute("data-background");
    const color = page.getAttribute("data-color");

    if (background || color) {
      gsap.set(document.documentElement, {
        backgroundColor: background,
        color: color,
      });
    }
  };
}
