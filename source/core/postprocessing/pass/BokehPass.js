import {WebGLRenderTarget, MeshDepthMaterial, RGBADepthPacking, NoBlending, UniformsUtils, ShaderMaterial} from "three";
import {BokehShader} from "three/examples/jsm/shaders/BokehShader";
import {Pass} from "../Pass.js";

/**
 * Depth-of-field post-process with bokeh shader.
 *
 * @class BokehPass
 * @module Postprocessing
 * @param {number} focus Focus distance.
 * @param {number} aperture Camera aperture.
 * @param {number} maxblur Maximum level of blur.
 */
class BokehPass extends Pass
{
	constructor(focus, aperture, maxblur)
	{
		super();

		this.type = "Bokeh";

		// Render targets
		this.renderTargetColor = new WebGLRenderTarget(0, 0, Pass.RGBALinear);
		this.renderTargetDepth = this.renderTargetColor.clone();

		// Depth material
		this.materialDepth = new MeshDepthMaterial();
		this.materialDepth.depthPacking = RGBADepthPacking;
		this.materialDepth.blending = NoBlending;

		// Bokeh material
		this.uniforms = UniformsUtils.clone(BokehShader.uniforms);
		this.uniforms["tDepth"].value = this.renderTargetDepth.texture;

		this.materialBokeh = new ShaderMaterial(
			{
				defines: Object.assign({}, BokehShader.defines),
				uniforms: this.uniforms,
				vertexShader: BokehShader.vertexShader,
				fragmentShader: BokehShader.fragmentShader
			});

		// Scene
		this.createQuadScene();
		this.quad.material = this.materialBokeh;

		// Setters and getters for uniforms
		var self = this;
		Object.defineProperties(this,
			{
				/**
				 * Camera aperture.
				 *
				 * @property aperture
				 * @type {number}
				 */
				aperture:
{
	get: function() {return self.uniforms["aperture"].value;},
	set: function(value) {self.uniforms["aperture"].value = value;}
},

				/**
				 * Focus point distance.
				 *
				 * @property focus
				 * @type {number}
				 */
				focus:
{
	get: function() {return self.uniforms["focus"].value;},
	set: function(value) {self.uniforms["focus"].value = value;}
},

				/**
				 * Maximum level of blur that can be applied to more distant objects.
				 *
				 * @property enabled
				 * @type {maxblur}
				 */
				maxblur:
{
	get: function() {return self.uniforms["maxblur"].value;},
	set: function(value) {self.uniforms["maxblur"].value = value;}
}
			});

		this.focus = focus !== undefined ? focus : 1.0;
		this.aperture = aperture !== undefined ? aperture : 1.0;
		this.maxblur = maxblur !== undefined ? maxblur : 0.2;
	}

	render(renderer, writeBuffer, readBuffer, delta, maskActive, scene, camera)
	{
		// Render depth into texture
		var overrideMaterial = scene.overrideMaterial;
		var background = scene.background;
		scene.background = null;
		scene.overrideMaterial = this.materialDepth;
		var perspective = camera.isPerspectiveCamera ? 1 : 0;
		if (this.materialBokeh.defines.PERSPECTIVE_CAMERA !== perspective)
		{
			this.materialBokeh.defines.PERSPECTIVE_CAMERA = perspective;
			this.materialBokeh.needsUpdate = true;
		}

		renderer.autoClear = false;
		renderer.setClearColor(0xFFFFFF);
		renderer.setClearAlpha(1.0);
		renderer.setRenderTarget(this.renderTargetDepth);
		renderer.clear(true, true, true);
		try
		{
			renderer.render(scene, camera);
		}
		finally
		{
			scene.overrideMaterial = overrideMaterial;
			scene.background = background;
		}

		// Update camera uniforms
		this.uniforms["tColor"].value = readBuffer.texture;
		this.uniforms["nearClip"].value = camera.near;
		this.uniforms["farClip"].value = camera.far;
		this.uniforms["aspect"].value = readBuffer.width / readBuffer.height;

		if (this.clear)
		{
			renderer.autoClear = true;
			renderer.autoClearColor = true;
			renderer.autoClearDepth = true;
			renderer.autoClearStencil = true;
		}
		else
		{
			renderer.autoClear = false;
		}

		renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
		renderer.render(this.scene, this.camera);

		// Restore scene
	}

	dispose()
	{
		this.renderTargetColor.dispose();
		this.renderTargetDepth.dispose();
		this.materialDepth.dispose();
		this.materialBokeh.dispose();
		super.dispose();
	}

	setSize(width, height)
	{
		this.renderTargetColor.setSize(width, height);
		this.renderTargetDepth.setSize(width, height);
	}

	/**
	 * Serialize pass to json.
	 *
	 * @method toJSON
	 * @param {Object} meta Metadata object.
	 */
	toJSON(meta)
	{
		var data = super.toJSON(meta);

		data.aperture = this.aperture;
		data.focus = this.focus;
		data.maxblur = this.maxblur;

		return data;
	}
}

export {BokehPass};
