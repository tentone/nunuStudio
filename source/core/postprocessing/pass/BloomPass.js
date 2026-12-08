import {BloomPass as ThreeBloomPass} from "three/examples/jsm/postprocessing/BloomPass.js";
import {Pass} from "../Pass.js";

/**
 * Basic bloom using the maintained three.js implementation.
 *
 * @class BloomPass
 * @extends {Pass}
 * @module Postprocessing
 * @param {number} strength Bloom intensity.
 * @param {number} kernelSize Convolution kernel size.
 * @param {number} sigma Gaussian standard deviation.
 * @param {number} resolution Initial buffer resolution.
 */
class BloomPass extends Pass
{
	constructor(strength, kernelSize, sigma, resolution)
	{
		super();
		strength = strength !== undefined ? strength : 1;
		kernelSize = kernelSize !== undefined ? kernelSize : 25;
		sigma = sigma !== undefined ? sigma : 4;
		resolution = resolution !== undefined ? resolution : 256;
		this.bloom = new ThreeBloomPass(strength, kernelSize, sigma);

		this.type = "Bloom";
		this.copyToScreen = true;
		this.needsSwap = false;
		this.kernelSize = kernelSize;
		this.sigma = sigma;
		this.resolution = resolution;
		this.setSize(resolution, resolution);
	}

	/**
	 * Bloom intensity.
	 *
	 * @property strength
	 * @type {number}
	 */
	get strength()
	{
		return this.bloom.combineUniforms.strength.value;
	}

	set strength(value)
	{
		this.bloom.combineUniforms.strength.value = value;
	}

	render(renderer, writeBuffer, readBuffer, delta, maskActive)
	{
		renderer.autoClear = false;
		this.bloom.render(renderer, writeBuffer, readBuffer, delta, maskActive);
	}

	setSize(width, height)
	{
		this.bloom.setSize(width, height);
	}

	dispose()
	{
		this.bloom.dispose();
	}

	toJSON(meta)
	{
		var data = super.toJSON(meta);
		data.strength = this.strength;
		data.kernelSize = this.kernelSize;
		data.sigma = this.sigma;
		data.resolution = this.resolution;
		return data;
	}
}

export {BloomPass};
