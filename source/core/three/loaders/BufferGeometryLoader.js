import {InstancedBufferAttribute, InstancedBufferGeometry, BufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, Vector3, Sphere} from "three";

var TYPED_ARRAYS = {
	Int8Array: Int8Array,
	Uint8Array: Uint8Array,
	Uint8ClampedArray: Uint8ClampedArray,
	Int16Array: Int16Array,
	Uint16Array: Uint16Array,
	Int32Array: Int32Array,
	Uint32Array: Uint32Array,
	Float32Array: Float32Array,
	Float64Array: Float64Array
};

function readAttributeArray(type, values, itemSize)
{
	// Some saved projects contain trailing values that do not make up a full vertex.
	const length = values.length - (values.length % itemSize);
	return new TYPED_ARRAYS[type](length < values.length ? values.slice(0, length) : values);
}

function restoreInterleavedPositionUV(geometry, attributes, index)
{
	const {position, uv} = attributes;
	if (!position || !uv || !index || !index.array.length ||
		position.type !== "BufferAttribute" || uv.type !== "BufferAttribute" ||
		position.itemSize !== 3 || uv.itemSize !== 2)
	{
		return;
	}

	// Older saves can store the same interleaved XYZ/UV data as two plain attributes.
	// Recover the layout when both arrays and the indexed vertex count agree.
	const {type, array} = position.typedArray;
	const uvArray = uv.typedArray.array;
	const stride = position.itemSize + uv.itemSize;
	if (array.length % position.itemSize === 0 || array.length % stride !== 0 ||
		type !== uv.typedArray.type || array.length !== uvArray.length ||
		array.length / stride !== index.array.reduce((max, value) => Math.max(max, value), -1) + 1 ||
		!array.every((value, offset) => value === uvArray[offset]))
	{
		return;
	}

	const buffer = new InterleavedBuffer(new TYPED_ARRAYS[type](array), stride);
	geometry.setAttribute("position", new InterleavedBufferAttribute(buffer, position.itemSize, 0, position.normalized));
	geometry.setAttribute("uv", new InterleavedBufferAttribute(buffer, uv.itemSize, position.itemSize, uv.normalized));
	geometry.attributes.position.name = position.name === undefined ? "" : position.name;
	geometry.attributes.uv.name = uv.name === undefined ? "" : uv.name;
}

var parseBufferAttribute = function(json)
{
	// Legacy format
	if (json.array !== undefined)
	{
		var typedArray = readAttributeArray(json.type, json.array, json.itemSize);
		var contructor = json.isInstancedBufferAttribute ? InstancedBufferAttribute : BufferAttribute;
		var bufferAttribute = new contructor(typedArray, json.itemSize, json.normalized);

		if (json.name !== undefined) {bufferAttribute.name = json.name;}

		return bufferAttribute;
	}

	var bufferAttribute;

	if (json.type === "BufferAttribute")
	{
		var typedArray = readAttributeArray(json.typedArray.type, json.typedArray.array, json.itemSize);
		bufferAttribute = new BufferAttribute(typedArray, json.itemSize, json.normalized);
	}
	else if (json.type === "InstancedBufferAttribute")
	{
		var typedArray = readAttributeArray(json.typedArray.type, json.typedArray.array, json.itemSize);
		bufferAttribute = new InstancedBufferAttribute(typedArray, json.itemSize, json.normalized, json.meshPerAttribute);
	}
	else if (json.type === "InterleavedBufferAttribute")
	{
		// Interleaved buffer
		var typedArray = new TYPED_ARRAYS[json.data.typedArray.type](json.data.typedArray.array);
		var interleavedBuffer = new InterleavedBuffer(typedArray, json.data.stride);
		interleavedBuffer.setUsage(json.data.usage);
		interleavedBuffer.count = json.data.count;
		
		bufferAttribute = new InterleavedBufferAttribute(interleavedBuffer, json.itemSize, json.offset, json.normalized);
	}

	if (json.name !== undefined) {bufferAttribute.name = json.name;}

	return bufferAttribute;
};

THREE.BufferGeometryLoader.prototype.parse = function(json)
{
	var geometry = json.isInstancedBufferGeometry ? new InstancedBufferGeometry() : new BufferGeometry();
	var index = json.data.index;

	if (index !== undefined)
	{
		var typedArray = new TYPED_ARRAYS[index.type](index.array);
		geometry.setIndex(new BufferAttribute(typedArray, 1));
	}

	var attributes = json.data.attributes;
	restoreInterleavedPositionUV(geometry, attributes, index);

	for (var key in attributes)
	{
		if (!geometry.hasAttribute(key))
		{
			geometry.setAttribute(key, parseBufferAttribute(attributes[key]));
		}
	}

	var morphAttributes = json.data.morphAttributes;
	if (morphAttributes)
	{
		for (var key in morphAttributes)
		{
			var attributeArray = morphAttributes[key];
			var array = [];

			for (var i = 0, il = attributeArray.length; i < il; i ++) 
			{

				array.push(parseBufferAttribute(attributeArray[i]));
			}

			geometry.morphAttributes[key] = array;

		}

	}

	var morphTargetsRelative = json.data.morphTargetsRelative;
	if (morphTargetsRelative)
	{
		geometry.morphTargetsRelative = true;
	}

	var groups = json.data.groups || json.data.drawcalls || json.data.offsets;
	if (groups !== undefined)
	{
		for (var i = 0, n = groups.length; i !== n; ++ i)
		{
			var group = groups[i];
			geometry.addGroup(group.start, group.count, group.materialIndex);
		}
	}

	var boundingSphere = json.data.boundingSphere;
	if (boundingSphere !== undefined)
	{
		var center = new Vector3();
		if (boundingSphere.center !== undefined)
		{
			center.fromArray(boundingSphere.center);
		}

		geometry.boundingSphere = new Sphere(center, boundingSphere.radius);
	}

	if (json.name) {geometry.name = json.name;}
	if (json.userData) {geometry.userData = json.userData;}

	return geometry;
};
