/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./core/three/core/BufferAttribute.js":
/*!********************************************!*\
  !*** ./core/three/core/BufferAttribute.js ***!
  \********************************************/
/***/ ((__unused_webpack_module, __unused_webpack_exports, __webpack_require__) => {

/* provided dependency */ var THREE = __webpack_require__(/*! three */ "../node_modules/three/build/three.module.js");
THREE.BufferAttribute.prototype.toJSON = function()
{
	return {
		type: "BufferAttribute",
		typedArray: {
			type: this.array.constructor.name,
			array: Array.prototype.slice.call(this.array)
		},
		itemSize: this.itemSize,
		normalized: this.normalized
	};
};


/***/ }),

/***/ "./core/three/core/InterleavedBuffer.js":
/*!**********************************************!*\
  !*** ./core/three/core/InterleavedBuffer.js ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __unused_webpack_exports, __webpack_require__) => {

/* provided dependency */ var THREE = __webpack_require__(/*! three */ "../node_modules/three/build/three.module.js");
THREE.InterleavedBuffer.prototype.toJSON = function()
{
	return {
		typedArray: {
			type: this.array.constructor.name,
			array: Array.prototype.slice.call(this.array)
		},
		stride: this.stride,
		count: this.count,
		usage: this.usage
	};
};


/***/ }),

/***/ "./core/three/core/InterleavedBufferAttribute.js":
/*!*******************************************************!*\
  !*** ./core/three/core/InterleavedBufferAttribute.js ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, __unused_webpack_exports, __webpack_require__) => {

/* provided dependency */ var THREE = __webpack_require__(/*! three */ "../node_modules/three/build/three.module.js");
THREE.InterleavedBufferAttribute.prototype.toJSON = function()
{
	return {
		type: "InterleavedBufferAttribute",
		data: this.data.toJSON(),
		itemSize: this.itemSize,
		offset: this.offset,
		normalized: this.normalized
	};
};


/***/ }),

/***/ "./editor/utils/GeometryData.js":
/*!**************************************!*\
  !*** ./editor/utils/GeometryData.js ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "GeometryData": () => (/* binding */ GeometryData)
/* harmony export */ });
/* harmony import */ var three__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! three */ "../node_modules/three/build/three.core.js");


/**
 * Copies geometry descriptors across worker boundaries without JSON number arrays.
 *
 * @class GeometryData
 * @static
 */
function GeometryData() {}

/**
 * Describe geometry buffers without detaching or modifying the source.
 *
 * @method serialize
 * @static
 * @param {BufferGeometry} geometry Source geometry.
 * @return {Object} Structured-cloneable geometry data.
 */
GeometryData.serialize = function(geometry)
{
	var data = {
		uuid: geometry.uuid,
		name: geometry.name,
		type: geometry.parameters !== undefined && geometry._transformed === true ? "BufferGeometry" : geometry.type,
		userData: geometry.userData,
		attributes: {},
		morphAttributes: {},
		morphTargetsRelative: geometry.morphTargetsRelative,
		index: geometry.index === null ? null : geometry.index.array,
		groups: geometry.groups,
		drawRange: geometry.drawRange,
		boundingSphere: geometry.boundingSphere === null ? null : {center: geometry.boundingSphere.center.toArray(), radius: geometry.boundingSphere.radius}
	};
	for (var name in geometry.attributes)
	{
		data.attributes[name] = GeometryData.serializeAttribute(geometry.attributes[name]);
	}
	for (var name in geometry.morphAttributes)
	{
		data.morphAttributes[name] = geometry.morphAttributes[name].map(GeometryData.serializeAttribute);
	}
	return data;
};

/**
 * Describe a regular, instanced or interleaved attribute without expanding its buffer.
 *
 * @method serializeAttribute
 * @param {BufferAttribute} attribute Source attribute.
 * @return {Object} Attribute descriptor.
 */
GeometryData.serializeAttribute = function(attribute)
{
	return {
		array: attribute.array,
		itemSize: attribute.itemSize,
		normalized: attribute.normalized,
		float16: attribute.isFloat16BufferAttribute === true,
		instanced: attribute.isInstancedBufferAttribute === true,
		meshPerAttribute: attribute.meshPerAttribute,
		usage: attribute.isInterleavedBufferAttribute ? attribute.data.usage : attribute.usage,
		stride: attribute.isInterleavedBufferAttribute ? attribute.data.stride : 0,
		offset: attribute.isInterleavedBufferAttribute ? attribute.offset : 0
	};
};

/**
 * Reconstruct an attribute owned by the receiving thread.
 *
 * @method deserializeAttribute
 * @param {Object} source Attribute descriptor.
 * @return {BufferAttribute} Reconstructed attribute.
 */
GeometryData.deserializeAttribute = function(source)
{
	if (source.stride > 0)
	{
		var buffer = new three__WEBPACK_IMPORTED_MODULE_0__.InterleavedBuffer(source.array, source.stride);
		buffer.setUsage(source.usage);
		return new three__WEBPACK_IMPORTED_MODULE_0__.InterleavedBufferAttribute(buffer, source.itemSize, source.offset, source.normalized);
	}
	if (source.float16)
	{
		return new three__WEBPACK_IMPORTED_MODULE_0__.Float16BufferAttribute(source.array, source.itemSize, source.normalized);
	}
	if (source.instanced)
	{
		return new three__WEBPACK_IMPORTED_MODULE_0__.InstancedBufferAttribute(source.array, source.itemSize, source.normalized, source.meshPerAttribute);
	}
	return new three__WEBPACK_IMPORTED_MODULE_0__.BufferAttribute(source.array, source.itemSize, source.normalized);
};

/**
 * Reconstruct geometry owned by the receiving thread.
 *
 * @method deserialize
 * @static
 * @param {Object} data Geometry buffer descriptors.
 * @return {BufferGeometry} Reconstructed geometry.
 */
GeometryData.deserialize = function(data)
{
	var geometry = new three__WEBPACK_IMPORTED_MODULE_0__.BufferGeometry();
	geometry.uuid = data.uuid;
	geometry.name = data.name;
	geometry.type = data.type;
	geometry.userData = data.userData;
	for (var name in data.attributes)
	{
		geometry.setAttribute(name, GeometryData.deserializeAttribute(data.attributes[name]));
	}
	for (var name in data.morphAttributes)
	{
		geometry.morphAttributes[name] = data.morphAttributes[name].map(GeometryData.deserializeAttribute);
	}
	geometry.morphTargetsRelative = data.morphTargetsRelative;
	if (data.index !== null)
	{
		geometry.setIndex(new three__WEBPACK_IMPORTED_MODULE_0__.BufferAttribute(data.index, 1));
	}
	geometry.groups = data.groups;
	geometry.setDrawRange(data.drawRange.start, data.drawRange.count);
	if (data.boundingSphere !== null)
	{
		geometry.boundingSphere = new three__WEBPACK_IMPORTED_MODULE_0__.Sphere(new three__WEBPACK_IMPORTED_MODULE_0__.Vector3().fromArray(data.boundingSphere.center), data.boundingSphere.radius);
	}
	return geometry;
};




/***/ }),

/***/ "./editor/utils/workers/EditorWorker.js":
/*!**********************************************!*\
  !*** ./editor/utils/workers/EditorWorker.js ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _as_com_pson__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @as-com/pson */ "../node_modules/@as-com/pson/dist/PSON.js");
/* harmony import */ var jszip__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! jszip */ "../node_modules/jszip/dist/jszip.min.js");
/* harmony import */ var jszip__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(jszip__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var three__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! three */ "../node_modules/three/build/three.core.js");
/* harmony import */ var three_bvh_csg__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! three-bvh-csg */ "../node_modules/three-bvh-csg/src/core/Brush.js");
/* harmony import */ var three_bvh_csg__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! three-bvh-csg */ "../node_modules/three-bvh-csg/src/core/Evaluator.js");
/* harmony import */ var three_examples_jsm_modifiers_SimplifyModifier_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! three/examples/jsm/modifiers/SimplifyModifier.js */ "../node_modules/three/examples/jsm/modifiers/SimplifyModifier.js");
/* harmony import */ var _GeometryData_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../GeometryData.js */ "./editor/utils/GeometryData.js");
/* harmony import */ var _core_three_core_BufferAttribute_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../core/three/core/BufferAttribute.js */ "./core/three/core/BufferAttribute.js");
/* harmony import */ var _core_three_core_BufferAttribute_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_core_three_core_BufferAttribute_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _core_three_core_InterleavedBuffer_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../core/three/core/InterleavedBuffer.js */ "./core/three/core/InterleavedBuffer.js");
/* harmony import */ var _core_three_core_InterleavedBuffer_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_core_three_core_InterleavedBuffer_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _core_three_core_InterleavedBufferAttribute_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../../core/three/core/InterleavedBufferAttribute.js */ "./core/three/core/InterleavedBufferAttribute.js");
/* harmony import */ var _core_three_core_InterleavedBufferAttribute_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_core_three_core_InterleavedBufferAttribute_js__WEBPACK_IMPORTED_MODULE_5__);










// Match the browser Buffer compatibility used by the editor's PSON encoder.
self.Buffer = self.ArrayBuffer;

/**
 * Bake a transform while preserving outward triangle winding.
 *
 * @method applyMatrix
 * @param {BufferGeometry} geometry Indexed geometry to transform.
 * @param {Matrix4} matrix Transform to bake.
 */
function applyMatrix(geometry, matrix)
{
	geometry.applyMatrix4(matrix);
	if (matrix.determinant() < 0)
	{
		var indices = geometry.index.array;
		for (var i = 0; i < indices.length; i += 3)
		{
			var index = indices[i];
			indices[i] = indices[i + 2];
			indices[i + 2] = index;
		}
	}
}

/**
 * Prepare compatible CSG attributes in world space.
 *
 * @method createBrush
 * @param {Object} data Source geometry and world matrix.
 * @return {Brush} Brush owning its geometry and CSG caches.
 */
