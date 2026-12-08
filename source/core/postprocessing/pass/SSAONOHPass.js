import {DepthTexture, UnsignedShortType, NearestFilter, MeshNormalMaterial, NoBlending, WebGLRenderTarget, LinearFilter, RGBAFormat, ShaderMaterial, UniformsUtils, DstColorFactor, ZeroFactor, AddEquation, DstAlphaFactor, Vector3, MathUtils as TMath, DataTexture, RedFormat, FloatType, RepeatWrapping, CustomBlending} from "three";
import {SSAOShader, SSAOBlurShader} from "three/examples/jsm/shaders/SSAOShader";
import {CopyShader} from "three/examples/jsm/shaders/CopyShader";
import {Pass} from "../Pass.js";
import {SimplexNoise} from "../../utils/SimplexNoise.js";

/**
 * Screen space ambient occlusion (SSAO) pass is used to simulate ambient occlusion shadowing effect.
 *
 * Uses the normal-oriented hemisphere method produces a more realistic-looking than the basic Crysis method.
 *
 * Based on the article from http:// john-chapman-graphics.blogspot.com/2013/01/ssao-tutorial.html
 *
 * More information about SSAO here
 *  - http:// developer.download.nvidia.com/SDK/10.5/direct3d/Source/ScreenSpaceAO/doc/ScreenSpaceAO.pdf
 *
 * @class SSAONOHPass
 * @module Postprocessing
 */
class SSAONOHPass extends Pass
{
	constructor()
	{
		super();

		this.type = "SSAONOH";
	
		this.kernel = [];
		this.noiseTexture = null;
		this.createQuadScene();

		/**
		 * Depth texture attached to the normal material
		 *
		 * @attribute depthTexture
		 * @type {DepthTexture}
		 */
		this.depthTexture = new DepthTexture();
		this.depthTexture.type = UnsignedShortType;
		this.depthTexture.minFilter = NearestFilter;
		this.depthTexture.magFilter = NearestFilter;

		/**
		 * Normal rendering material.
		 *
		 * @attribute normalMaterial
		 * @type {MeshNormalMaterial}
		 */
		this.normalMaterial = new MeshNormalMaterial();
		this.normalMaterial.blending = NoBlending;

		// Normal render target
		this.normalRenderTarget = new WebGLRenderTarget(1, 1,
			{
				minFilter: LinearFilter,
				magFilter: LinearFilter,
				format: RGBAFormat,
				depthTexture: this.depthTexture,
				depthBuffer: true
			});

		// SSAO render target
		this.ssaoRenderTarget = new WebGLRenderTarget(1, 1, Pass.RGBALinear);

		// Blur render target
		this.blurRenderTarget = new WebGLRenderTarget(1, 1, Pass.RGBALinear);

		/**
		 * Blur pass render material.
		 *
		 * @attribute blurMaterial
		 * @type {ShaderMaterial}
		 */
		this.blurMaterial = new ShaderMaterial(
			{
				defines: Object.assign({}, SSAOBlurShader.defines),
				uniforms: UniformsUtils.clone(SSAOBlurShader.uniforms),
				vertexShader: SSAOBlurShader.vertexShader,
				fragmentShader: SSAOBlurShader.fragmentShader
			});
		this.blurMaterial.uniforms["tDiffuse"].value = this.ssaoRenderTarget.texture;

		/**
		 * Shader material for the SSAO render pass.
		 *
		 * @attribute ssaoMaterial
		 * @type {ShaderMaterial}
		 */
		this.ssaoMaterial = new ShaderMaterial(
			{
				defines: Object.assign({}, SSAOShader.defines),
				uniforms: UniformsUtils.clone(SSAOShader.uniforms),
				vertexShader: SSAOShader.vertexShader,
				fragmentShader: SSAOShader.fragmentShader,
				blending: NoBlending
			});
		this.ssaoMaterial.uniforms["tNormal"].value = this.normalRenderTarget.texture;
	
		/**
		 * Material used to copy data between buffers.
		 *
		 * @attribute copyMaterial
		 * @type {ShaderMaterial}
		 */
		this.copyMaterial = new ShaderMaterial(
			{
				uniforms: UniformsUtils.clone(CopyShader.uniforms),
				vertexShader: CopyShader.vertexShader,
				fragmentShader: CopyShader.fragmentShader,
				transparent: true,
				depthTest: false,
				depthWrite: false,
				blendSrc: DstColorFactor,
				blendDst: ZeroFactor,
				blendEquation: AddEquation,
				blendSrcAlpha: DstAlphaFactor,
				blendDstAlpha: ZeroFactor,
				blendEquationAlpha: AddEquation
			});

		this._kernelSize = 0;
	
		var self = this;

		Object.defineProperties(this,
			{
				/**
				 * Kernel radius used for the SSAO effect.
				 *
				 * @property kernelRadius
				 * @type {boolean}
				 */
				kernelRadius:
		{
			get: function() {return self.ssaoMaterial.uniforms["kernelRadius"].value;},
			set: function(value) {self.ssaoMaterial.uniforms["kernelRadius"].value = value;}
		},

				/**
				 * Minimum camera distance considered for the SSAO effect.
				 *
				 * @property minDistance
				 * @type {number}
				 */
				minDistance:
		{
			get: function() {return self.ssaoMaterial.uniforms["minDistance"].value;},
			set: function(value) {self.ssaoMaterial.uniforms["minDistance"].value = value;}
		},

				/**
				 * Maximum camera distance considered for the SSAO effect.
				 *
				 * @property maxDistance
				 * @type {number}
				 */
				maxDistance:
		{
			get: function() {return self.ssaoMaterial.uniforms["maxDistance"].value;},
			set: function(value) {self.ssaoMaterial.uniforms["maxDistance"].value = value;}
		},

				/**
				 * SSAO effect kernel size.
				 *
				 * @property kernelSize
				 * @type {number}
				 */
				kernelSize:
		{
			get: function() {return self._kernelSize;},
			set: function(value)
			{
				self._kernelSize = Math.max(1, Math.floor(value));
				self.kernel.length = 0;
				self.ssaoMaterial.defines.KERNEL_SIZE = self._kernelSize;
				self.ssaoMaterial.needsUpdate = true;
				if (self.noiseTexture !== null)
				{
					self.noiseTexture.dispose();
				}
				self.generateSampleKernel();
				self.generateRandomKernelRotations();
				self.ssaoMaterial.uniforms["tNoise"].value = self.noiseTexture;
				self.ssaoMaterial.uniforms["kernel"].value = self.kernel;
			}
		}
			});

		this.kernelSize = 64;
		this.kernelRadius = 8;
		this.minDistance = 0.005;
		this.maxDistance = 0.05;
	}

