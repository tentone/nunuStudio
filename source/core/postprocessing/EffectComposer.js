import {MathUtils as TMath, WebGLRenderTarget, LinearFilter, RGBAFormat} from "three";
import {CopyShader} from "three/examples/jsm/shaders/CopyShader";
import {ClearMaskPass, MaskPass} from "three/examples/jsm/postprocessing/MaskPass";
import {RendererState} from "../renderer/RendererState.js";
import {Scene} from "../objects/Scene.js";
import {BrightnessContrastPass} from "./pass/BrightnessContrastPass.js";
import {SepiaPass} from "./pass/SepiaPass.js";
import {VignettePass} from "./pass/VignettePass.js";
import {RGBShiftPass} from "./pass/RGBShiftPass.js";
import {BleachBypassPass} from "./pass/BleachBypassPass.js";
import {LuminosityPass} from "./pass/LuminosityPass.js";
import {KaleidoPass} from "./pass/KaleidoPass.js";
import {ShaderPass} from "./ShaderPass.js";
import {RenderPass} from "./RenderPass.js";
import {UnrealBloomPass} from "./pass/UnrealBloomPass.js";
import {TechnicolorPass} from "./pass/TechnicolorPass.js";
import {SSAOPass} from "./pass/SSAOPass.js";
import {SSAONOHPass} from "./pass/SSAONOHPass.js";
import {SobelPass} from "./pass/SobelPass.js";
import {HueSaturationPass} from "./pass/HueSaturationPass.js";
import {FilmPass} from "./pass/FilmPass.js";
import {DotScreenPass} from "./pass/DotScreenPass.js";
import {CopyPass} from "./pass/CopyPass.js";
import {ColorifyPass} from "./pass/ColorifyPass.js";
import {BokehPass} from "./pass/BokehPass.js";
import {BloomPass} from "./pass/BloomPass.js";
import {FXAAPass} from "./pass/antialiasing/FXAAPass.js";
import {AfterimagePass} from "./pass/AfterimagePass.js";
import {AdaptiveToneMappingPass} from "./pass/AdaptiveToneMappingPass.js";

/**
 * The effect composer is used to organize multiple post-processing passes.
 *
 * It is used by camera objects to organize the rendering pipeline.
 *
 * @class EffectComposer
 * @module Postprocessing
 */
class EffectComposer
{
	constructor()
	{
		this.uuid = TMath.generateUUID();
		this.width = 1;
		this.height = 1;

		/**
		 * Passes attached to this effect composer.
		 *
		 * The passes are rendered in order.
		 *
		 * @property passes
		 * @type {Array}
		 */
		this.passes = [];

		/**
		 * Input buffer passed to the render pass.
		 *
		 * @property writeBuffer
		 * @type {WebGLRenderTarget}
		 */
		this.writeBuffer = new WebGLRenderTarget(this.width, this.height, EffectComposer.bufferParameters);

		/**
		 * Input buffer passed to the render pass.
		 *
		 * @property readBuffer
		 * @type {WebGLRenderTarget}
		 */
		this.readBuffer = new WebGLRenderTarget(this.width, this.height, EffectComposer.bufferParameters);

		/**
		 * Copy shader used to copy data between the read and write buffer or to copy the writeBuffer to screen when necessary.
		 *
		 * @property copyPass
		 * @type {ShaderPass}
		 */
		this.copyPass = new ShaderPass(CopyShader);

		/**
		 * Renderer state configuration, stored the clear configuration of the renderer.
		 *
		 * Used to store and restore states.
		 *
		 * @property rendererState
		 * @type {RendererState}
		 */
		this.rendererState = new RendererState();
	}

	/**
	 * Swap rendering buffers.
	 *
	 * Used to make the output buffer of a render pass the input of the next one.
	 *
	 * @method swapBuffers
	 */
	swapBuffers()
	{
		var temp = this.readBuffer;
		this.readBuffer = this.writeBuffer;
		this.writeBuffer = temp;
	}

	/**
	 * Add new pass to the composer.
	 *
	 * @method addPass
	 * @param {Pass} pass Rendering pass to be added.
	 */
	addPass(pass)
	{
		this.passes.push(pass);
		pass.setSize(this.width, this.height);
	}

