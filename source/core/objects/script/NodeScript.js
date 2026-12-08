import {Group} from "../misc/Group.js";

/**
 * Legacy node-script container retained for loading and saving existing projects.
 *
 * Graphs are preserved as serialized data without executing or editing their nodes.
 *
 * @class NodeScript
 * @extends {Group}
 * @module Script
 */
class NodeScript extends Group
{
	constructor()
	{
		super();

		this.type = "NodeScript";
		this.name = "script";

		/**
		 * Serialized node graph preserved for compatibility with existing projects.
		 *
		 * @attribute graph
		 * @type {Object}
		 */
		this.graph = {type: "NodeGraph", children: []};
	}

	/**
	 * Copy the legacy graph data along with the group and its children.
	 *
	 * @method copy
	 * @param {NodeScript} source Object to copy.
	 * @param {boolean} recursive Copy children recursively.
	 * @return {NodeScript} This object.
	 */
	copy(source, recursive)
	{
		super.copy(source, recursive);
		this.graph = JSON.parse(JSON.stringify(source.graph));
		return this;
	}

	/**
	 * Serialize the group while preserving its legacy graph data.
	 *
	 * @method toJSON
	 * @param {Object} meta Serialization metadata.
	 * @return {Object} Serialized object.
	 */
	toJSON(meta)
	{
		var data = super.toJSON(meta);

		data.object.graph = JSON.parse(JSON.stringify(this.graph));

		return data;
	}
}

export {NodeScript};
