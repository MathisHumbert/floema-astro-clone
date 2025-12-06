import "./utils/scroll";
import "./classes/WindowEvents";
import "./classes/Gsap";

import AutoBind from "auto-bind";

import Preloader from "./classes/Preloader";
import Transition from "./classes/Transition";
import AnimationManager from "./classes/AnimationManager";
import Page from "./classes/Page";
import { lenis } from "./classes/Scroll";

import Canvas from "./canvas";

import { events } from "./utils/events";

class App {
  constructor() {
    AutoBind(this);

    this.init();
  }

  init() {
    this.createPage();
    this.createCanvas();
    this.createPreloader();
    this.createAnimationManager();
    this.createTransition();
  }

  /**
   * Create.
   */
  createPage() {
    this.page = new Page();
  }

  createCanvas() {
    this.canvas = new Canvas();
  }

  createPreloader() {
    this.preloader = new Preloader({ gl: this.canvas.gl });

    this.preloader.preloadPage();

    events.on("loaded", this.onPreloaded);
  }

  createAnimationManager() {
    this.animationManager = new AnimationManager();
  }

  createTransition() {
    this.transition = new Transition({
      onContentReplaced: this.onContentReplaced,
      onLoadPage: () => this.preloader.loadPage(),
      canvas: this.canvas,
    });
  }

  createGrid() {
    this.grid = new Grid();
  }

  /**
   * Events.
   */
  async onPreloaded() {
    this.canvas.show(window.location.pathname);

    this.animationManager.create();

    if (window.location.pathname === "/about") {
      lenis.start();
    }
  }

  onContentReplaced() {
    this.animationManager.reset();
  }
}

new App();
