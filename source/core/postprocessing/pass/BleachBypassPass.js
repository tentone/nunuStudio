import {BleachBypassShader} from "three/examples/jsm/shaders/BleachBypassShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Apply a bleach bypass film effect.
 *
 * @class BleachBypassPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class BleachBypassPass extends ShaderPass
{
	constructor()
	{
		super(BleachBypassShader);
		this.type = "BleachBypass";
	}

	/**
	 * Effect strength in the range 0 to 1.
	 *
	 * @property opacity
	 * @type {number}
	 */
	get opacity()
	{
		return this.uniforms.opacity.value;
	}

	set opacity(value)
	{
		this.uniforms.opacity.value = value;
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.opacity = this.opacity;
		return data;
	}
}

export {BleachBypassPass};
