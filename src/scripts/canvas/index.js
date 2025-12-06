import { Renderer, Camera, Transform, Plane } from "ogl";
import AutoBind from "auto-bind";

import Home from "./Home";

import { responsive } from "../classes/Responsive";

import { events } from "../utils/events";

export default class Canvas {
  constructor() {
    AutoBind(this);

    this.template = null;

    this.createScene();
    this.createCamera();
    this.createRender();
    this.createGeometry();

    this.addEventListeners();
  }

  /**
   * THREE.
   */
  createScene() {
    this.scene = new Transform();
  }

  createCamera() {
    this.camera = new Camera(this.gl, {
      fov: 45,
      aspect: responsive.screen.width / responsive.screen.height,
      near: 0.1,
      far: 100,
    });
    this.camera.position.z = 20;

    responsive.setCamera(this.camera);
  }

  createRender() {
    this.renderer = new Renderer({
      alpha: true,
      dpr: Math.min(window.devicePixelRatio, 2),
    });
    this.gl = this.renderer.gl;
    this.renderer.setSize(responsive.screen.width, responsive.screen.height);

    document.body.appendChild(this.gl.canvas);
  }

  createGeometry() {
    this.geometry = new Plane(this.gl, {
      widthSegments: 16,
      heightSegments: 16,
    });
  }

  /**
   * Home.
   */
  createHome() {
    this.home = new Home({
      gl: this.gl,
      scene: this.scene,
      geometry: this.geometry,
    });
  }

  destroyHome() {
    if (!this.home) return;

    this.home.destroy();
    this.home = null;
  }

  /**
   * Animations.
   */
  show(template) {
    let promise;

    if (this.home) {
      this.destroyHome();
    }

    if (template === "/") {
      this.createHome();

      promise = this.home.show(this.template);
    }

    this.template = template;

    return promise;
  }

  hide(nextTemplate) {
    let promise;

    if (this.template === "/") {
      promise = this.home.hide(nextTemplate);
    }

    return promise;
  }

  /**
   * Events.
   */
  onResize() {
    this.renderer.setSize(responsive.screen.width, responsive.screen.height);
    this.renderer.dpr = Math.min(window.devicePixelRatio, 2);
    this.camera.perspective({
      aspect: responsive.screen.width / responsive.screen.height,
    });
  }

  /**
   * Listeners.
   */
  addEventListeners() {
    events.on("resize", this.onResize);
    events.on("end-update", this.update);
  }

  /**
   * Loop.
   */
  update() {
    this.renderer.render({ scene: this.scene, camera: this.camera });
  }
}
