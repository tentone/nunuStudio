import {UniformsUtils, ShaderMaterial} from "three";
import {FilmShader} from "three/examples/jsm/shaders/FilmShader";
import {Pass} from "../Pass.js";

/**
 * Film pass is used to simulate a film/TV like effect.
 *
 * @class FilmPass
 * @module Postprocessing
 * @author alteredq / http:// alteredqualia.com/
 */
class FilmPass extends Pass
{
	constructor(noiseIntensity, scanlinesIntensity, scanlinesCount, grayscale)
	{
		super();

		this.type = "Film";
		this.createQuadScene();

		this.uniforms = UniformsUtils.clone(FilmShader.uniforms);
		// Preserve scanline controls from existing projects alongside the current film shader.
		this.uniforms.sIntensity = {value: 0.5};
		this.uniforms.sCount = {value: 512};
		this.material = new ShaderMaterial(
			{
				uniforms: this.uniforms,
				vertexShader: FilmShader.vertexShader,
				fragmentShader: "uniform float sIntensity;\n uniform float sCount;\n" + FilmShader.fragmentShader.replace("if ( grayscale )", "color += base.rgb * vec3(sin(vUv.y * sCount), cos(vUv.y * sCount), sin(vUv.y * sCount)) * sIntensity;\n if ( grayscale )")
			});

		var self = this;

		Object.defineProperties(this,
			{
				/**
				 * If set true a grayscale effect will be applied.
				 *
				 * @property grayscale
				 * @type {boolean}
				 */
				grayscale:
{
	get: function() {return self.uniforms["grayscale"].value;},
	set: function(value) {self.uniforms["grayscale"].value = value;}
},

				/**
				 * Amount of noise to be applied to the image.
				 *
				 * @property noiseIntensity
				 * @type {number}
				 */
				noiseIntensity:
{
	get: function() {return self.uniforms["intensity"].value;},
	set: function(value) {self.uniforms["intensity"].value = value;}
},

				/**
				 * Scanline intensity.
				 *
				 * @property scanlinesIntensity
				 * @type {number}
				 */
				scanlinesIntensity:
{
	get: function() {return self.uniforms["sIntensity"].value;},
	set: function(value) {self.uniforms["sIntensity"].value = value;}
},

				/**
				 * Number of scanline to be displayed.
				 *
				 * @property scanlinesCount
				 * @type {number}
				 */
				scanlinesCount:
{
	get: function() {return self.uniforms["sCount"].value;},
	set: function(value) {self.uniforms["sCount"].value = value;}
}
			});

		this.grayscale = grayscale !== undefined ? grayscale : false;
		this.noiseIntensity = noiseIntensity !== undefined ? noiseIntensity : 0.35;
		this.scanlinesIntensity = scanlinesIntensity !== undefined ? scanlinesIntensity : 0.5;
		this.scanlinesCount = scanlinesCount !== undefined ? scanlinesCount : 512;
	}

	render(renderer, writeBuffer, readBuffer, delta, maskActive, scene, camera)
	{
		this.uniforms["time"].value += delta;
		this.uniforms["tDiffuse"].value = readBuffer.texture;

		this.quad.material = this.material;

		if (this.clear)
		{
			renderer.autoClear = true;
			renderer.autoClearColor = true;
			renderer.autoClearDepth = true;
			renderer.autoClearStencil = true;
		}
		else
		{
			renderer.autoClear = false;
		}

		renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
		renderer.render(this.scene, this.camera);
	}

	dispose()
	{
		this.material.dispose();
		super.dispose();
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);

		data.grayscale = this.grayscale;
		data.noiseIntensity = this.noiseIntensity;
		data.scanlinesIntensity = this.scanlinesIntensity;
		data.scanlinesCount = this.scanlinesCount;

		return data;
	}
}

export {FilmPass};
