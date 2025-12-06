import { Program, Vec2, Mesh } from "ogl";

import fragment from "../../shaders/fragment.glsl";
import vertex from "../../shaders/vertex.glsl";
import { responsive } from "../../classes/Responsive";

export default class Media {
  constructor({ element, index, gl, scene, geometry }) {
    this.element = element;
    this.index = index;
    this.gl = gl;
    this.scene = scene;
    this.geometry = geometry;

    this.extra = 0;

    this.createMaterial();
    this.createMesh();
  }

  /**
   * Create.
   */
  createMaterial() {
    this.texture = window.TEXTURES[this.element.dataset.src];

    this.material = new Program(this.gl, {
      fragment,
      vertex,
      uniforms: {
        uAlpha: { value: 0.4 },
        uTexture: { value: this.texture },
        uResolution: { value: new Vec2(0) },
        uImageResolution: {
          value: new Vec2(
            this.texture.image.naturalWidth,
            this.texture.image.naturalHeight,
          ),
        },
        uVelocity: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });
  }

  createMesh() {
    this.mesh = new Mesh(this.gl, {
      geometry: this.geometry,
      program: this.material,
    });
    this.mesh.setParent(this.scene);
  }

  createBounds() {
    const rect = this.element.getBoundingClientRect();

    this.bounds = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    };

    this.updateScale();
    this.updateX();
    this.updateY();

    this.viewportOffset = responsive.viewport.height / 2;
    this.planeOffset = this.mesh.scale.y / 2;
  }

  /**
   * Update.
   */
  updateScale() {
    this.mesh.scale.x =
      (responsive.viewport.width * this.bounds.width) / responsive.screen.width;
    this.mesh.scale.y =
      (responsive.viewport.height * this.bounds.height) /
      responsive.screen.height;

    this.material.uniforms.uResolution.value.set(
      this.mesh.scale.x,
      this.mesh.scale.y,
    );
  }

  updateX(x = 0) {
    this.mesh.position.x =
      -responsive.viewport.width / 2 +
      this.mesh.scale.x / 2 +
      ((this.bounds.left - x) / responsive.screen.width) *
        responsive.viewport.width;
  }

  updateY(y = 0) {
    this.mesh.position.y =
      responsive.viewport.height / 2 -
      this.mesh.scale.y / 2 -
      ((this.bounds.top - y) / responsive.screen.height) *
        responsive.viewport.height +
      this.extra;
  }

  /**
   * Animations.
   */
  show() {
    // return new Promise((res) => {
    //   gsap.to(this.material.uniforms.uAlpha, {
    //     value: 1,
    //     duration: 0.6,
    //     ease: "sine.out",
    //     onComplete: () => res(),
    //   });
    // });
  }

  hide() {
    // return new Promise((res) => {
    //   gsap.to(this.material.uniforms.uAlpha, {
    //     value: 0,
    //     duration: 0.6,
    //     ease: "sine.out",
    //     onComplete: () => res(),
    //   });
    // });
  }

  /**
   * Events.
   */
  onResize({ galleryHeight }) {
    this.galleryHeight = galleryHeight;

    this.extra = 0;

    this.createBounds();
  }

  /**
   * Update.
   */
  update(scroll, direction, velocity) {
    this.updateY(scroll);
    this.material.uniforms.uVelocity.value = velocity;

    if (
      direction === "down" &&
      this.mesh.position.y + this.planeOffset < -this.viewportOffset
    ) {
      this.extra += this.galleryHeight;
    } else if (
      direction === "up" &&
      this.mesh.position.y - this.planeOffset > this.viewportOffset
    ) {
      this.extra -= this.galleryHeight;
    }
  }

  /**
   * Destroy.
   */
  destroy() {
    this.mesh.setParent(null);

    if (this.material && this.material.program) {
      this.gl.deleteProgram(this.material.program.program);
    }

    this.mesh = null;
    this.material = null;
    this.texture = null;
    this.element = null;
  }
}