function createBrush(data)
{
	var source = _GeometryData_js__WEBPACK_IMPORTED_MODULE_2__.GeometryData.deserialize(data.geometry);
	var geometry = new three__WEBPACK_IMPORTED_MODULE_6__.BufferGeometry();
	for (var name of ["position", "normal", "uv"])
	{
		var attribute = source.getAttribute(name);
		if (attribute !== undefined)
		{
			var copy = new three__WEBPACK_IMPORTED_MODULE_6__.Float32BufferAttribute(attribute.count * attribute.itemSize, attribute.itemSize);
			for (var i = 0; i < attribute.count; i++)
			{
				for (var j = 0; j < attribute.itemSize; j++)
				{
					copy.setComponent(i, j, attribute.getComponent(i, j));
				}
			}
			geometry.setAttribute(name, copy);
		}
	}
	if (source.index !== null)
	{
		geometry.setIndex(source.index.clone());
	}
	else
	{
		var indices = new Uint32Array(geometry.getAttribute("position").count);
		for (var i = 0; i < indices.length; i++)
		{
			indices[i] = i;
		}
		geometry.setIndex(new three__WEBPACK_IMPORTED_MODULE_6__.BufferAttribute(indices, 1));
	}
	geometry.setDrawRange(source.drawRange.start, source.drawRange.count);
	if (!geometry.hasAttribute("normal"))
	{
		geometry.computeVertexNormals();
	}
	if (!geometry.hasAttribute("uv"))
	{
		geometry.setAttribute("uv", new three__WEBPACK_IMPORTED_MODULE_6__.Float32BufferAttribute(geometry.getAttribute("position").count * 2, 2));
	}
	applyMatrix(geometry, new three__WEBPACK_IMPORTED_MODULE_6__.Matrix4().fromArray(data.matrix));
	var brush = new three_bvh_csg__WEBPACK_IMPORTED_MODULE_7__.Brush(geometry);
	brush.updateMatrixWorld(true);
	return brush;
}

/**
 * Evaluate a CSG operation and return only active triangles in scene space.
 *
 * @method evaluateCSG
 * @param {Object} data Operands, operation and destination scene matrix.
 * @return {BufferGeometry} Result geometry.
 */
function evaluateCSG(data)
{
	var a = createBrush(data.a);
	var b = createBrush(data.b);
	try
	{
		var evaluator = new three_bvh_csg__WEBPACK_IMPORTED_MODULE_8__.Evaluator();
		evaluator.useGroups = false;
		var result = evaluator.evaluate(a, b, data.operation);
		var geometry = result.geometry;
		var start = geometry.drawRange.start;
		var count = geometry.drawRange.count;
		geometry.setIndex(new three__WEBPACK_IMPORTED_MODULE_6__.BufferAttribute(geometry.index.array.slice(start, start + count), 1));
		geometry.setDrawRange(0, Infinity);
		geometry.clearGroups();
		applyMatrix(geometry, new three__WEBPACK_IMPORTED_MODULE_6__.Matrix4().fromArray(data.sceneMatrix).invert().multiply(result.matrixWorld));
		return geometry;
	}
	finally
	{
		a.disposeCacheData();
		b.disposeCacheData();
		a.geometry.dispose();
		b.geometry.dispose();
	}
}

/**
 * Expand deferred mesh buffers using the same geometry serializers as the runtime.
 *
 * @method prepareJSON
 * @param {Object} json Worker-ready project or resource data.
 * @return {Object} Data in the existing NSP format.
 */
function prepareJSON(json)
{
	if (json.workerGeometry !== undefined)
	{
		var data = _GeometryData_js__WEBPACK_IMPORTED_MODULE_2__.GeometryData.deserialize(json.workerGeometry).toJSON();
		delete data.metadata;
		return data;
	}
	if (json.geometries !== undefined)
	{
		json.geometries = json.geometries.map(prepareJSON);
	}
	return json;
}

/**
 * Process one background request, allowing modifiers to return promises.
 *
 * @method processTask
 * @param {Object} data Task input.
 * @return {ArrayBuffer|BufferGeometry|Promise} Task result.
 */
function processTask(data)
{
	if (data.type === "zip")
	{
		var zip = new (jszip__WEBPACK_IMPORTED_MODULE_1___default())();
		for (var name in data.files)
		{
			zip.file(name, data.files[name]);
		}
		zip.file("app.nsp", new _as_com_pson__WEBPACK_IMPORTED_MODULE_0__.StaticPair().toArrayBuffer(prepareJSON(data.json)));
		return zip.generateAsync({type: "arraybuffer"});
	}
	if (data.type === "encode")
	{
		return new _as_com_pson__WEBPACK_IMPORTED_MODULE_0__.StaticPair().toArrayBuffer(prepareJSON(data.json));
	}
	if (data.type === "csg")
	{
		return evaluateCSG(data);
	}
	if (data.type === "simplify")
	{
		return new three_examples_jsm_modifiers_SimplifyModifier_js__WEBPACK_IMPORTED_MODULE_9__.SimplifyModifier().modify(_GeometryData_js__WEBPACK_IMPORTED_MODULE_2__.GeometryData.deserialize(data.geometry), data.count);
	}
	throw new Error("Unknown background operation: " + data.type);
}

