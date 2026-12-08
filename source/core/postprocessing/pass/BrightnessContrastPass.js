import {BrightnessContrastShader} from "three/examples/jsm/shaders/BrightnessContrastShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Adjust image brightness and contrast.
 *
 * @class BrightnessContrastPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class BrightnessContrastPass extends ShaderPass
{
	constructor()
	{
		super(BrightnessContrastShader);
		this.type = "BrightnessContrast";
	}

	/**
	 * Brightness adjustment in the range -1 to 1.
	 *
	 * @property brightness
	 * @type {number}
	 */
	get brightness()
	{
		return this.uniforms.brightness.value;
	}

	set brightness(value)
	{
		this.uniforms.brightness.value = value;
	}

	/**
	 * Contrast adjustment in the range -1 to 1.
	 *
	 * @property contrast
	 * @type {number}
	 */
	get contrast()
	{
		return this.uniforms.contrast.value;
	}

	set contrast(value)
	{
		this.uniforms.contrast.value = value;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.brightness = this.brightness;
		data.contrast = this.contrast;
		return data;
	}
}

export {BrightnessContrastPass};