	/**
	 * Move pass back in the list of render passes.
	 *
	 * Moving back means that the pass is rendered earlier in the pipeline.
	 *
	 * @method moveBack
	 * @param {Pass} pass Pass to be moved.
	 * @return {boolean} Returns true on success, false otherwise.
	 */
	moveBack(pass)
	{
		var index = this.passes.indexOf(pass);

		if (index > 0)
		{
			for (var k = index; k !== index - 1 ; k -= 1)
			{
				this.passes[k] = this.passes[k - 1];
			}
			this.passes[index - 1] = pass;

			return true;
		}

		return false;
	}

	/**
	 * Move pass forward in the list of render passes.
	 *
	 * Moving forward in the list means being renderer later down the pipeline.
	 *
	 * @method moveForward
	 * @param {Pass} pass Pass to be moved.
	 * @return {boolean} Returns true on success, false otherwise.
	 */
	moveForward(pass)
	{
		var index = this.passes.indexOf(pass);

		if (index !== -1 && index < this.passes.length - 1)
		{
			for (var k = index; k !== index + 1 ; k += 1)
			{
				this.passes[k] = this.passes[k + 1];
			}
			this.passes[index + 1] = pass;

			return true;
		}

		return false;
	}

	/**
	 * Remove pass from this composer, if pass is not found nothing happens.
	 *
	 * @method removePass
	 * @param {Pass} pass Pass to be removed from the composer.
	 */
	removePass(pass)
	{
		var index = this.passes.indexOf(pass);
		if (index !== -1)
		{
			this.passes.splice(index, 1);
		}
	}

	/**
	 * Insert new pass into the composer in a specific position.
	 *
	 * @method insertPass
	 * @param {Pass} pass Rendering pass to be added.
	 * @param {number} index Index to be inserted on.
	 */
	insertPass(pass, index)
	{
		this.passes.splice(index, 0, pass);
		pass.setSize(this.width, this.height);
	}

	/**
	 * Render a scene using this effect composer and a renderer.
	 *
	 * @method render
	 * @param {WebGLRenderer} renderer Render to be used to render the scene.
	 * @param {Scene} scene Scene to render.
	 * @param {number} delta Delta time.
	 */
	render(renderer, scene, camera, delta)
	{
		var maskActive = false;
		var outputPass = null;
		var lastEnabled = null;
		for (var i = 0; i < this.passes.length; i++)
		{
			if (this.passes[i].enabled)
			{
				lastEnabled = this.passes[i];
			}
			if (this.passes[i].renderToScreen)
			{
				outputPass = lastEnabled;
				break;
			}
		}

		var renderTarget = renderer.getRenderTarget();
		this.rendererState.backup(renderer);

		try
		{
			for (var i = 0; i < this.passes.length; i++)
			{
				var pass = this.passes[i];

				// Render pass if its enabled
				if (pass.enabled)
				{
					var renderToScreen = pass.renderToScreen;
					pass.renderToScreen = pass === outputPass;
					try
					{
						pass.render(renderer, this.writeBuffer, this.readBuffer, delta, maskActive, scene, camera);
					}
					finally
					{
						pass.renderToScreen = renderToScreen;
					}

					// If rendered to screen stop here
					if (pass === outputPass)
					{
						// Copy the result of passes that render into a buffer.
						if (pass.copyToScreen)
						{
							this.copyPass.renderToScreen = true;
							var outputBuffer = pass.needsSwap ? this.writeBuffer : this.readBuffer;
							this.copyPass.render(renderer, this.writeBuffer, outputBuffer, delta);
						}

						break;
					}

					// Swap read and write buffers
					if (pass.needsSwap)
					{
						if (maskActive)
						{
							var context = renderer.getContext();
							context.stencilFunc(context.NOTEQUAL, 1, 0xFFFFFFff);
							this.copyPass.renderToScreen = false;
							this.copyPass.render(renderer, this.writeBuffer, this.readBuffer, delta);
							context.stencilFunc(context.EQUAL, 1, 0xFFFFFFff);
						}

						this.swapBuffers();
					}

					// Check mask passes
					if (MaskPass !== undefined)
					{
						if (pass instanceof MaskPass)
						{
							maskActive = true;
						}
						else if (pass instanceof ClearMaskPass)
						{
							maskActive = false;
						}
					}
				}
			}
		}
		finally
		{
			this.rendererState.restore(renderer);
			renderer.setRenderTarget(renderTarget);
		}
	}