self.onmessage = function(event)
{
	Promise.resolve().then(function()
	{
		return processTask(event.data);
	}).then(function(result)
	{
		if (result instanceof ArrayBuffer)
		{
			self.postMessage({result: result}, [result]);
			return;
		}

		var data = _GeometryData_js__WEBPACK_IMPORTED_MODULE_2__.GeometryData.serialize(result);
		var buffers = new Set();
		if (data.index !== null)
		{
			buffers.add(data.index.buffer);
		}
		for (var name in data.attributes)
		{
			buffers.add(data.attributes[name].array.buffer);
		}
		self.postMessage({result: data}, Array.from(buffers));
	}).catch(function(error)
	{
		self.postMessage({error: error.message});
	});
};


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/******/ 	// the startup function
/******/ 	__webpack_require__.x = () => {
/******/ 		// Load entry module and return exports
/******/ 		// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 		var __webpack_exports__ = __webpack_require__.O(undefined, ["vendors-node_modules_as-com_pson_dist_PSON_js-node_modules_jszip_dist_jszip_min_js-node_modul-895187"], () => (__webpack_require__("./editor/utils/workers/EditorWorker.js")))
/******/ 		__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 		return __webpack_exports__;
/******/ 	};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/ensure chunk */
/******/ 	(() => {
/******/ 		__webpack_require__.f = {};
/******/ 		// This file contains only the entry chunk.
/******/ 		// The chunk loading function for additional chunks
/******/ 		__webpack_require__.e = (chunkId) => {
/******/ 			return Promise.all(Object.keys(__webpack_require__.f).reduce((promises, key) => {
/******/ 				__webpack_require__.f[key](chunkId, promises);
/******/ 				return promises;
/******/ 			}, []));
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/get javascript chunk filename */
/******/ 	(() => {
/******/ 		// This function allow to reference async chunks and sibling chunks for the entrypoint
/******/ 		__webpack_require__.u = (chunkId) => {
/******/ 			// return url for filenames based on template
/******/ 			return "" + chunkId + ".bundle.js";
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	(() => {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/publicPath */
/******/ 	(() => {
/******/ 		var scriptUrl;
/******/ 		if (__webpack_require__.g.importScripts) scriptUrl = __webpack_require__.g.location + "";
/******/ 		var document = __webpack_require__.g.document;
/******/ 		if (!scriptUrl && document) {
/******/ 			if (document.currentScript)
/******/ 				scriptUrl = document.currentScript.src;
/******/ 			if (!scriptUrl) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				if(scripts.length) scriptUrl = scripts[scripts.length - 1].src
/******/ 			}
/******/ 		}
/******/ 		// When supporting browsers where an automatic publicPath is not supported you must specify an output.publicPath manually via configuration
/******/ 		// or pass an empty string ("") and set the __webpack_public_path__ variable from your code to use your own logic.
/******/ 		if (!scriptUrl) throw new Error("Automatic publicPath is not supported in this browser");
/******/ 		scriptUrl = scriptUrl.replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/[^\/]+$/, "/");
/******/ 		__webpack_require__.p = scriptUrl;
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/importScripts chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded chunks
/******/ 		// "1" means "already loaded"
/******/ 		var installedChunks = {
/******/ 			"editor_utils_workers_EditorWorker_js": 1
/******/ 		};
/******/ 		
/******/ 		// importScripts chunk loading
/******/ 		var installChunk = (data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			for(var moduleId in moreModules) {
/******/ 				if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 					__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 				}
/******/ 			}
/******/ 			if(runtime) runtime(__webpack_require__);
/******/ 			while(chunkIds.length)
/******/ 				installedChunks[chunkIds.pop()] = 1;
/******/ 			parentChunkLoadingFunction(data);
/******/ 		};
/******/ 		__webpack_require__.f.i = (chunkId, promises) => {
/******/ 			// "1" is the signal for "already loaded"
/******/ 			if(!installedChunks[chunkId]) {
/******/ 				if(true) { // all chunks have JS
/******/ 					importScripts(__webpack_require__.p + __webpack_require__.u(chunkId));
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunk"] = self["webpackChunk"] || [];
/******/ 		var parentChunkLoadingFunction = chunkLoadingGlobal.push.bind(chunkLoadingGlobal);
/******/ 		chunkLoadingGlobal.push = installChunk;
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/startup chunk dependencies */
/******/ 	(() => {
/******/ 		var next = __webpack_require__.x;
/******/ 		__webpack_require__.x = () => {
/******/ 			return __webpack_require__.e("vendors-node_modules_as-com_pson_dist_PSON_js-node_modules_jszip_dist_jszip_min_js-node_modul-895187").then(next);
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// run startup
/******/ 	var __webpack_exports__ = __webpack_require__.x();
/******/ 	
/******/ })()
;
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZWRpdG9yX3V0aWxzX3dvcmtlcnNfRWRpdG9yV29ya2VyX2pzLmJ1bmRsZS5qcyIsIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7O0FBQUEsS0FBSztBQUNMO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLEdBQUc7QUFDSDtBQUNBO0FBQ0E7QUFDQTs7Ozs7Ozs7Ozs7O0FDWEEsS0FBSztBQUNMO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSxHQUFHO0FBQ0g7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7Ozs7Ozs7Ozs7O0FDWEEsS0FBSztBQUNMO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7Ozs7Ozs7Ozs7Ozs7Ozs7QUNUd0s7O0FBRXhLO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSxXQUFXLGdCQUFnQjtBQUMzQixZQUFZLFFBQVE7QUFDcEI7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLGdCQUFnQjtBQUNoQixxQkFBcUI7QUFDckI7QUFDQTtBQUNBO0FBQ0E7QUFDQSw2REFBNkQ7QUFDN0Q7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLFdBQVcsaUJBQWlCO0FBQzVCLFlBQVksUUFBUTtBQUNwQjtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQSxXQUFXLFFBQVE7QUFDbkIsWUFBWSxpQkFBaUI7QUFDN0I7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLG1CQUFtQixvREFBaUI7QUFDcEM7QUFDQSxhQUFhLDZEQUEwQjtBQUN2QztBQUNBO0FBQ0E7QUFDQSxhQUFhLHlEQUFzQjtBQUNuQztBQUNBO0FBQ0E7QUFDQSxhQUFhLDJEQUF3QjtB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QUNBO1dBQ0E7V0FDQTtXQUNBO1dBQ0E7V0FDQSxhQUFhO1dBQ2I7V0FDQTtXQUNBO1dBQ0E7O1dBRUE7V0FDQTtXQUNBOztXQUVBOztXQUVBLGtCOzs7OztXQ3BDQTtXQUNBO1dBQ0E7V0FDQSxFOzs7OztVRUhBO1VBQ0EiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8vLi9jb3JlL3RocmVlL2NvcmUvQnVmZmVyQXR0cmlidXRlLmpzIiwid2VicGFjazovLy8uL2NvcmUvdGhyZWUvY29yZS9JbnRlcmxlYXZlZEJ1ZmZlci5qcyIsIndlYnBhY2s6Ly8vLi9jb3JlL3RocmVlL2NvcmUvSW50ZXJsZWF2ZWRCdWZmZXJBdHRyaWJ1dGUuanMiLCJ3ZWJwYWNrOi8vLy4vZWRpdG9yL3V0aWxzL0dlb21ldHJ5RGF0YS5qcyIsIndlYnBhY2s6Ly8vLi9lZGl0b3IvdXRpbHMvd29ya2Vycy9FZGl0b3JXb3JrZXIuanMiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svYm9vdHN0cmFwIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvY2h1bmsgbG9hZGVkIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvY29tcGF0IGdldCBkZWZhdWx0IGV4cG9ydCIsIndlYnBhY2s6Ly8vd2VicGFjay9ydW50aW1lL2RlZmluZSBwcm9wZXJ0eSBnZXR0ZXJzIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvZW5zdXJlIGNodW5rIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvZ2V0IGphdmFzY3JpcHQgY2h1bmsgZmlsZW5hbWUiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svcnVudGltZS9nbG9iYWwiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svcnVudGltZS9oYXNPd25Qcm9wZXJ0eSBzaG9ydGhhbmQiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svcnVudGltZS9tYWtlIG5hbWVzcGFjZSBvYmplY3QiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svcnVudGltZS9wdWJsaWNQYXRoIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvaW1wb3J0U2NyaXB0cyBjaHVuayBsb2FkaW5nIiwid2VicGFjazovLy93ZWJwYWNrL3J1bnRpbWUvc3RhcnR1cCBjaHVuayBkZXBlbmRlbmNpZXMiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svYmVmb3JlLXN0YXJ0dXAiLCJ3ZWJwYWNrOi8vL3dlYnBhY2svc3RhcnR1cCIsIndlYnBhY2s6Ly8vd2VicGFjay9hZnRlci1zdGFydHVwIl0sInNvdXJjZXNDb250ZW50IjpbIlRIUkVFLkJ1ZmZlckF0dHJpYnV0ZS5wcm90b3R5cGUudG9KU09OID0gZnVuY3Rpb24oKVxyXG57XHJcblx0cmV0dXJuIHtcclxuXHRcdHR5cGU6IFwiQnVmZmVyQXR0cmlidXRlXCIsXHJcblx0XHR0eXBlZEFycmF5OiB7XHJcblx0XHRcdHR5cGU6IHRoaXMuYXJyYXkuY29uc3RydWN0b3IubmFtZSxcclxuXHRcdFx0YXJyYXk6IEFycmF5LnByb3RvdHlwZS5zbGljZS5jYWxsKHRoaXMuYXJyYXkpXHJcblx0XHR9LFxyXG5cdFx0aXRlbVNpemU6IHRoaXMuaXRlbVNpemUsXHJcblx0XHRub3JtYWxpemVkOiB0aGlzLm5vcm1hbGl6ZWRcclxuXHR9O1xyXG59O1xyXG4iLCJUSFJFRS5JbnRlcmxlYXZlZEJ1ZmZlci5wcm90b3R5cGUudG9KU09OID0gZnVuY3Rpb24oKVxyXG57XHJcblx0cmV0dXJuIHtcclxuXHRcdHR5cGVkQXJyYXk6IHtcclxuXHRcdFx0dHlwZTogdGhpcy5hcnJheS5jb25zdHJ1Y3Rvci5uYW1lLFxyXG5cdFx0XHRhcnJheTogQXJyYXkucHJvdG90eXBlLnNsaWNlLmNhbGwodGhpcy5hcnJheSlcclxuXHRcdH0sXHJcblx0XHRzdHJpZGU6IHRoaXMuc3RyaWRlLFxyXG5cdFx0Y291bnQ6IHRoaXMuY291bnQsXHJcblx0XHR1c2FnZTogdGhpcy51c2FnZVxyXG5cdH07XHJcbn07XHJcbiIsIlRIUkVFLkludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlLnByb3RvdHlwZS50b0pTT04gPSBmdW5jdGlvbigpXHJcbntcclxuXHRyZXR1cm4ge1xyXG5cdFx0dHlwZTogXCJJbnRlcmxlYXZlZEJ1ZmZlckF0dHJpYnV0ZVwiLFxyXG5cdFx0ZGF0YTogdGhpcy5kYXRhLnRvSlNPTigpLFxyXG5cdFx0aXRlbVNpemU6IHRoaXMuaXRlbVNpemUsXHJcblx0XHRvZmZzZXQ6IHRoaXMub2Zmc2V0LFxyXG5cdFx0bm9ybWFsaXplZDogdGhpcy5ub3JtYWxpemVkXHJcblx0fTtcclxufTtcclxuIiwiaW1wb3J0IHtCdWZmZXJHZW9tZXRyeSwgQnVmZmVyQXR0cmlidXRlLCBGbG9hdDE2QnVmZmVyQXR0cmlidXRlLCBJbnN0YW5jZWRCdWZmZXJBdHRyaWJ1dGUsIEludGVybGVhdmVkQnVmZmVyLCBJbnRlcmxlYXZlZEJ1ZmZlckF0dHJpYnV0ZSwgU3BoZXJlLCBWZWN0b3IzfSBmcm9tIFwidGhyZWVcIjtcblxuLyoqXG4gKiBDb3BpZXMgZ2VvbWV0cnkgZGVzY3JpcHRvcnMgYWNyb3NzIHdvcmtlciBib3VuZGFyaWVzIHdpdGhvdXQgSlNPTiBudW1iZXIgYXJyYXlzLlxuICpcbiAqIEBjbGFzcyBHZW9tZXRyeURhdGFcbiAqIEBzdGF0aWNcbiAqL1xuZnVuY3Rpb24gR2VvbWV0cnlEYXRhKCkge31cblxuLyoqXG4gKiBEZXNjcmliZSBnZW9tZXRyeSBidWZmZXJzIHdpdGhvdXQgZGV0YWNoaW5nIG9yIG1vZGlmeWluZyB0aGUgc291cmNlLlxuICpcbiAqIEBtZXRob2Qgc2VyaWFsaXplXG4gKiBAc3RhdGljXG4gKiBAcGFyYW0ge0J1ZmZlckdlb21ldHJ5fSBnZW9tZXRyeSBTb3VyY2UgZ2VvbWV0cnkuXG4gKiBAcmV0dXJuIHtPYmplY3R9IFN0cnVjdHVyZWQtY2xvbmVhYmxlIGdlb21ldHJ5IGRhdGEuXG4gKi9cbkdlb21ldHJ5RGF0YS5zZXJpYWxpemUgPSBmdW5jdGlvbihnZW9tZXRyeSlcbntcblx0dmFyIGRhdGEgPSB7XG5cdFx0dXVpZDogZ2VvbWV0cnkudXVpZCxcblx0XHRuYW1lOiBnZW9tZXRyeS5uYW1lLFxuXHRcdHR5cGU6IGdlb21ldHJ5LnBhcmFtZXRlcnMgIT09IHVuZGVmaW5lZCAmJiBnZW9tZXRyeS5fdHJhbnNmb3JtZWQgPT09IHRydWUgPyBcIkJ1ZmZlckdlb21ldHJ5XCIgOiBnZW9tZXRyeS50eXBlLFxuXHRcdHVzZXJEYXRhOiBnZW9tZXRyeS51c2VyRGF0YSxcblx0XHRhdHRyaWJ1dGVzOiB7fSxcblx0XHRtb3JwaEF0dHJpYnV0ZXM6IHt9LFxuXHRcdG1vcnBoVGFyZ2V0c1JlbGF0aXZlOiBnZW9tZXRyeS5tb3JwaFRhcmdldHNSZWxhdGl2ZSxcblx0XHRpbmRleDogZ2VvbWV0cnkuaW5kZXggPT09IG51bGwgPyBudWxsIDogZ2VvbWV0cnkuaW5kZXguYXJyYXksXG5cdFx0Z3JvdXBzOiBnZW9tZXRyeS5ncm91cHMsXG5cdFx0ZHJhd1JhbmdlOiBnZW9tZXRyeS5kcmF3UmFuZ2UsXG5cdFx0Ym91bmRpbmdTcGhlcmU6IGdlb21ldHJ5LmJvdW5kaW5nU3BoZXJlID09PSBudWxsID8gbnVsbCA6IHtjZW50ZXI6IGdlb21ldHJ5LmJvdW5kaW5nU3BoZXJlLmNlbnRlci50b0FycmF5KCksIHJhZGl1czogZ2VvbWV0cnkuYm91bmRpbmdTcGhlcmUucmFkaXVzfVxuXHR9O1xuXHRmb3IgKHZhciBuYW1lIGluIGdlb21ldHJ5LmF0dHJpYnV0ZXMpXG5cdHtcblx0XHRkYXRhLmF0dHJpYnV0ZXNbbmFtZV0gPSBHZW9tZXRyeURhdGEuc2VyaWFsaXplQXR0cmlidXRlKGdlb21ldHJ5LmF0dHJpYnV0ZXNbbmFtZV0pO1xuXHR9XG5cdGZvciAodmFyIG5hbWUgaW4gZ2VvbWV0cnkubW9ycGhBdHRyaWJ1dGVzKVxuXHR7XG5cdFx0ZGF0YS5tb3JwaEF0dHJpYnV0ZXNbbmFtZV0gPSBnZW9tZXRyeS5tb3JwaEF0dHJpYnV0ZXNbbmFtZV0ubWFwKEdlb21ldHJ5RGF0YS5zZXJpYWxpemVBdHRyaWJ1dGUpO1xuXHR9XG5cdHJldHVybiBkYXRhO1xufTtcblxuLyoqXG4gKiBEZXNjcmliZSBhIHJlZ3VsYXIsIGluc3RhbmNlZCBvciBpbnRlcmxlYXZlZCBhdHRyaWJ1dGUgd2l0aG91dCBleHBhbmRpbmcgaXRzIGJ1ZmZlci5cbiAqXG4gKiBAbWV0aG9kIHNlcmlhbGl6ZUF0dHJpYnV0ZVxuICogQHBhcmFtIHtCdWZmZXJBdHRyaWJ1dGV9IGF0dHJpYnV0ZSBTb3VyY2UgYXR0cmlidXRlLlxuICogQHJldHVybiB7T2JqZWN0fSBBdHRyaWJ1dGUgZGVzY3JpcHRvci5cbiAqL1xuR2VvbWV0cnlEYXRhLnNlcmlhbGl6ZUF0dHJpYnV0ZSA9IGZ1bmN0aW9uKGF0dHJpYnV0ZSlcbntcblx0cmV0dXJuIHtcblx0XHRhcnJheTogYXR0cmlidXRlLmFycmF5LFxuXHRcdGl0ZW1TaXplOiBhdHRyaWJ1dGUuaXRlbVNpemUsXG5cdFx0bm9ybWFsaXplZDogYXR0cmlidXRlLm5vcm1hbGl6ZWQsXG5cdFx0ZmxvYXQxNjogYXR0cmlidXRlLmlzRmxvYXQxNkJ1ZmZlckF0dHJpYnV0ZSA9PT0gdHJ1ZSxcblx0XHRpbnN0YW5jZWQ6IGF0dHJpYnV0ZS5pc0luc3RhbmNlZEJ1ZmZlckF0dHJpYnV0ZSA9PT0gdHJ1ZSxcblx0XHRtZXNoUGVyQXR0cmlidXRlOiBhdHRyaWJ1dGUubWVzaFBlckF0dHJpYnV0ZSxcblx0XHR1c2FnZTogYXR0cmlidXRlLmlzSW50ZXJsZWF2ZWRCdWZmZXJBdHRyaWJ1dGUgPyBhdHRyaWJ1dGUuZGF0YS51c2FnZSA6IGF0dHJpYnV0ZS51c2FnZSxcblx0XHRzdHJpZGU6IGF0dHJpYnV0ZS5pc0ludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlID8gYXR0cmlidXRlLmRhdGEuc3RyaWRlIDogMCxcblx0XHRvZmZzZXQ6IGF0dHJpYnV0ZS5pc0ludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlID8gYXR0cmlidXRlLm9mZnNldCA6IDBcblx0fTtcbn07XG5cbi8qKlxuICogUmVjb25zdHJ1Y3QgYW4gYXR0cmlidXRlIG93bmVkIGJ5IHRoZSByZWNlaXZpbmcgdGhyZWFkLlxuICpcbiAqIEBtZXRob2QgZGVzZXJpYWxpemVBdHRyaWJ1dGVcbiAqIEBwYXJhbSB7T2JqZWN0fSBzb3VyY2UgQXR0cmlidXRlIGRlc2NyaXB0b3IuXG4gKiBAcmV0dXJuIHtCdWZmZXJBdHRyaWJ1dGV9IFJlY29uc3RydWN0ZWQgYXR0cmlidXRlLlxuICovXG5HZW9tZXRyeURhdGEuZGVzZXJpYWxpemVBdHRyaWJ1dGUgPSBmdW5jdGlvbihzb3VyY2UpXG57XG5cdGlmIChzb3VyY2Uuc3RyaWRlID4gMClcblx0e1xuXHRcdHZhciBidWZmZXIgPSBuZXcgSW50ZXJsZWF2ZWRCdWZmZXIoc291cmNlLmFycmF5LCBzb3VyY2Uuc3RyaWRlKTtcblx0XHRidWZmZXIuc2V0VXNhZ2Uoc291cmNlLnVzYWdlKTtcblx0XHRyZXR1cm4gbmV3IEludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlKGJ1ZmZlciwgc291cmNlLml0ZW1TaXplLCBzb3VyY2Uub2Zmc2V0LCBzb3VyY2Uubm9ybWFsaXplZCk7XG5cdH1cblx0aWYgKHNvdXJjZS5mbG9hdDE2KVxuXHR7XG5cdFx0cmV0dXJuIG5ldyBGbG9hdDE2QnVmZmVyQXR0cmlidXRlKHNvdXJjZS5hcnJheSwgc291cmNlLml0ZW1TaXplLCBzb3VyY2Uubm9ybWFsaXplZCk7XG5cdH1cblx0aWYgKHNvdXJjZS5pbnN0YW5jZWQpXG5cdHtcblx0XHRyZXR1cm4gbmV3IEluc3RhbmNlZEJ1ZmZlckF0dHJpYnV0ZShzb3VyY2UuYXJyYXksIHNvdXJjZS5pdGVtU2l6ZSwgc291cmNlLm5vcm1hbGl6ZWQsIHNvdXJjZS5tZXNoUGVyQXR0cmlidXRlKTtcblx0fVxuXHRyZXR1cm4gbmV3IEJ1ZmZlckF0dHJpYnV0ZShzb3VyY2UuYXJyYXksIHNvdXJjZS5pdGVtU2l6ZSwgc291cmNlLm5vcm1hbGl6ZWQpO1xufTtcblxuLyoqXG4gKiBSZWNvbnN0cnVjdCBnZW9tZXRyeSBvd25lZCBieSB0aGUgcmVjZWl2aW5nIHRocmVhZC5cbiAqXG4gKiBAbWV0aG9kIGRlc2VyaWFsaXplXG4gKiBAc3RhdGljXG4gKiBAcGFyYW0ge09iamVjdH0gZGF0YSBHZW9tZXRyeSBidWZmZXIgZGVzY3JpcHRvcnMuXG4gKiBAcmV0dXJuIHtCdWZmZXJHZW9tZXRyeX0gUmVjb25zdHJ1Y3RlZCBnZW9tZXRyeS5cbiAqL1xuR2VvbWV0cnlEYXRhLmRlc2VyaWFsaXplID0gZnVuY3Rpb24oZGF0YSlcbntcblx0dmFyIGdlb21ldHJ5ID0gbmV3IEJ1ZmZlckdlb21ldHJ5KCk7XG5cdGdlb21ldHJ5LnV1aWQgPSBkYXRhLnV1aWQ7XG5cdGdlb21ldHJ5Lm5hbWUgPSBkYXRhLm5hbWU7XG5cdGdlb21ldHJ5LnR5cGUgPSBkYXRhLnR5cGU7XG5cdGdlb21ldHJ5LnVzZXJEYXRhID0gZGF0YS51c2VyRGF0YTtcblx0Zm9yICh2YXIgbmFtZSBpbiBkYXRhLmF0dHJpYnV0ZXMpXG5cdHtcblx0XHRnZW9tZXRyeS5zZXRBdHRyaWJ1dGUobmFtZSwgR2VvbWV0cnlEYXRhLmRlc2VyaWFsaXplQXR0cmlidXRlKGRhdGEuYXR0cmlidXRlc1tuYW1lXSkpO1xuXHR9XG5cdGZvciAodmFyIG5hbWUgaW4gZGF0YS5tb3JwaEF0dHJpYnV0ZXMpXG5cdHtcblx0XHRnZW9tZXRyeS5tb3JwaEF0dHJpYnV0ZXNbbmFtZV0gPSBkYXRhLm1vcnBoQXR0cmlidXRlc1tuYW1lXS5tYXAoR2VvbWV0cnlEYXRhLmRlc2VyaWFsaXplQXR0cmlidXRlKTtcblx0fVxuXHRnZW9tZXRyeS5tb3JwaFRhcmdldHNSZWxhdGl2ZSA9IGRhdGEubW9ycGhUYXJnZXRzUmVsYXRpdmU7XG5cdGlmIChkYXRhLmluZGV4ICE9PSBudWxsKVxuXHR7XG5cdFx0Z2VvbWV0cnkuc2V0SW5kZXgobmV3IEJ1ZmZlckF0dHJpYnV0ZShkYXRhLmluZGV4LCAxKSk7XG5cdH1cblx0Z2VvbWV0cnkuZ3JvdXBzID0gZGF0YS5ncm91cHM7XG5cdGdlb21ldHJ5LnNldERyYXdSYW5nZShkYXRhLmRyYXdSYW5nZS5zdGFydCwgZGF0YS5kcmF3UmFuZ2UuY291bnQpO1xuXHRpZiAoZGF0YS5ib3VuZGluZ1NwaGVyZSAhPT0gbnVsbClcblx0e1xuXHRcdGdlb21ldHJ5LmJvdW5kaW5nU3BoZXJlID0gbmV3IFNwaGVyZShuZXcgVmVjdG9yMygpLmZyb21BcnJheShkYXRhLmJvdW5kaW5nU3BoZXJlLmNlbnRlciksIGRhdGEuYm91bmRpbmdTcGhlcmUucmFkaXVzKTtcblx0fVxuXHRyZXR1cm4gZ2VvbWV0cnk7XG59O1xuXG5leHBvcnQge0dlb21ldHJ5RGF0YX07XG4iLCJpbXBvcnQge1N0YXRpY1BhaXJ9IGZyb20gXCJAYXMtY29tL3Bzb25cIjtcbmltcG9ydCBKU1ppcCBmcm9tIFwianN6aXBcIjtcbmltcG9ydCB7QnVmZmVyQXR0cmlidXRlLCBCdWZmZXJHZW9tZXRyeSwgRmxvYXQzMkJ1ZmZlckF0dHJpYnV0ZSwgTWF0cml4NH0gZnJvbSBcInRocmVlXCI7XG5pbXBvcnQge0JydXNoLCBFdmFsdWF0b3J9IGZyb20gXCJ0aHJlZS1idmgtY3NnXCI7XG5pbXBvcnQge1NpbXBsaWZ5TW9kaWZpZXJ9IGZyb20gXCJ0aHJlZS9leGFtcGxlcy9qc20vbW9kaWZpZXJzL1NpbXBsaWZ5TW9kaWZpZXIuanNcIjtcbmltcG9ydCB7R2VvbWV0cnlEYXRhfSBmcm9tIFwiLi4vR2VvbWV0cnlEYXRhLmpzXCI7XG5pbXBvcnQgXCIuLi8uLi8uLi9jb3JlL3RocmVlL2NvcmUvQnVmZmVyQXR0cmlidXRlLmpzXCI7XG5pbXBvcnQgXCIuLi8uLi8uLi9jb3JlL3RocmVlL2NvcmUvSW50ZXJsZWF2ZWRCdWZmZXIuanNcIjtcbmltcG9ydCBcIi4uLy4uLy4uL2NvcmUvdGhyZWUvY29yZS9JbnRlcmxlYXZlZEJ1ZmZlckF0dHJpYnV0ZS5qc1wiO1xuXG4vLyBNYXRjaCB0aGUgYnJvd3NlciBCdWZmZXIgY29tcGF0aWJpbGl0eSB1c2VkIGJ5IHRoZSBlZGl0b3IncyBQU09OIGVuY29kZXIuXG5zZWxmLkJ1ZmZlciA9IHNlbGYuQXJyYXlCdWZmZXI7XG5cbi8qKlxuICogQmFrZSBhIHRyYW5zZm9ybSB3aGlsZSBwcmVzZXJ2aW5nIG91dHdhcmQgdHJpYW5nbGUgd2luZGluZy5cbiAqXG4gKiBAbWV0aG9kIGFwcGx5TWF0cml4XG4gKiBAcGFyYW0ge0J1ZmZlckdlb21ldHJ5fSBnZW9tZXRyeSBJbmRleGVkIGdlb21ldHJ5IHRvIHRyYW5zZm9ybS5cbiAqIEBwYXJhbSB7TWF0cml4NH0gbWF0cml4IFRyYW5zZm9ybSB0byBiYWtlLlxuICovXG5mdW5jdGlvbiBhcHBseU1hdHJpeChnZW9tZXRyeSwgbWF0cml4KVxue1xuXHRnZW9tZXRyeS5hcHBseU1hdHJpeDQobWF0cml4KTtcblx0aWYgKG1hdHJpeC5kZXRlcm1pbmFudCgpIDwgMClcblx0e1xuXHRcdHZhciBpbmRpY2VzID0gZ2VvbWV0cnkuaW5kZXguYXJyYXk7XG5cdFx0Zm9yICh2YXIgaSA9IDA7IGkgPCBpbmRpY2VzLmxlbmd0aDsgaSArPSAzKVxuXHRcdHtcblx0XHRcdHZhciBpbmRleCA9IGluZGljZXNbaV07XG5cdFx0XHRpbmRpY2VzW2ldID0gaW5kaWNlc1tpICsgMl07XG5cdFx0XHRpbmRpY2VzW2kgKyAyXSA9IGluZGV4O1xuXHRcdH1cblx0fVxufVxuXG4vKipcbiAqIFByZXBhcmUgY29tcGF0aWJsZSBDU0cgYXR0cmlidXRlcyBpbiB3b3JsZCBzcGFjZS5cbiAqXG4gKiBAbWV0aG9kIGNyZWF0ZUJydXNoXG4gKiBAcGFyYW0ge09iamVjdH0gZGF0YSBTb3VyY2UgZ2VvbWV0cnkgYW5kIHdvcmxkIG1hdHJpeC5cbiAqIEByZXR1cm4ge0JydXNofSBCcnVzaCBvd25pbmcgaXRzIGdlb21ldHJ5IGFuZCBDU0cgY2FjaGVzLlxuICovXG5mdW5jdGlvbiBjcmVhdGVCcnVzaChkYXRhKVxue1xuXHR2YXIgc291cmNlID0gR2VvbWV0cnlEYXRhLmRlc2VyaWFsaXplKGRhdGEuZ2VvbWV0cnkpO1xuXHR2YXIgZ2VvbWV0cnkgPSBuZXcgQnVmZmVyR2VvbWV0cnkoKTtcblx0Zm9yICh2YXIgbmFtZSBvZiBbXCJwb3NpdGlvblwiLCBcIm5vcm1hbFwiLCBcInV2XCJdKVxuXHR7XG5cdFx0dmFyIGF0dHJpYnV0ZSA9IHNvdXJjZS5nZXRBdHRyaWJ1dGUobmFtZSk7XG5cdFx0aWYgKGF0dHJpYnV0ZSAhPT0gdW5kZWZpbmVkKVxuXHRcdHtcblx0XHRcdHZhciBjb3B5ID0gbmV3IEZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUoYXR0cmlidXRlLmNvdW50ICogYXR0cmlidXRlLml0ZW1TaXplLCBhdHRyaWJ1dGUuaXRlbVNpemUpO1xuXHRcdFx0Zm9yICh2YXIgaSA9IDA7IGkgPCBhdHRyaWJ1dGUuY291bnQ7IGkrKylcblx0XHRcdHtcblx0XHRcdFx0Zm9yICh2YXIgaiA9IDA7IGogPCBhdHRyaWJ1dGUuaXRlbVNpemU7IGorKylcblx0XHRcdFx0e1xuXHRcdFx0XHRcdGNvcHkuc2V0Q29tcG9uZW50KGksIGosIGF0dHJpYnV0ZS5nZXRDb21wb25lbnQoaSwgaikpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0XHRnZW9tZXRyeS5zZXRBdHRyaWJ1dGUobmFtZSwgY29weSk7XG5cdFx0fVxuXHR9XG5cdGlmIChzb3VyY2UuaW5kZXggIT09IG51bGwpXG5cdHtcblx0XHRnZW9tZXRyeS5zZXRJbmRleChzb3VyY2UuaW5kZXguY2xvbmUoKSk7XG5cdH1cblx0ZWxzZVxuXHR7XG5cdFx0dmFyIGluZGljZXMgPSBuZXcgVWludDMyQXJyYXkoZ2VvbWV0cnkuZ2V0QXR0cmlidXRlKFwicG9zaXRpb25cIikuY291bnQpO1xuXHRcdGZvciAodmFyIGkgPSAwOyBpIDwgaW5kaWNlcy5sZW5ndGg7IGkrKylcblx0XHR7XG5cdFx0XHRpbmRpY2VzW2ldID0gaTtcblx0XHR9XG5cdFx0Z2VvbWV0cnkuc2V0SW5kZXgobmV3IEJ1ZmZlckF0dHJpYnV0ZShpbmRpY2VzLCAxKSk7XG5cdH1cblx0Z2VvbWV0cnkuc2V0RHJhd1JhbmdlKHNvdXJjZS5kcmF3UmFuZ2Uuc3RhcnQsIHNvdXJjZS5kcmF3UmFuZ2UuY291bnQpO1xuXHRpZiAoIWdlb21ldHJ5Lmhhc0F0dHJpYnV0ZShcIm5vcm1hbFwiKSlcblx0e1xuXHRcdGdlb21ldHJ5LmNvbXB1dGVWZXJ0ZXhOb3JtYWxzKCk7XG5cdH1cblx0aWYgKCFnZW9tZXRyeS5oYXNBdHRyaWJ1dGUoXCJ1dlwiKSlcblx0e1xuXHRcdGdlb21ldHJ5LnNldEF0dHJpYnV0ZShcInV2XCIsIG5ldyBGbG9hdDMyQnVmZmVyQXR0cmlidXRlKGdlb21ldHJ5LmdldEF0dHJpYnV0ZShcInBvc2l0aW9uXCIpLmNvdW50ICogMiwgMikpO1xuXHR9XG5cdGFwcGx5TWF0cml4KGdlb21ldHJ5LCBuZXcgTWF0cml4NCgpLmZyb21BcnJheShkYXRhLm1hdHJpeCkpO1xuXHR2YXIgYnJ1c2ggPSBuZXcgQnJ1c2goZ2VvbWV0cnkpO1xuXHRicnVzaC51cGRhdGVNYXRyaXhXb3JsZCh0cnVlKTtcblx0cmV0dXJuIGJydXNoO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlIGEgQ1NHIG9wZXJhdGlvbiBhbmQgcmV0dXJuIG9ubHkgYWN0aXZlIHRyaWFuZ2xlcyBpbiBzY2VuZSBzcGFjZS5cbiAqXG4gKiBAbWV0aG9kIGV2YWx1YXRlQ1NHXG4gKiBAcGFyYW0ge09iamVjdH0gZGF0YSBPcGVyYW5kcywgb3BlcmF0aW9uIGFuZCBkZXN0aW5hdGlvbiBzY2VuZSBtYXRyaXguXG4gKiBAcmV0dXJuIHtCdWZmZXJHZW9tZXRyeX0gUmVzdWx0IGdlb21ldHJ5LlxuICovXG5mdW5jdGlvbiBldmFsdWF0ZUNTRyhkYXRhKVxue1xuXHR2YXIgYSA9IGNyZWF0ZUJydXNoKGRhdGEuYSk7XG5cdHZhciBiID0gY3JlYXRlQnJ1c2goZGF0YS5iKTtcblx0dHJ5XG5cdHtcblx0XHR2YXIgZXZhbHVhdG9yID0gbmV3IEV2YWx1YXRvcigpO1xuXHRcdGV2YWx1YXRvci51c2VHcm91cHMgPSBmYWxzZTtcblx0XHR2YXIgcmVzdWx0ID0gZXZhbHVhdG9yLmV2YWx1YXRlKGEsIGIsIGRhdGEub3BlcmF0aW9uKTtcblx0XHR2YXIgZ2VvbWV0cnkgPSByZXN1bHQuZ2VvbWV0cnk7XG5cdFx0dmFyIHN0YXJ0ID0gZ2VvbWV0cnkuZHJhd1JhbmdlLnN0YXJ0O1xuXHRcdHZhciBjb3VudCA9IGdlb21ldHJ5LmRyYXdSYW5nZS5jb3VudDtcblx0XHRnZW9tZXRyeS5zZXRJbmRleChuZXcgQnVmZmVyQXR0cmlidXRlKGdlb21ldHJ5LmluZGV4LmFycmF5LnNsaWNlKHN0YXJ0LCBzdGFydCArIGNvdW50KSwgMSkpO1xuXHRcdGdlb21ldHJ5LnNldERyYXdSYW5nZSgwLCBJbmZpbml0eSk7XG5cdFx0Z2VvbWV0cnkuY2xlYXJHcm91cHMoKTtcblx0XHRhcHBseU1hdHJpeChnZW9tZXRyeSwgbmV3IE1hdHJpeDQoKS5mcm9tQXJyYXkoZGF0YS5zY2VuZU1hdHJpeCkuaW52ZXJ0KCkubXVsdGlwbHkocmVzdWx0Lm1hdHJpeFdvcmxkKSk7XG5cdFx0cmV0dXJuIGdlb21ldHJ5O1xuXHR9XG5cdGZpbmFsbHlcblx0e1xuXHRcdGEuZGlzcG9zZUNhY2hlRGF0YSgpO1xuXHRcdGIuZGlzcG9zZUNhY2hlRGF0YSgpO1xuXHRcdGEuZ2VvbWV0cnkuZGlzcG9zZSgpO1xuXHRcdGIuZ2VvbWV0cnkuZGlzcG9zZSgpO1xuXHR9XG59XG5cbi8qKlxuICogRXhwYW5kIGRlZmVycmVkIG1lc2ggYnVmZmVycyB1c2luZyB0aGUgc2FtZSBnZW9tZXRyeSBzZXJpYWxpemVycyBhcyB0aGUgcnVudGltZS5cbiAqXG4gKiBAbWV0aG9kIHByZXBhcmVKU09OXG4gKiBAcGFyYW0ge09iamVjdH0ganNvbiBXb3JrZXItcmVhZHkgcHJvamVjdCBvciByZXNvdXJjZSBkYXRhLlxuICogQHJldHVybiB7T2JqZWN0fSBEYXRhIGluIHRoZSBleGlzdGluZyBOU1AgZm9ybWF0LlxuICovXG5mdW5jdGlvbiBwcmVwYXJlSlNPTihqc29uKVxue1xuXHRpZiAoanNvbi53b3JrZXJHZW9tZXRyeSAhPT0gdW5kZWZpbmVkKVxuXHR7XG5cdFx0dmFyIGRhdGEgPSBHZW9tZXRyeURhdGEuZGVzZXJpYWxpemUoanNvbi53b3JrZXJHZW9tZXRyeSkudG9KU09OKCk7XG5cdFx0ZGVsZXRlIGRhdGEubWV0YWRhdGE7XG5cdFx0cmV0dXJuIGRhdGE7XG5cdH1cblx0aWYgKGpzb24uZ2VvbWV0cmllcyAhPT0gdW5kZWZpbmVkKVxuXHR7XG5cdFx0anNvbi5nZW9tZXRyaWVzID0ganNvbi5nZW9tZXRyaWVzLm1hcChwcmVwYXJlSlNPTik7XG5cdH1cblx0cmV0dXJuIGpzb247XG59XG5cbi8qKlxuICogUHJvY2VzcyBvbmUgYmFja2dyb3VuZCByZXF1ZXN0LCBhbGxvd2luZyBtb2RpZmllcnMgdG8gcmV0dXJuIHByb21pc2VzLlxuICpcbiAqIEBtZXRob2QgcHJvY2Vzc1Rhc2tcbiAqIEBwYXJhbSB7T2JqZWN0fSBkYXRhIFRhc2sgaW5wdXQuXG4gKiBAcmV0dXJuIHtBcnJheUJ1ZmZlcnxCdWZmZXJHZW9tZXRyeXxQcm9taXNlfSBUYXNrIHJlc3VsdC5cbiAqL1xuZnVuY3Rpb24gcHJvY2Vzc1Rhc2soZGF0YSlcbntcblx0aWYgKGRhdGEudHlwZSA9PT0gXCJ6aXBcIilcblx0e1xuXHRcdHZhciB6aXAgPSBuZXcgSlNaaXAoKTtcblx0XHRmb3IgKHZhciBuYW1lIGluIGRhdGEuZmlsZXMpXG5cdFx0e1xuXHRcdFx0emlwLmZpbGUobmFtZSwgZGF0YS5maWxlc1tuYW1lXSk7XG5cdFx0fVxuXHRcdHppcC5maWxlKFwiYXBwLm5zcFwiLCBuZXcgU3RhdGljUGFpcigpLnRvQXJyYXlCdWZmZXIocHJlcGFyZUpTT04oZGF0YS5qc29uKSkpO1xuXHRcdHJldHVybiB6aXAuZ2VuZXJhdGVBc3luYyh7dHlwZTogXCJhcnJheWJ1ZmZlclwifSk7XG5cdH1cblx0aWYgKGRhdGEudHlwZSA9PT0gXCJlbmNvZGVcIilcblx0e1xuXHRcdHJldHVybiBuZXcgU3RhdGljUGFpcigpLnRvQXJyYXlCdWZmZXIocHJlcGFyZUpTT04oZGF0YS5qc29uKSk7XG5cdH1cblx0aWYgKGRhdGEudHlwZSA9PT0gXCJjc2dcIilcblx0e1xuXHRcdHJldHVybiBldmFsdWF0ZUNTRyhkYXRhKTtcblx0fVxuXHRpZiAoZGF0YS50eXBlID09PSBcInNpbXBsaWZ5XCIpXG5cdHtcblx0XHRyZXR1cm4gbmV3IFNpbXBsaWZ5TW9kaWZpZXIoKS5tb2RpZnkoR2VvbWV0cnlEYXRhLmRlc2VyaWFsaXplKGRhdGEuZ2VvbWV0cnkpLCBkYXRhLmNvdW50KTtcblx0fVxuXHR0aHJvdyBuZXcgRXJyb3IoXCJVbmtub3duIGJhY2tncm91bmQgb3BlcmF0aW9uOiBcIiArIGRhdGEudHlwZSk7XG59XG5cbnNlbGYub25tZXNzYWdlID0gZnVuY3Rpb24oZXZlbnQpXG57XG5cdFByb21pc2UucmVzb2x2ZSgpLnRoZW4oZnVuY3Rpb24oKVxuXHR7XG5cdFx0cmV0dXJuIHByb2Nlc3NUYXNrKGV2ZW50LmRhdGEpO1xuXHR9KS50aGVuKGZ1bmN0aW9uKHJlc3VsdClcblx0e1xuXHRcdGlmIChyZXN1bHQgaW5zdGFuY2VvZiBBcnJheUJ1ZmZlcilcblx0XHR7XG5cdFx0XHRzZWxmLnBvc3RNZXNzYWdlKHtyZXN1bHQ6IHJlc3VsdH0sIFtyZXN1bHRdKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHR2YXIgZGF0YSA9IEdlb21ldHJ5RGF0YS5zZXJpYWxpemUocmVzdWx0KTtcblx0XHR2YXIgYnVmZmVycyA9IG5ldyBTZXQoKTtcblx0XHRpZiAoZGF0YS5pbmRleCAhPT0gbnVsbClcblx0XHR7XG5cdFx0XHRidWZmZXJzLmFkZChkYXRhLmluZGV4LmJ1ZmZlcik7XG5cdFx0fVxuXHRcdGZvciAodmFyIG5hbWUgaW4gZGF0YS5hdHRyaWJ1dGVzKVxuXHRcdHtcblx0XHRcdGJ1ZmZlcnMuYWRkKGRhdGEuYXR0cmlidXRlc1tuYW1lXS5hcnJheS5idWZmZXIpO1xuXHRcdH1cblx0XHRzZWxmLnBvc3RNZXNzYWdlKHtyZXN1bHQ6IGRhdGF9LCBBcnJheS5mcm9tKGJ1ZmZlcnMpKTtcblx0fSkuY2F0Y2goZnVuY3Rpb24oZXJyb3IpXG5cdHtcblx0XHRzZWxmLnBvc3RNZXNzYWdlKHtlcnJvcjogZXJyb3IubWVzc2FnZX0pO1xuXHR9KTtcbn07XG4iLCIvLyBUaGUgbW9kdWxlIGNhY2hlXG52YXIgX193ZWJwYWNrX21vZHVsZV9jYWNoZV9fID0ge307XG5cbi8vIFRoZSByZXF1aXJlIGZ1bmN0aW9uXG5mdW5jdGlvbiBfX3dlYnBhY2tfcmVxdWlyZV9fKG1vZHVsZUlkKSB7XG5cdC8vIENoZWNrIGlmIG1vZHVsZSBpcyBpbiBjYWNoZVxuXHR2YXIgY2FjaGVkTW9kdWxlID0gX193ZWJwYWNrX21vZHVsZV9jYWNoZV9fW21vZHVsZUlkXTtcblx0aWYgKGNhY2hlZE1vZHVsZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0cmV0dXJuIGNhY2hlZE1vZHVsZS5leHBvcnRzO1xuXHR9XG5cdC8vIENyZWF0ZSBhIG5ldyBtb2R1bGUgKGFuZCBwdXQgaXQgaW50byB0aGUgY2FjaGUpXG5cdHZhciBtb2R1bGUgPSBfX3dlYnBhY2tfbW9kdWxlX2NhY2hlX19bbW9kdWxlSWRdID0ge1xuXHRcdC8vIG5vIG1vZHVsZS5pZCBuZWVkZWRcblx0XHQvLyBubyBtb2R1bGUubG9hZGVkIG5lZWRlZFxuXHRcdGV4cG9ydHM6IHt9XG5cdH07XG5cblx0Ly8gRXhlY3V0ZSB0aGUgbW9kdWxlIGZ1bmN0aW9uXG5cdF9fd2VicGFja19tb2R1bGVzX19bbW9kdWxlSWRdLmNhbGwobW9kdWxlLmV4cG9ydHMsIG1vZHVsZSwgbW9kdWxlLmV4cG9ydHMsIF9fd2VicGFja19yZXF1aXJlX18pO1xuXG5cdC8vIFJldHVybiB0aGUgZXhwb3J0cyBvZiB0aGUgbW9kdWxlXG5cdHJldHVybiBtb2R1bGUuZXhwb3J0cztcbn1cblxuLy8gZXhwb3NlIHRoZSBtb2R1bGVzIG9iamVjdCAoX193ZWJwYWNrX21vZHVsZXNfXylcbl9fd2VicGFja19yZXF1aXJlX18ubSA9IF9fd2VicGFja19tb2R1bGVzX187XG5cbi8vIHRoZSBzdGFydHVwIGZ1bmN0aW9uXG5fX3dlYnBhY2tfcmVxdWlyZV9fLnggPSAoKSA9PiB7XG5cdC8vIExvYWQgZW50cnkgbW9kdWxlIGFuZCByZXR1cm4gZXhwb3J0c1xuXHQvLyBUaGlzIGVudHJ5IG1vZHVsZSBkZXBlbmRzIG9uIG90aGVyIGxvYWRlZCBjaHVua3MgYW5kIGV4ZWN1dGlvbiBuZWVkIHRvIGJlIGRlbGF5ZWRcblx0dmFyIF9fd2VicGFja19leHBvcnRzX18gPSBfX3dlYnBhY2tfcmVxdWlyZV9fLk8odW5kZWZpbmVkLCBbXCJ2ZW5kb3JzLW5vZGVfbW9kdWxlc19hcy1jb21fcHNvbl9kaXN0X1BTT05fanMtbm9kZV9tb2R1bGVzX2pzemlwX2Rpc3RfanN6aXBfbWluX2pzLW5vZGVfbW9kdWwtODk1MTg3XCJdLCAoKSA9PiAoX193ZWJwYWNrX3JlcXVpcmVfXyhcIi4vZWRpdG9yL3V0aWxzL3dvcmtlcnMvRWRpdG9yV29ya2VyLmpzXCIpKSlcblx0X193ZWJwYWNrX2V4cG9ydHNfXyA9IF9fd2VicGFja19yZXF1aXJlX18uTyhfX3dlYnBhY2tfZXhwb3J0c19fKTtcblx0cmV0dXJuIF9fd2VicGFja19leHBvcnRzX187XG59O1xuXG4iLCJ2YXIgZGVmZXJyZWQgPSBbXTtcbl9fd2VicGFja19yZXF1aXJlX18uTyA9IChyZXN1bHQsIGNodW5rSWRzLCBmbiwgcHJpb3JpdHkpID0+IHtcblx0aWYoY2h1bmtJZHMpIHtcblx0XHRwcmlvcml0eSA9IHByaW9yaXR5IHx8IDA7XG5cdFx0Zm9yKHZhciBpID0gZGVmZXJyZWQubGVuZ3RoOyBpID4gMCAmJiBkZWZlcnJlZFtpIC0gMV1bMl0gPiBwcmlvcml0eTsgaS0tKSBkZWZlcnJlZFtpXSA9IGRlZmVycmVkW2kgLSAxXTtcblx0XHRkZWZlcnJlZFtpXSA9IFtjaHVua0lkcywgZm4sIHByaW9yaXR5XTtcblx0XHRyZXR1cm47XG5cdH1cblx0dmFyIG5vdEZ1bGZpbGxlZCA9IEluZmluaXR5O1xuXHRmb3IgKHZhciBpID0gMDsgaSA8IGRlZmVycmVkLmxlbmd0aDsgaSsrKSB7XG5cdFx0dmFyIFtjaHVua0lkcywgZm4sIHByaW9yaXR5XSA9IGRlZmVycmVkW2ldO1xuXHRcdHZhciBmdWxmaWxsZWQgPSB0cnVlO1xuXHRcdGZvciAodmFyIGogPSAwOyBqIDwgY2h1bmtJZHMubGVuZ3RoOyBqKyspIHtcblx0XHRcdGlmICgocHJpb3JpdHkgJiAxID09PSAwIHx8IG5vdEZ1bGZpbGxlZCA+PSBwcmlvcml0eSkgJiYgT2JqZWN0LmtleXMoX193ZWJwYWNrX3JlcXVpcmVfXy5PKS5ldmVyeSgoa2V5KSA9PiAoX193ZWJwYWNrX3JlcXVpcmVfXy5PW2tleV0oY2h1bmtJZHNbal0pKSkpIHtcblx0XHRcdFx0Y2h1bmtJZHMuc3BsaWNlKGotLSwgMSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRmdWxmaWxsZWQgPSBmYWxzZTtcblx0XHRcdFx0aWYocHJpb3JpdHkgPCBub3RGdWxmaWxsZWQpIG5vdEZ1bGZpbGxlZCA9IHByaW9yaXR5O1xuXHRcdFx0fVxuXHRcdH1cblx0XHRpZihmdWxmaWxsZWQpIHtcblx0XHRcdGRlZmVycmVkLnNwbGljZShpLS0sIDEpXG5cdFx0XHR2YXIgciA9IGZuKCk7XG5cdFx0XHRpZiAociAhPT0gdW5kZWZpbmVkKSByZXN1bHQgPSByO1xuXHRcdH1cblx0fVxuXHRyZXR1cm4gcmVzdWx0O1xufTsiLCIvLyBnZXREZWZhdWx0RXhwb3J0IGZ1bmN0aW9uIGZvciBjb21wYXRpYmlsaXR5IHdpdGggbm9uLWhhcm1vbnkgbW9kdWxlc1xuX193ZWJwYWNrX3JlcXVpcmVfXy5uID0gKG1vZHVsZSkgPT4ge1xuXHR2YXIgZ2V0dGVyID0gbW9kdWxlICYmIG1vZHVsZS5fX2VzTW9kdWxlID9cblx0XHQoKSA9PiAobW9kdWxlWydkZWZhdWx0J10pIDpcblx0XHQoKSA9PiAobW9kdWxlKTtcblx0X193ZWJwYWNrX3JlcXVpcmVfXy5kKGdldHRlciwgeyBhOiBnZXR0ZXIgfSk7XG5cdHJldHVybiBnZXR0ZXI7XG59OyIsIi8vIGRlZmluZSBnZXR0ZXIgZnVuY3Rpb25zIGZvciBoYXJtb255IGV4cG9ydHNcbl9fd2VicGFja19yZXF1aXJlX18uZCA9IChleHBvcnRzLCBkZWZpbml0aW9uKSA9PiB7XG5cdGZvcih2YXIga2V5IGluIGRlZmluaXRpb24pIHtcblx0XHRpZihfX3dlYnBhY2tfcmVxdWlyZV9fLm8oZGVmaW5pdGlvbiwga2V5KSAmJiAhX193ZWJwYWNrX3JlcXVpcmVfXy5vKGV4cG9ydHMsIGtleSkpIHtcblx0XHRcdE9iamVjdC5kZWZpbmVQcm9wZXJ0eShleHBvcnRzLCBrZXksIHsgZW51bWVyYWJsZTogdHJ1ZSwgZ2V0OiBkZWZpbml0aW9uW2tleV0gfSk7XG5cdFx0fVxuXHR9XG59OyIsIl9fd2VicGFja19yZXF1aXJlX18uZiA9IHt9O1xuLy8gVGhpcyBmaWxlIGNvbnRhaW5zIG9ubHkgdGhlIGVudHJ5IGNodW5rLlxuLy8gVGhlIGNodW5rIGxvYWRpbmcgZnVuY3Rpb24gZm9yIGFkZGl0aW9uYWwgY2h1bmtzXG5fX3dlYnBhY2tfcmVxdWlyZV9fLmUgPSAoY2h1bmtJZCkgPT4ge1xuXHRyZXR1cm4gUHJvbWlzZS5hbGwoT2JqZWN0LmtleXMoX193ZWJwYWNrX3JlcXVpcmVfXy5mKS5yZWR1Y2UoKHByb21pc2VzLCBrZXkpID0+IHtcblx0XHRfX3dlYnBhY2tfcmVxdWlyZV9fLmZba2V5XShjaHVua0lkLCBwcm9taXNlcyk7XG5cdFx0cmV0dXJuIHByb21pc2VzO1xuXHR9LCBbXSkpO1xufTsiLCIvLyBUaGlzIGZ1bmN0aW9uIGFsbG93IHRvIHJlZmVyZW5jZSBhc3luYyBjaHVua3MgYW5kIHNpYmxpbmcgY2h1bmtzIGZvciB0aGUgZW50cnlwb2ludFxuX193ZWJwYWNrX3JlcXVpcmVfXy51ID0gKGNodW5rSWQpID0+IHtcblx0Ly8gcmV0dXJuIHVybCBmb3IgZmlsZW5hbWVzIGJhc2VkIG9uIHRlbXBsYXRlXG5cdHJldHVybiBcIlwiICsgY2h1bmtJZCArIFwiLmJ1bmRsZS5qc1wiO1xufTsiLCJfX3dlYnBhY2tfcmVxdWlyZV9fLmcgPSAoZnVuY3Rpb24oKSB7XG5cdGlmICh0eXBlb2YgZ2xvYmFsVGhpcyA9PT0gJ29iamVjdCcpIHJldHVybiBnbG9iYWxUaGlzO1xuXHR0cnkge1xuXHRcdHJldHVybiB0aGlzIHx8IG5ldyBGdW5jdGlvbigncmV0dXJuIHRoaXMnKSgpO1xuXHR9IGNhdGNoIChlKSB7XG5cdFx0aWYgKHR5cGVvZiB3aW5kb3cgPT09ICdvYmplY3QnKSByZXR1cm4gd2luZG93O1xuXHR9XG59KSgpOyIsIl9fd2VicGFja19yZXF1aXJlX18ubyA9IChvYmosIHByb3ApID0+IChPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwob2JqLCBwcm9wKSkiLCIvLyBkZWZpbmUgX19lc01vZHVsZSBvbiBleHBvcnRzXG5fX3dlYnBhY2tfcmVxdWlyZV9fLnIgPSAoZXhwb3J0cykgPT4ge1xuXHRpZih0eXBlb2YgU3ltYm9sICE9PSAndW5kZWZpbmVkJyAmJiBTeW1ib2wudG9TdHJpbmdUYWcpIHtcblx0XHRPYmplY3QuZGVmaW5lUHJvcGVydHkoZXhwb3J0cywgU3ltYm9sLnRvU3RyaW5nVGFnLCB7IHZhbHVlOiAnTW9kdWxlJyB9KTtcblx0fVxuXHRPYmplY3QuZGVmaW5lUHJvcGVydHkoZXhwb3J0cywgJ19fZXNNb2R1bGUnLCB7IHZhbHVlOiB0cnVlIH0pO1xufTsiLCJ2YXIgc2NyaXB0VXJsO1xuaWYgKF9fd2VicGFja19yZXF1aXJlX18uZy5pbXBvcnRTY3JpcHRzKSBzY3JpcHRVcmwgPSBfX3dlYnBhY2tfcmVxdWlyZV9fLmcubG9jYXRpb24gKyBcIlwiO1xudmFyIGRvY3VtZW50ID0gX193ZWJwYWNrX3JlcXVpcmVfXy5nLmRvY3VtZW50O1xuaWYgKCFzY3JpcHRVcmwgJiYgZG9jdW1lbnQpIHtcblx0aWYgKGRvY3VtZW50LmN1cnJlbnRTY3JpcHQpXG5cdFx0c2NyaXB0VXJsID0gZG9jdW1lbnQuY3VycmVudFNjcmlwdC5zcmM7XG5cdGlmICghc2NyaXB0VXJsKSB7XG5cdFx0dmFyIHNjcmlwdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50c0J5VGFnTmFtZShcInNjcmlwdFwiKTtcblx0XHRpZihzY3JpcHRzLmxlbmd0aCkgc2NyaXB0VXJsID0gc2NyaXB0c1tzY3JpcHRzLmxlbmd0aCAtIDFdLnNyY1xuXHR9XG59XG4vLyBXaGVuIHN1cHBvcnRpbmcgYnJvd3NlcnMgd2hlcmUgYW4gYXV0b21hdGljIHB1YmxpY1BhdGggaXMgbm90IHN1cHBvcnRlZCB5b3UgbXVzdCBzcGVjaWZ5IGFuIG91dHB1dC5wdWJsaWNQYXRoIG1hbnVhbGx5IHZpYSBjb25maWd1cmF0aW9uXG4vLyBvciBwYXNzIGFuIGVtcHR5IHN0cmluZyAoXCJcIikgYW5kIHNldCB0aGUgX193ZWJwYWNrX3B1YmxpY19wYXRoX18gdmFyaWFibGUgZnJvbSB5b3VyIGNvZGUgdG8gdXNlIHlvdXIgb3duIGxvZ2ljLlxuaWYgKCFzY3JpcHRVcmwpIHRocm93IG5ldyBFcnJvcihcIkF1dG9tYXRpYyBwdWJsaWNQYXRoIGlzIG5vdCBzdXBwb3J0ZWQgaW4gdGhpcyBicm93c2VyXCIpO1xuc2NyaXB0VXJsID0gc2NyaXB0VXJsLnJlcGxhY2UoLyMuKiQvLCBcIlwiKS5yZXBsYWNlKC9cXD8uKiQvLCBcIlwiKS5yZXBsYWNlKC9cXC9bXlxcL10rJC8sIFwiL1wiKTtcbl9fd2VicGFja19yZXF1aXJlX18ucCA9IHNjcmlwdFVybDsiLCIvLyBubyBiYXNlVVJJXG5cbi8vIG9iamVjdCB0byBzdG9yZSBsb2FkZWQgY2h1bmtzXG4vLyBcIjFcIiBtZWFucyBcImFscmVhZHkgbG9hZGVkXCJcbnZhciBpbnN0YWxsZWRDaHVua3MgPSB7XG5cdFwiZWRpdG9yX3V0aWxzX3dvcmtlcnNfRWRpdG9yV29ya2VyX2pzXCI6IDFcbn07XG5cbi8vIGltcG9ydFNjcmlwdHMgY2h1bmsgbG9hZGluZ1xudmFyIGluc3RhbGxDaHVuayA9IChkYXRhKSA9PiB7XG5cdHZhciBbY2h1bmtJZHMsIG1vcmVNb2R1bGVzLCBydW50aW1lXSA9IGRhdGE7XG5cdGZvcih2YXIgbW9kdWxlSWQgaW4gbW9yZU1vZHVsZXMpIHtcblx0XHRpZihfX3dlYnBhY2tfcmVxdWlyZV9fLm8obW9yZU1vZHVsZXMsIG1vZHVsZUlkKSkge1xuXHRcdFx0X193ZWJwYWNrX3JlcXVpcmVfXy5tW21vZHVsZUlkXSA9IG1vcmVNb2R1bGVzW21vZHVsZUlkXTtcblx0XHR9XG5cdH1cblx0aWYocnVudGltZSkgcnVudGltZShfX3dlYnBhY2tfcmVxdWlyZV9fKTtcblx0d2hpbGUoY2h1bmtJZHMubGVuZ3RoKVxuXHRcdGluc3RhbGxlZENodW5rc1tjaHVua0lkcy5wb3AoKV0gPSAxO1xuXHRwYXJlbnRDaHVua0xvYWRpbmdGdW5jdGlvbihkYXRhKTtcbn07XG5fX3dlYnBhY2tfcmVxdWlyZV9fLmYuaSA9IChjaHVua0lkLCBwcm9taXNlcykgPT4ge1xuXHQvLyBcIjFcIiBpcyB0aGUgc2lnbmFsIGZvciBcImFscmVhZHkgbG9hZGVkXCJcblx0aWYoIWluc3RhbGxlZENodW5rc1tjaHVua0lkXSkge1xuXHRcdGlmKHRydWUpIHsgLy8gYWxsIGNodW5rcyBoYXZlIEpTXG5cdFx0XHRpbXBvcnRTY3JpcHRzKF9fd2VicGFja19yZXF1aXJlX18ucCArIF9fd2VicGFja19yZXF1aXJlX18udShjaHVua0lkKSk7XG5cdFx0fVxuXHR9XG59O1xuXG52YXIgY2h1bmtMb2FkaW5nR2xvYmFsID0gc2VsZltcIndlYnBhY2tDaHVua1wiXSA9IHNlbGZbXCJ3ZWJwYWNrQ2h1bmtcIl0gfHwgW107XG52YXIgcGFyZW50Q2h1bmtMb2FkaW5nRnVuY3Rpb24gPSBjaHVua0xvYWRpbmdHbG9iYWwucHVzaC5iaW5kKGNodW5rTG9hZGluZ0dsb2JhbCk7XG5jaHVua0xvYWRpbmdHbG9iYWwucHVzaCA9IGluc3RhbGxDaHVuaztcblxuLy8gbm8gSE1SXG5cbi8vIG5vIEhNUiBtYW5pZmVzdCIsInZhciBuZXh0ID0gX193ZWJwYWNrX3JlcXVpcmVfXy54O1xuX193ZWJwYWNrX3JlcXVpcmVfXy54ID0gKCkgPT4ge1xuXHRyZXR1cm4gX193ZWJwYWNrX3JlcXVpcmVfXy5lKFwidmVuZG9ycy1ub2RlX21vZHVsZXNfYXMtY29tX3Bzb25fZGlzdF9QU09OX2pzLW5vZGVfbW9kdWxlc19qc3ppcF9kaXN0X2pzemlwX21pbl9qcy1ub2RlX21vZHVsLTg5NTE4N1wiKS50aGVuKG5leHQpO1xufTsiLCIiLCIvLyBydW4gc3RhcnR1cFxudmFyIF9fd2VicGFja19leHBvcnRzX18gPSBfX3dlYnBhY2tfcmVxdWlyZV9fLngoKTtcbiIsIiJdLCJuYW1lcyI6W10sInNvdXJjZVJvb3QiOiIifQ==