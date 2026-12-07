import {BufferGeometry} from "three";
import {ResourceContainer} from "../../core/resources/ResourceContainer.js";
import {Locale} from "../locale/LocaleManager.js";
import {GeometryData} from "./GeometryData.js";

/**
 * Serializes a project in small batches using the runtime's existing serializers.
 *
 * @class ProjectSerializer
 * @static
 */
function ProjectSerializer() {}

/**
 * Collect objects and resources while yielding between batches.
 *
 * @method serialize
 * @static
 * @param {Program} program Project to serialize.
 * @param {Function} isCurrent Checks that the project has not changed during collection.
 * @return {Promise<Object>} Worker-ready project data. Geometry arrays are expanded by the encoder worker.
 */
ProjectSerializer.serialize = function(program, isCurrent)
{
	var meta = new ResourceContainer();
	var data = {metadata: {version: VERSION, type: "Object3D"}};
	var jobs = [];

	for (var library of ResourceContainer.libraries)
	{
		for (var key in program[library])
		{
			jobs.push({library: library, resource: program[library][key]});
		}
	}

	var index = 0;
	var stack = [{object: program, parent: data}];

	// Keep large mesh buffers compact until the encoder expands them in its worker.
	function serializeGeometry(geometry)
	{
		if (geometry.toJSON === BufferGeometry.prototype.toJSON && (geometry.parameters === undefined || geometry._transformed === true))
		{
			meta.geometries[geometry.uuid] = {uuid: geometry.uuid, workerGeometry: GeometryData.serialize(geometry)};
			return true;
		}
		return false;
	}

	return new Promise(function(resolve, reject)
	{
		function step()
		{
			try
			{
				if (!isCurrent())
				{
					throw new Error(Locale.projectChangedDuringSave);
				}
				var start = performance.now();
				while (index < jobs.length || stack.length > 0)
				{
					if (index < jobs.length)
					{
						var job = jobs[index++];
						if (meta[job.library][job.resource.uuid] === undefined)
						{
							if (job.library !== "geometries" || !serializeGeometry(job.resource))
							{
								meta[job.library][job.resource.uuid] = job.resource.toJSON(meta);
							}
						}
					}
					else
					{
						var entry = stack.pop();
						var object = entry.object;
						if (object.geometry && meta.geometries[object.geometry.uuid] === undefined)
						{
							serializeGeometry(object.geometry);
						}
						meta.skipChildren = object;
						var json = (object === program ? object.toJSON(meta, false) : object.toJSON(meta)).object;
						delete meta.skipChildren;
						if (entry.parent === data)
						{
							data.object = json;
						}
						else
						{
							entry.parent.children.push(json);
						}
						if (object.children.length > 0)
						{
							json.children = [];
							for (var i = object.children.length - 1; i >= 0; i--)
							{
								if (!object.children[i].locked)
								{
									stack.push({object: object.children[i], parent: json});
								}
							}
						}
					}
					if (performance.now() - start >= 8)
					{
						setTimeout(step, 0);
						return;
					}
				}

				for (var library of ResourceContainer.libraries)
				{
					data[library] = [];
					for (var key in meta[library])
					{
						var resource = meta[library][key];
						delete resource.metadata;
						data[library].push(resource);
					}
				}
				resolve(data);
			}
			catch (error)
			{
				reject(error);
			}
		}
		step();
	});
};

export {ProjectSerializer};