	/**
	 * Set rendering size for the composer.
	 *
	 * Also updates the size for all passes attached to the composer.
	 *
	 * @method setSize
	 * @param {number} width Width.
	 * @param {number} height Height.
	 */
	setSize(width, height)
	{
		width = Math.max(1, Math.floor(width));
		height = Math.max(1, Math.floor(height));

		if (this.width === width && this.height === height)
		{
			return;
		}

		this.width = width;
		this.height = height;

		this.writeBuffer.setSize(width, height);
		this.readBuffer.setSize(width, height);

		for (var i = 0; i < this.passes.length; i++)
		{
			this.passes[i].setSize(width, height);
		}
	}

	/**
	 * Reset this effect composer.
	 *
	 * @method reset
	 */
	reset()
	{
		this.writeBuffer.dispose();
		this.readBuffer.dispose();

		this.writeBuffer = new WebGLRenderTarget(this.width, this.height, EffectComposer.bufferParameters);

		this.readBuffer = new WebGLRenderTarget(this.width, this.height, EffectComposer.bufferParameters);
	}

	/**
	 * Dispose this effect composer.
	 *
	 * @method dispose
	 */
	dispose()
	{
		this.writeBuffer.dispose();
		this.readBuffer.dispose();
		this.copyPass.dispose();
		for (var i = 0; i < this.passes.length; i++)
		{
			this.passes[i].dispose();
		}

	}

	/**
	 * Copy the effect stack without sharing passes or their identifiers.
	 *
	 * @method clone
	 * @return {EffectComposer} Independent composer.
	 */
	clone()
	{
		var composer = EffectComposer.fromJSON(this.toJSON());
		composer.uuid = TMath.generateUUID();
		for (var i = 0; i < composer.passes.length; i++)
		{
			composer.passes[i].uuid = TMath.generateUUID();
		}
		composer.setSize(this.width, this.height);
		return composer;
	}

	/**
	 * Serialize this effect composer to JSON.
	 *
	 * @method toJSON
	 */
	toJSON()
	{
		var data = {};

		data.uuid = this.uuid;
		data.passes = [];

		for (var i = 0; i < this.passes.length; i++)
		{
			data.passes.push(this.passes[i].toJSON());
		}

		return data;
	}
}

EffectComposer.bufferParameters =
{
	minFilter: LinearFilter,
	magFilter: LinearFilter,
	format: RGBAFormat,
	stencilBuffer: false
};

/**
 * Create a new effect composer loaded from json data.
 *
 * @static
 * @method fromJSON
 * @param {Object} json JSON data to load.
 * @return {EffectComposer} Composer loaded from data.
 */
