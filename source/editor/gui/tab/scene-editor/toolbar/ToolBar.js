import {Locale} from "../../../../locale/LocaleManager.js";
import {SceneEditor} from "../SceneEditor.js";
import {Global} from "../../../../Global.js";
import {Component} from "../../../../components/Component.js";
import {ToolBarGroup} from "./ToolBarGroup.js";

/**
 * The tool bar is used to store tool groups.
 * 
 * Tools are organized by category, the toolbar size is automatically calculated from the amount of elements.
 * 
 * @class ToolBar
 * @extends {Component}
 * @param {Component} parent Parent element.
 */
class ToolBar extends Component 
{
	constructor(parent) 
	{
		super(parent, "div");

		this.setStyle("overflow", "visible");

		/**
		 * Spacing in px between the tool groups.
		 * 
		 * @attribute spacing
		 * @type {Number}
		 */
		this.spacing = 10;

		/**
		 * Groups contained inside this tool bar.
		 * 
		 * @attribute groups
		 * @type {Array}
		 */
		this.groups = [];
	
		this.size.y = 45;

		var self = this;

		var tool = this.addGroup();
		this.select = tool.addToggleOption(Locale.select + " (CTRL+1)", Global.FILE_PATH + "icons/tools/select.png", function()
		{
			self.parent.selectTool(SceneEditor.SELECT);
		});
		this.move = tool.addToggleOption(Locale.move + " (CTRL+2)", Global.FILE_PATH + "icons/tools/move.png", function()
		{
			self.parent.selectTool(SceneEditor.MOVE);
		});
		this.scale = tool.addToggleOption(Locale.scale + " (CTRL+3)", Global.FILE_PATH + "icons/tools/resize.png", function()
		{
			self.parent.selectTool(SceneEditor.SCALE);
		});
		this.rotate = tool.addToggleOption(Locale.rotate + " (CTRL+4)", Global.FILE_PATH + "icons/tools/rotate.png", function()
		{
			self.parent.selectTool(SceneEditor.ROTATE);
		});
		var measurements = this.addGroup();
		this.measureDistance = measurements.addToggleOption(Locale.measureDistance + " (CTRL+5)", Global.FILE_PATH + "icons/misc/ruler.png", function()
		{
			self.parent.selectTool(SceneEditor.MEASURE_DISTANCE);
		});
		this.measureArea = measurements.addToggleOption(Locale.measureArea + " (CTRL+6)", Global.FILE_PATH + "icons/tools/measure-area.svg", function()
		{
			self.parent.selectTool(SceneEditor.MEASURE_AREA);
		});
		this.measureAngle = measurements.addToggleOption(Locale.measureAngle + " (CTRL+7)", Global.FILE_PATH + "icons/tools/measure-angle.svg", function()
		{
			self.parent.selectTool(SceneEditor.MEASURE_ANGLE);
		});
		this.clearMeasurements = measurements.addOption(Locale.clearMeasurements, Global.FILE_PATH + "icons/misc/delete.png", function()
		{
			self.parent.clearMeasurements();
		});

		var zoom = this.addGroup();
		this.zoom = zoom.addOption(Locale.focusObject + " (CTRL+F)", Global.FILE_PATH + "icons/misc/focus.png", function()
		{
			self.parent.focusObject();
		});

		this.updateGroups();
	}

	selectTool(tool) 
	{
		this.select.setSelected(tool === SceneEditor.SELECT);
		this.move.setSelected(tool === SceneEditor.MOVE);
		this.scale.setSelected(tool === SceneEditor.SCALE);
		this.rotate.setSelected(tool === SceneEditor.ROTATE);
		this.measureDistance.setSelected(tool === SceneEditor.MEASURE_DISTANCE);
		this.measureArea.setSelected(tool === SceneEditor.MEASURE_AREA);
		this.measureAngle.setSelected(tool === SceneEditor.MEASURE_ANGLE);
	}

	/**
	 * Add new group to this tool bar.
	 *
	 * @method addGroup
	 * @return {ToolBarGroup} The new group created.
	 */
	addGroup() 
	{
		var group = new ToolBarGroup(this);
		group.size.y = this.size.y;
		this.groups.push(group);
		return group;
	}

	/**
	 * Update the groups position and recalculate the bar size.
	 *
	 * Should be manually called after adding new elements to the toolbar.
	 * 
	 * @method updateGroups
	 */
	updateGroups() 
	{
		this.size.x = 0;

		for (var i = 0; i < this.groups.length; i++)
		{
			this.groups[i].position.x = this.size.x;
			this.groups[i].updateInterface();

			this.size.x += this.groups[i].size.x;
	
			if (i + 1 < this.groups.length)
			{
				this.size.x += this.spacing;
			}
		}
	}

}

export {ToolBar};
