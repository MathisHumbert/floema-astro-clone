import AutoBind from "auto-bind";

import Media from "./Media";
import { each, map } from "../../utils/dom";
import { events } from "../../utils/events";
import { lerp } from "../../utils/math";
import { responsive } from "../../classes/Responsive";

export default class Home {
  constructor({ gl, scene, geometry }) {
    AutoBind(this);

    this.gl = gl;
    this.scene = scene;
    this.geometry = geometry;

    this.isVisble = false;
    this.scroll = {
      ease: 0.1,
      position: 0,
      current: 0,
      target: 0,
      last: 0,
      start: 0,
    };
    this.speed = -2;
    this.velocity = {
      ease: 0.1,
      current: 0,
      target: 0,
    };
    this.direction = "up";

    this.galleryElement = document.querySelector(".home__gallery");
    this.mediasElements = document.querySelectorAll(
      ".home__gallery__media__image",
    );

    this.createGallery();
    this.addEventListeners();
    this.onResize();
  }

  createGallery() {
    this.medias = map(
      this.mediasElements,
      (element, index) =>
        new Media({
          element,
          index,
          gl: this.gl,
          scene: this.scene,
          geometry: this.geometry,
        }),
    );
  }

  /**
   * Animations.
   */
  show(prevTemplate) {
    this.isVisble = true;

    const promises = [];

    each(this.medias, (media) => {
      if (media && media.show) {
        promises.push(media.show());
      }
    });

    return Promise.all(promises);
  }

  hide(nextTemplate) {
    this.isVisble = false;

    const promises = [];

    each(this.medias, (media) => {
      if (media && media.hide) {
        promises.push(media.hide());
      }
    });

    return Promise.all(promises);
  }

  /**
   * Events
   */
  onResize() {
    const galleryHeight =
      (this.galleryElement.offsetHeight / responsive.screen.height) *
      responsive.viewport.height;

    if (this.medias) {
      each(this.medias, (media) => {
        if (media && media.onResize) {
          media.onResize({ galleryHeight });
        }
      });
    }
  }

  onTouchDown(event) {
    this.isDown = true;

    this.scroll.position = this.scroll.current;
    this.scroll.start = event.touches
      ? event.touches[0].clientY
      : event.clientY;
  }

  onTouchMove(event) {
    if (!this.isDown) return;

    const y = event.touches ? event.touches[0].clientY : event.clientY;
    const distance = (this.scroll.start - y) * 2;

    this.speed = distance > 0 ? -2 : 2;

    this.scroll.target = this.scroll.position - distance;
  }

  onTouchUp() {
    this.isDown = false;
  }

  onWheel(normalized) {
    const speed = normalized.pixelY * 0.5;

    this.scroll.target -= speed;

    this.speed = speed > 0 ? -2 : 2;
  }

  /**
   * Update.
   */
  update() {
    this.velocity.target = (this.scroll.target - this.scroll.current) * 0.001;
    this.velocity.current = lerp(
      this.velocity.current,
      this.velocity.target,
      this.velocity.ease,
    );

    this.scroll.target += this.speed;
    this.scroll.current = lerp(
      this.scroll.current,
      this.scroll.target,
      this.scroll.ease,
    );

    if (this.scroll.current < this.scroll.last) {
      this.direction = "down";
    } else {
      this.direction = "up";
    }

    each(this.medias, (media) => {
      if (media && media.update) {
        media.update(this.scroll.current, this.direction, this.velocity);
      }
    });

    this.scroll.last = this.scroll.current;
  }

  /**
   * Listeners.
   */
  addEventListeners() {
    events.on("resize", this.onResize);
    events.on("wheel", this.onWheel);
    events.on("touchdown", this.onTouchDown);
    events.on("touchmove", this.onTouchMove);
    events.on("touchup", this.onTouchUp);
    events.on("update", this.update);
  }

  removeEventListeners() {
    events.off("resize", this.onResize);
    events.off("wheel", this.onWheel);
    events.off("touchdown", this.onTouchDown);
    events.off("touchmove", this.onTouchMove);
    events.off("touchup", this.onTouchUp);
    events.off("update", this.update);
  }

  /**
   * Destroy.
   */
  destroy() {
    this.removeEventListeners();

    each(this.medias, (media) => {
      if (media && media.destroy) {
        media.destroy();
      }
    });

    this.medias = [];
  }
}