EffectComposer.fromJSON = function(json)
{
	var composer = new EffectComposer();
	composer.uuid = json.uuid;

	for (var i = 0; i < json.passes.length; i++)
	{
		var data = json.passes[i];
		var pass = null;

		if (data.type === "Render")
		{
			pass = new RenderPass();
		}
		else if (data.type === "UnrealBloom")
		{
			pass = new UnrealBloomPass();
			pass.strength = data.strength;
			pass.radius = data.radius;
			pass.threshold = data.threshold;
			if (data.smooth !== undefined)
			{
				pass.smooth = data.smooth;
			}
			pass.bloomFactors = data.bloomFactors;

			for (var j = 0; j < pass.bloomTintColors.length; j++)
			{
				pass.bloomTintColors[j].fromArray(data.bloomTintColors[j]);
			}
		}
		else if (data.type === "Bloom")
		{
			pass = new BloomPass(data.strength, data.kernelSize, data.sigma, data.resolution);
		}
		else if (data.type === "SSAONOH")
		{
			pass = new SSAONOHPass();
			pass.kernelRadius = data.kernelRadius;
			pass.minDistance = data.minDistance;
			pass.maxDistance = data.maxDistance;
			pass.kernelSize = data.kernelSize;
		}
		else if (data.type === "SSAO")
		{
			pass = new SSAOPass();
			pass.onlyAO = data.onlyAO;
			pass.radius = data.radius;
			pass.aoClamp = data.aoClamp;
			pass.lumInfluence = data.lumInfluence;
		}
		else if (data.type === "Bokeh")
		{
			pass = new BokehPass(data.focus, data.aperture, data.maxblur);
		}
		else if (data.type === "FXAA")
		{
			pass = new FXAAPass();
		}
		else if (data.type === "Copy")
		{
			pass = new CopyPass();
		}
		else if (data.type === "Film")
		{
			pass = new FilmPass();
			pass.grayscale = data.grayscale;
			pass.noiseIntensity = data.noiseIntensity;
			pass.scanlinesIntensity = data.scanlinesIntensity;
			pass.scanlinesCount = data.scanlinesCount;
		}
		else if (data.type === "DotScreen")
		{
			pass = new DotScreenPass();
			pass.center.fromArray(data.center);
			pass.angle = data.angle;
			pass.scale = data.scale;
		}
		else if (data.type === "Colorify")
		{
			pass = new ColorifyPass();
			pass.color.setHex(data.color);
		}
		else if (data.type === "Sobel")
		{
			pass = new SobelPass();
		}
		else if (data.type === "Technicolor")
		{
			pass = new TechnicolorPass();
		}
		else if (data.type === "HueSaturation")
		{
			pass = new HueSaturationPass();
			pass.hue = data.hue;
			pass.saturation = data.saturation;
		}
		else if (data.type === "AdaptiveToneMapping")
		{
			pass = new AdaptiveToneMappingPass(data.adaptive);
			pass.tau = data.tau;
			pass.minLuminance = data.minLuminance;
		}
		else if (data.type === "BrightnessContrast")
		{
			pass = new BrightnessContrastPass();
			if (data.brightness !== undefined)
			{
				pass.brightness = data.brightness;
			}
			if (data.contrast !== undefined)
			{
				pass.contrast = data.contrast;
			}
		}
		else if (data.type === "Sepia")
		{
			pass = new SepiaPass();
			if (data.amount !== undefined)
			{
				pass.amount = data.amount;
			}
		}
		else if (data.type === "Vignette")
		{
			pass = new VignettePass();
			if (data.offset !== undefined)
			{
				pass.offset = data.offset;
			}
			if (data.darkness !== undefined)
			{
				pass.darkness = data.darkness;
			}
		}
		else if (data.type === "RGBShift")
		{
			pass = new RGBShiftPass();
			if (data.amount !== undefined)
			{
				pass.amount = data.amount;
			}
			if (data.angle !== undefined)
			{
				pass.angle = data.angle;
			}
		}
		else if (data.type === "BleachBypass")
		{
			pass = new BleachBypassPass();
			if (data.opacity !== undefined)
			{
				pass.opacity = data.opacity;
			}
		}
		else if (data.type === "Luminosity")
		{
			pass = new LuminosityPass();

		}
		else if (data.type === "Kaleido")
		{
			pass = new KaleidoPass();
			if (data.sides !== undefined)
			{
				pass.sides = data.sides;
			}
			if (data.angle !== undefined)
			{
				pass.angle = data.angle;
			}
		}
		else if (data.type === "Afterimage")
		{
			pass = new AfterimagePass();
			pass.damp = data.damp;
		}
		else
		{
			pass = new RenderPass();
		}

		pass.uuid = data.uuid;
		pass.enabled = data.enabled;
		pass.needsSwap = data.type === "Bloom" || data.type === "UnrealBloom" ? false : data.needsSwap;
		pass.renderToScreen = data.renderToScreen;
		pass.clear = data.clear;
		pass.copyToScreen = data.type === "Bloom" || data.copyToScreen === true;

		composer.addPass(pass);
	}

	return composer;
};
export {EffectComposer};
