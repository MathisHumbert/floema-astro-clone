import AutoBind from "auto-bind";

import { events } from "../../../scripts/utils/events";
import { getOffset } from "../../../scripts/utils/dom";
import { lerp } from "@root/src/scripts/utils/math";

interface TitleElement extends HTMLElement {
  extra: number;
  height: number;
  top: number;
  position: number;
  isBefore?: boolean;
  isAfter?: boolean;
}

class TitlesComponent extends HTMLElement {
  list: HTMLElement | null = null;
  items: TitleElement[] = [];
  isDown: boolean = false;
  itemHeight: number = 0;
  totalHeight: number = 0;
  $scroll = {
    ease: 0.1,
    position: 0,
    current: 0,
    target: 0,
    last: 0,
    start: 0,
  };
  speed: number = 2;
  direction: string = "down";

  constructor() {
    super();

    AutoBind(this);

    this.list = this.querySelector(".home__titles");
    this.items = Array.from(
      this.querySelectorAll(".home__titles__label, .home__titles__title"),
    ) as TitleElement[];

    this.onResize();
  }

  connectedCallback() {
    events.on("resize", this.onResize);
    events.on("update", this.update);
    events.on("wheel", this.onWheel);
    events.on("touchdown", this.onTouchDown);
    events.on("touchmove", this.onTouchMove);
    events.on("touchup", this.onTouchUp);
  }

  disconnectedCallback() {
    events.off("resize", this.onResize);
    events.off("update", this.update);
    events.off("wheel", this.onWheel);
    events.off("touchdown", this.onTouchDown);
    events.off("touchmove", this.onTouchMove);
    events.off("touchup", this.onTouchUp);
  }

  onResize() {
    this.items.forEach((element) => {
      element.style.transform = "translate3d(0, 0px, 0)";

      const offset = getOffset(element);

      element.extra = 0;
      element.height = offset.height;
      element.top = offset.top;
      element.position = 0;
    });

    this.itemHeight = this.items[0].offsetHeight;

    if (this.list) {
      this.totalHeight = this.list.offsetHeight;
    }

    this.$scroll = {
      ease: 0.1,
      position: 0,
      current: 0,
      target: 0,
      last: 0,
      start: 0,
    };
  }

  onTouchDown(event: TouchEvent | MouseEvent) {
    this.isDown = true;

    this.$scroll.position = this.$scroll.current;
    this.$scroll.start =
      "touches" in event ? event.touches[0].clientY : event.clientY;
  }

  onTouchMove(event: TouchEvent | MouseEvent) {
    if (!this.isDown) return;

    const y = "touches" in event ? event.touches[0].clientY : event.clientY;
    const distance = (this.$scroll.start - y) * 2;

    this.speed = distance > 0 ? 2 : -2;

    this.$scroll.target = this.$scroll.position + distance;
  }

  onTouchUp() {
    this.isDown = false;
  }

  onWheel(normalized: any) {
    const speed = normalized.pixelY * 0.5;

    this.$scroll.target += speed;

    this.speed = speed > 0 ? 2 : -2;
  }

  update() {
    this.$scroll.target += this.speed;
    this.$scroll.current = lerp(
      this.$scroll.current,
      this.$scroll.target,
      this.$scroll.ease,
    );

    if (this.$scroll.current < this.$scroll.last) {
      this.direction = "down";
    } else {
      this.direction = "up";
    }

    this.items.forEach((element) => {
      element.position = -this.$scroll.current - element.extra;

      const offset = element.position + element.top + element.height;

      element.isBefore = offset < 0;
      element.isAfter = offset > this.totalHeight;

      if (this.direction === "up" && element.isBefore) {
        element.extra = element.extra - this.totalHeight;

        element.isBefore = false;
        element.isAfter = false;
      }

      if (this.direction === "down" && element.isAfter) {
        element.extra = element.extra + this.totalHeight;

        element.isBefore = false;
        element.isAfter = false;
      }

      element.style.transform = `translate3d(0, ${element.position}px, 0)`;
    });

    this.$scroll.last = this.$scroll.current;
  }
}

customElements.define("astro-home-titles", TitlesComponent);
