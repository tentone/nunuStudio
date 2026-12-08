import {VignetteShader} from "three/examples/jsm/shaders/VignetteShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Darken the edges of the image.
 *
 * @class VignettePass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class VignettePass extends ShaderPass
{
	constructor()
	{
		super(VignetteShader);
		this.type = "Vignette";
	}

	/**
	 * Distance of the vignette from the image center.
	 *
	 * @property offset
	 * @type {number}
	 */
	get offset()
	{
		return this.uniforms.offset.value;
	}

	set offset(value)
	{
		this.uniforms.offset.value = value;
	}

	/**
	 * Strength of the darkening.
	 *
	 * @property darkness
	 * @type {number}
	 */
	get darkness()
	{
		return this.uniforms.darkness.value;
	}

	set darkness(value)
	{
		this.uniforms.darkness.value = value;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.offset = this.offset;
		data.darkness = this.darkness;
		return data;
	}
}

export {VignettePass};
