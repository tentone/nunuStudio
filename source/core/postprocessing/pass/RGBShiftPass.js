import {RGBShiftShader} from "three/examples/jsm/shaders/RGBShiftShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Separate red, green and blue image channels.
 *
 * @class RGBShiftPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class RGBShiftPass extends ShaderPass
{
	constructor()
	{
		super(RGBShiftShader);
		this.type = "RGBShift";
	}

	/**
	 * Channel offset in normalized image coordinates.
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

	/**
	 * Direction of the channel offset in radians.
	 *
	 * @property angle
	 * @type {number}
	 */
	get angle()
	{
		return this.uniforms.angle.value;
	}

	set angle(value)
	{
		this.uniforms.angle.value = value;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.amount = this.amount;
		data.angle = this.angle;
		return data;
	}
}

export {RGBShiftPass};
