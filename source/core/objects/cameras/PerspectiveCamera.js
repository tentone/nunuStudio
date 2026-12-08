import {PerspectiveCamera as TPerspectiveCamera, Object3D, MathUtils} from "three";
import {RenderPass} from "../../postprocessing/RenderPass.js";
import {EffectComposer} from "../../postprocessing/EffectComposer.js";
import {Scene} from "../Scene.js";
import {Viewport} from "./Viewport.js";

/**
 * Perspective camera, used for 3D scenes with objects getting smaller as they get away from the camera.
 *
 * Based on PerspectiveCamera, original documentation available at https:// threejs.org/docs/index.html#Reference/Cameras/PerspectiveCamera.
 *
 * @class PerspectiveCamera
 * @extends {PerspectiveCamera}
 * @module Cameras
 * @param {number} fov Field of view
 * @param {number} aspect Aspect ratio
 * @param {number} near Near projection plane (how closer can be objects visible by this camera)
 * @param {number} far Far projection plane (how far can be objects visible by this camera)
 */
/**
 * Camera field of view in degrees.
 *
 * @property fov
 * @default 50
 * @type {number}
 */
/**
 * Camera aspect ratio X/Y.
 *
 * @property aspect
 * @default 1.0
 * @type {number}
 */
/**
 * Camera zoom.
 *
 * @property zoom
 * @default 1.0
 * @type {number}
 */
class PerspectiveCamera extends TPerspectiveCamera
{
	constructor(fov, aspect, near, far)
	{
		super(fov, aspect, near, far);

		this.name = "camera";

		/**
		 * Camera viewport indicates where the image is drawn on the screen.
		 *
		 * @property viewport
		 * @type {Viewport}
		 */
		this.viewport = new Viewport();

		/**
		 * Clear screen color flag.
		 *
		 * @property clearColor
		 * @default false
		 * @type {boolean}
		 */
		this.clearColor = true;

		/**
		 * Clear depth flag.
		 *
		 * @property clearDepth
		 * @default false
		 * @type {boolean}
		 */
		this.clearDepth = true;

		/**
		 * Clear stencil buffer flag.
		 *
		 * @property clearDepth
		 * @default false
		 * @type {boolean}
		 */
		this.clearStencil = true;

		/**
		 * Camera draw order preference.
		 *
		 * If more than one camera has the same order value the draw order is undefined for those cameras.
		 *
		 * @property order
		 * @default 0
		 * @type {number}
		 */
		this.order = 0;

		/**
		 * Effect composed of this camera. Is used to render the scene to the screen and apply effects.
		 *
		 * It is inialized with a RenderPass attached to it.
		 *
		 * @property composer
		 * @type {EffectComposer}
		 */
		this.composer = new EffectComposer();

		var renderPass = new RenderPass();
		renderPass.renderToScreen = true;
		this.composer.addPass(renderPass);
	}

	/**
	 * Resize this camera, should be called every time after resizing the screen.
	 *
	 * Updates the viewport, rendering composer and the camera projection matrix.
	 *
	 * @method resize
	 * @param {number} x Width of the screen.
	 * @param {number} y Height of the screen.
	 * @param {Viewport} viewport Viewport that encapsulates the viewport of the camera.
	 */
	resize(x, y, viewport)
	{
		this.viewport.width = x;
		this.viewport.height = y;
		this.viewport.update(viewport);

		this.aspect = this.viewport.getAspectRatio();
		this.updateProjectionMatrix();

		this.composer.setSize(this.viewport.viewport.z, this.viewport.viewport.w);
	}

	/**
	 * Prepare the renderer to render the frame using the camera settings.
	 *
	 * Should be called before the render() method to setup clear configuration and viewport.
	 *
	 * @method setupRenderer
	 * @param {WebGLRenderer} renderer WebGL renderer to configure.
	 */
	setupRenderer(renderer)
	{
		this.viewport.enable(renderer);
		renderer.clear(this.clearColor, this.clearDepth, this.clearStencil);
	}

	/**
	 * Render a scene using this camera and the internal EffectComposer.
	 *
	 * @method render
	 * @param {WebGLRenderer} renderer WebGL renderer to use.
	 * @param {Scene} scene Scene to be rendered.
	 */
	render(renderer, scene)
	{
		this.composer.render(renderer, scene, this, 0.016);
	}

	/**
	 * Destroy camera object and remove it from the scene.
	 *
	 * @method destroy
	 */
	destroy()
	{
		var scene = this.getScene();
		if (scene !== null)
		{
			scene.removeCamera(this);
		}

		Object3D.prototype.destroy.call(this);
	}

	/**
	 * Release postprocessing resources while retaining the camera settings.
	 *
	 * @method dispose
	 */
	dispose()
	{
		this.composer.dispose();
		super.dispose();
	}

	/**
	 * Copy camera settings with an independent postprocessing stack.
	 *
	 * @method copy
	 * @param {Camera} source Camera to copy.
	 * @param {boolean} recursive Copy descendants.
	 * @return {Camera} This camera.
	 */
	copy(source, recursive)
	{
		super.copy(source, recursive);
		this.clearColor = source.clearColor;
		this.clearDepth = source.clearDepth;
		this.clearStencil = source.clearStencil;
		this.order = source.order;
		if (source.viewport !== undefined)
		{
			this.viewport.fromJSON(source.viewport.toJSON());
		}
		if (source.composer !== undefined)
		{
			this.composer.dispose();
			this.composer = source.composer.clone();
		}
		return this;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);

		data.object.clearColor = this.clearColor;
		data.object.clearDepth = this.clearDepth;
		data.object.clearStencil = this.clearStencil;

		data.object.viewport = this.viewport.toJSON();

		data.object.order = this.order;
		data.object.composer = this.composer.toJSON();

		return data;
	}
}

export {PerspectiveCamera};
