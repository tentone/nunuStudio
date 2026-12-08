import {KaleidoShader} from "three/examples/jsm/shaders/KaleidoShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Reflect the image around its center.
 *
 * @class KaleidoPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class KaleidoPass extends ShaderPass
{
	constructor()
	{
		super(KaleidoShader);
		this.type = "Kaleido";
	}

	/**
	 * Number of radial reflections.
	 *
	 * @property sides
	 * @type {number}
	 */
	get sides()
	{
		return this.uniforms.sides.value;
	}

	set sides(value)
	{
		this.uniforms.sides.value = value;
	}

	/**
	 * Initial reflection angle in radians.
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
		data.sides = this.sides;
		data.angle = this.angle;
		return data;
	}
}

export {KaleidoPass};