	/** 
	 * Generate a sample kernel based on the kernelSize value.
	 * 
	 * @method generateSampleKernel
	 */
	generateSampleKernel()
	{
		for (var i = 0; i < this._kernelSize; i++)
		{
			var sample = new Vector3();
			sample.x = Math.random() * 2 - 1;
			sample.y = Math.random() * 2 - 1;
			sample.z = Math.random();
			sample.normalize();

			var scale = i / this._kernelSize;
			scale = TMath.lerp(0.1, 1, scale * scale);
			sample.multiplyScalar(scale);
			this.kernel.push(sample);
		}
	}

	/**
	 * Use noise to generate multiple pseudo random kernel rotations.
	 *
	 * @method generateRandomKernelRotations
	 */
	generateRandomKernelRotations()
	{
		var width = 4, height = 4;
		var simplex = new SimplexNoise();
		var size = width * height;
		var data = new Float32Array(size);

		for (var i = 0; i < size; i++)
		{
			var x = Math.random() * 2 - 1;
			var y = Math.random() * 2 - 1;
			var z = 0;
			data[i] = simplex.noise3d(x, y, z);
		}

		this.noiseTexture = new DataTexture(data, width, height, RedFormat, FloatType);
		this.noiseTexture.wrapS = RepeatWrapping;
		this.noiseTexture.wrapT = RepeatWrapping;
		this.noiseTexture.needsUpdate = true;
	}

