import {StaticPair} from "@as-com/pson";
import JSZip from "jszip";
import {BufferAttribute, BufferGeometry, Float32BufferAttribute, Matrix4} from "three";
import {Brush, Evaluator} from "three-bvh-csg";
import {SimplifyModifier} from "three/examples/jsm/modifiers/SimplifyModifier.js";
import {GeometryData} from "../GeometryData.js";
import "../../../core/three/core/BufferAttribute.js";
import "../../../core/three/core/InterleavedBuffer.js";
import "../../../core/three/core/InterleavedBufferAttribute.js";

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
	var source = GeometryData.deserialize(data.geometry);
	var geometry = new BufferGeometry();
	for (var name of ["position", "normal", "uv"])
	{
		var attribute = source.getAttribute(name);
		if (attribute !== undefined)
		{
			var copy = new Float32BufferAttribute(attribute.count * attribute.itemSize, attribute.itemSize);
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
		geometry.setIndex(new BufferAttribute(indices, 1));
	}
	geometry.setDrawRange(source.drawRange.start, source.drawRange.count);
	if (!geometry.hasAttribute("normal"))
	{
		geometry.computeVertexNormals();
	}
	if (!geometry.hasAttribute("uv"))
	{
		geometry.setAttribute("uv", new Float32BufferAttribute(geometry.getAttribute("position").count * 2, 2));
	}
	applyMatrix(geometry, new Matrix4().fromArray(data.matrix));
	var brush = new Brush(geometry);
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
		var evaluator = new Evaluator();
		evaluator.useGroups = false;
		var result = evaluator.evaluate(a, b, data.operation);
		var geometry = result.geometry;
		var start = geometry.drawRange.start;
		var count = geometry.drawRange.count;
		geometry.setIndex(new BufferAttribute(geometry.index.array.slice(start, start + count), 1));
		geometry.setDrawRange(0, Infinity);
		geometry.clearGroups();
		applyMatrix(geometry, new Matrix4().fromArray(data.sceneMatrix).invert().multiply(result.matrixWorld));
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
		var data = GeometryData.deserialize(json.workerGeometry).toJSON();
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
		var zip = new JSZip();
		for (var name in data.files)
		{
			zip.file(name, data.files[name]);
		}
		zip.file("app.nsp", new StaticPair().toArrayBuffer(prepareJSON(data.json)));
		return zip.generateAsync({type: "arraybuffer"});
	}
	if (data.type === "encode")
	{
		return new StaticPair().toArrayBuffer(prepareJSON(data.json));
	}
	if (data.type === "csg")
	{
		return evaluateCSG(data);
	}
	if (data.type === "simplify")
	{
		return new SimplifyModifier().modify(GeometryData.deserialize(data.geometry), data.count);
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

		var data = GeometryData.serialize(result);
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
