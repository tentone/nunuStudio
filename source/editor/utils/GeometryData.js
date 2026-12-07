import {BufferGeometry, BufferAttribute, Float16BufferAttribute, InstancedBufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3} from "three";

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
		var buffer = new InterleavedBuffer(source.array, source.stride);
		buffer.setUsage(source.usage);
		return new InterleavedBufferAttribute(buffer, source.itemSize, source.offset, source.normalized);
	}
	if (source.float16)
	{
		return new Float16BufferAttribute(source.array, source.itemSize, source.normalized);
	}
	if (source.instanced)
	{
		return new InstancedBufferAttribute(source.array, source.itemSize, source.normalized, source.meshPerAttribute);
	}
	return new BufferAttribute(source.array, source.itemSize, source.normalized);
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
	var geometry = new BufferGeometry();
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
		geometry.setIndex(new BufferAttribute(data.index, 1));
	}
	geometry.groups = data.groups;
	geometry.setDrawRange(data.drawRange.start, data.drawRange.count);
	if (data.boundingSphere !== null)
	{
		geometry.boundingSphere = new Sphere(new Vector3().fromArray(data.boundingSphere.center), data.boundingSphere.radius);
	}
	return geometry;
};

export {GeometryData};
