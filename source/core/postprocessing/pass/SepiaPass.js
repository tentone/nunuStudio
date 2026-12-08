import {SepiaShader} from "three/examples/jsm/shaders/SepiaShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Apply a sepia tint.
 *
 * @class SepiaPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class SepiaPass extends ShaderPass
{
	constructor()
	{
		super(SepiaShader);
		this.type = "Sepia";
	}

	/**
	 * Sepia strength in the range 0 to 1.
	 *
	 * @property amount
	 * @type {number}
	 */
	get amount()
	{
		return this.uniforms.amount.value;
	}

	set amount(value)
	{
		this.uniforms.amount.value = value;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.amount = this.amount;
		return data;
	}
}

export {SepiaPass};
