import {LuminosityShader} from "three/examples/jsm/shaders/LuminosityShader.js";
import {ShaderPass} from "../ShaderPass.js";

/**
 * Convert the image to grayscale.
 *
 * @class LuminosityPass
 * @extends {ShaderPass}
 * @module Postprocessing
 */
class LuminosityPass extends ShaderPass
{
	constructor()
	{
		super(LuminosityShader);
		this.type = "Luminosity";
	}
}

export {LuminosityPass};
