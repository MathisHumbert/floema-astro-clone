import imagesLoaded from "imagesloaded";
import FontFaceObserver from "fontfaceobserver";
import { Texture } from "ogl";

import { events } from "../utils/events";
import { map } from "../utils/dom";

export default class Preloader {
  constructor({ gl }) {
    this.gl = gl;

    window.TEXTURES = {};
  }

  preloadPage() {
    const preloadImages = new Promise((res) => {
      imagesLoaded(document.body, { background: true }, res);
    });

    const preloadFonts = this.loadFonts();

    const preloadTextures = Promise.all(
      map(document.body.querySelectorAll("[data-src]"), (element) => {
        return new Promise(async (res) => {
          const src = element.getAttribute("data-src");
          await this.loadTexture(element, src);
          res();
        });
      }),
    );

    Promise.all([preloadImages, preloadFonts, preloadTextures]).then(() => {
      document.documentElement.classList.add("is-ready");

      events.emit("loaded");
    });
  }

  loadPage() {
    const loadImages = new Promise((res) => {
      imagesLoaded(document.body, { background: true }, res);
    });

    const loadTextures = Promise.all(
      map(document.body.querySelectorAll("[data-src]"), (element) => {
        return new Promise(async (res) => {
          const src = element.getAttribute("data-src");
          await this.loadTexture(element, src);
          res();
        });
      }),
    );

    return new Promise((res) => {
      Promise.all([loadImages, loadTextures]).then(() => {
        res();
      });
    });
  }

  loadFonts() {
    const georgeFont = new FontFaceObserver("George X");
    const suisseFont = new FontFaceObserver("Suisse BP");

    return Promise.all([georgeFont.load(), suisseFont.load()]);
  }

  loadTexture(element, src) {
    return new Promise((res) => {
      const texture = new Texture(this.gl, {
        generateMipmaps: false,
      });

      element.src = src;
      element.crossOrigin = "anonymous";

      element.onload = () => {
        texture.image = element;
        texture.src = src;
        window.TEXTURES[src] = texture;

        res();
      };
    });
  }
}
