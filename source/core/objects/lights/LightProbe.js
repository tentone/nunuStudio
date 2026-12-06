import {LightProbe as TLightProbe, CubeCamera as TCubeCamera, WebGLCubeRenderTarget, WebGLRenderer, RGBAFormat, LinearFilter, Light} from "three";
import {LightProbeGenerator} from "three/examples/jsm/lights/LightProbeGenerator";

/**
 * A LightProbe is a source of indirect-diffuse light.
 *
 * @param {number} sh Light color in hex RGB
 * @param {number} intensity Light intensity
 * @class LightProbe
 * @extends {LightProbe}
 * @module Lights
 */
class LightProbe extends TLightProbe
{
	constructor(sh, intensity)
	{
		super(sh, intensity);

		this.type = "LightProbe";
		this.name = "probe";
	}

	/**
	 * Generate light probe data from cube camera render.
	 *
	 * The probe data is read back from the GPU asynchronously, it is updated when the returned promise resolves.
	 *
	 * @method generate
	 * @return {Promise} Resolved when the probe data was updated.
	 */
	generate()
	{
		var self = this;
		var scene = this.getScene();
		if (scene === null)
		{
			console.warn("nunuStudio: LightProbe cannot generate, no scene.", this);
			return Promise.resolve();
		}

		var canvas = new OffscreenCanvas(256, 256);

		var renderer = new WebGLRenderer({canvas: canvas, alpha: true});

		var cubeCamera = new TCubeCamera(1, 1000, new WebGLCubeRenderTarget(256,
			{
				format: RGBAFormat,
				magFilter: LinearFilter,
				minFilter: LinearFilter
			}));
		cubeCamera.matrixAutoUpdate = false;
		cubeCamera.matrix.copy(this.matrix);
		cubeCamera.matrixWorld.copy(this.matrixWorld);

		cubeCamera.update(renderer, scene);

		// Calculate probe from cube camera result
		return LightProbeGenerator.fromCubeRenderTarget(renderer, cubeCamera.renderTarget).then(function(result)
		{
			self.sh.copy(result.sh);

			cubeCamera.renderTarget.dispose();
			renderer.dispose();
		});
	}

	toJSON(meta)
	{
		var data = Light.prototype.toJSON.call(this, meta);

		data.object.sh = this.sh.toArray();

		return data;
	}
}

export {LightProbe};