	/**
	 * Render using this pass.
	 * 
	 * @method render
	 * @param {WebGLRenderer} renderer
	 * @param {WebGLRenderTarget} writeBuffer Buffer to write output.
	 * @param {WebGLRenderTarget} readBuffer Input buffer.
	 * @param {number} delta Delta time in milliseconds.
	 * @param {boolean} maskActive Not used in this pass.
	 */
	render(renderer, writeBuffer, readBuffer, delta, maskActive, scene, camera)
	{
		// Render configuration
		renderer.autoClear = false;
		renderer.setClearColor(0x7777ff);
		renderer.setClearAlpha(1.0);

		// Render normals
		var overrideMaterial = scene.overrideMaterial;
		var background = scene.background;
		scene.background = null;
		scene.overrideMaterial = this.normalMaterial;
		var perspective = camera.isPerspectiveCamera ? 1 : 0;
		if (this.ssaoMaterial.defines.PERSPECTIVE_CAMERA !== perspective)
		{
			this.ssaoMaterial.defines.PERSPECTIVE_CAMERA = perspective;
			this.ssaoMaterial.needsUpdate = true;
		}
		renderer.setRenderTarget(this.normalRenderTarget);
		renderer.clear(true, true, true);
		try
		{
			renderer.render(scene, camera);
		}
		finally
		{
			scene.overrideMaterial = overrideMaterial;
			scene.background = background;
		}


		// Render SSAO
		this.ssaoMaterial.uniforms["tDepth"].value = this.depthTexture;
		this.ssaoMaterial.uniforms["cameraNear"].value = camera.near;
		this.ssaoMaterial.uniforms["cameraFar"].value = camera.far;
		this.ssaoMaterial.uniforms["cameraProjectionMatrix"].value.copy(camera.projectionMatrix);
		this.ssaoMaterial.uniforms["cameraInverseProjectionMatrix"].value.copy(camera.projectionMatrix).invert(); 
		this.renderPass(renderer, this.ssaoMaterial, this.ssaoRenderTarget);

		// Render blur
		this.renderPass(renderer, this.blurMaterial, this.blurRenderTarget);

		// Output to screen
		if (this.renderToScreen)
		{
			// Copy SSAO result
			this.copyMaterial.uniforms["tDiffuse"].value = readBuffer.texture;
			this.copyMaterial.blending = NoBlending;
			this.renderPass(renderer, this.copyMaterial, null, this.clear);

			// Copy blur and blend it to output
			this.copyMaterial.uniforms["tDiffuse"].value = this.blurRenderTarget.texture;
			this.copyMaterial.blending = CustomBlending;
			this.renderPass(renderer, this.copyMaterial, null, false);
		}
		// Output to writeBuffer
		else
		{
			// Copy SSAO result
			this.copyMaterial.uniforms["tDiffuse"].value = readBuffer.texture;
			this.copyMaterial.blending = NoBlending;
			this.renderPass(renderer, this.copyMaterial, writeBuffer, this.clear);

			// Copy blur and blend it to output
			this.copyMaterial.uniforms["tDiffuse"].value = this.blurRenderTarget.texture;
			this.copyMaterial.blending = CustomBlending;
			this.renderPass(renderer, this.copyMaterial, writeBuffer, false);
		}	
	}

	/**
	 * Render a quad scene using a pass material.
	 *
	 * @method renderPass
	 */
	renderPass(renderer, passMaterial, renderTarget, clear)
	{
		this.quad.material = passMaterial;

		renderer.autoClear = false;
		renderer.setRenderTarget(renderTarget);

		if (clear)
		{
			renderer.clear(true, true, true);
		}

		renderer.render(this.scene, this.camera);
	}

	dispose()
	{
		// Render targets
		this.normalRenderTarget.dispose();
		this.ssaoRenderTarget.dispose();
		this.blurRenderTarget.dispose();

		// Geometry
		this.quad.geometry.dispose();

		// Materials
		this.normalMaterial.dispose();
		this.blurMaterial.dispose();
		this.copyMaterial.dispose();
		this.ssaoMaterial.dispose();
		this.noiseTexture.dispose();
	}

	/**
	 * Set resolution of this render pass.
	 * 
	 * @method setSize
	 * @param {number} width
	 * @param {number} height
	 */
	setSize(width, height)
	{
		this.ssaoMaterial.uniforms["resolution"].value.set(width, height);
		this.blurMaterial.uniforms["resolution"].value.set(width, height);

		this.normalRenderTarget.setSize(width, height);
		this.ssaoRenderTarget.setSize(width, height);
		this.blurRenderTarget.setSize(width, height);
	}

	/**
	 * Serialize pass to json.
	 *
	 * @method toJSON
	 * @param {Object} meta Metadata object.
	 */
	toJSON(meta)
	{
		var data = Pass.prototype.toJSON.call(this, meta);
	
		data.kernelSize = this.kernelSize;
		data.kernelRadius = this.kernelRadius;
		data.minDistance = this.minDistance;
		data.maxDistance = this.maxDistance;

		return data;
	}
}


export {SSAONOHPass};
