import {ShaderMaterial, UniformsUtils} from "three";
import {Pass} from "./Pass.js";

/**
 * Shader pass is used to apply a post processing effect over an already rendered scene.
 * 
 * @class ShaderPass
 * @module Postprocessing
 */
class ShaderPass extends Pass
{
	constructor(shader, textureID)
	{
		super();

		this.type = "Shader";
		this.textureID = textureID !== undefined ? textureID : "tDiffuse";

		if (shader instanceof ShaderMaterial)
		{
			this.uniforms = shader.uniforms;
			this.material = shader;
		}
		else if (shader)
		{
			this.uniforms = UniformsUtils.clone(shader.uniforms);
			this.material = new ShaderMaterial(
				{
					defines: Object.assign({}, shader.defines),
					uniforms: this.uniforms,
					vertexShader: shader.vertexShader,
					fragmentShader: shader.fragmentShader
				});
		}
		this.material.depthTest = false;
		this.material.depthWrite = false;

		this.createQuadScene();
	}

	render(renderer, writeBuffer, readBuffer, delta, maskActive, scene, camera)
	{
		if (this.uniforms[this.textureID])
		{
			this.uniforms[this.textureID].value = readBuffer.texture;
		}

		this.quad.material = this.material;

		renderer.autoClear = false;
		renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);

		if (this.clear)
		{
			renderer.clear();
		}

		renderer.render(this.scene, this.camera);
	}

	dispose()
	{
		this.material.dispose();
		super.dispose();
	}
}

export {ShaderPass};
