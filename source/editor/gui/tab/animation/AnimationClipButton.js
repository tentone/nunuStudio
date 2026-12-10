import {VectorKeyframeTrack, InterpolateLinear, Color, ColorKeyframeTrack, QuaternionKeyframeTrack, StringKeyframeTrack, InterpolateDiscrete, BooleanKeyframeTrack, NumberKeyframeTrack} from "three";
import {Locale} from "../../../locale/LocaleManager.js";
import {MathUtils} from "../../../../core/utils/MathUtils.js";
import {ChangeAction} from "../../../history/action/ChangeAction.js";
import {Editor} from "../../../Editor.js";
import {ContextMenu} from "../../../components/dropdown/ContextMenu.js";
import {DocumentBody} from "../../../components/DocumentBody.js";
import {Component} from "../../../components/Component.js";

/**
 * Button displyed on the left side that contains the name of the animation track.
 *
 * Each animation has multiple attribute tracks.
 *
 * @class AnimationClipButton
 * @extends {Component}
 */
class AnimationClipButton extends Component 
{
	constructor(parent, editor, animation) 
	{
		super(parent, "div");
		this.addClass("animation-clip-button");

		this.element.style.position = "relative";
		this.element.style.width = "100%";
		this.element.style.height = "38px";

		this.editor = editor;
		this.animation = animation;

		var self = this;

		this.element.oncontextmenu = function(event)
		{
			var animation = self.animation;
			var object = self.editor.object;

			var context = new ContextMenu(DocumentBody);
			context.size.set(150, 20);
			context.position.set(event.clientX, event.clientY);
			context.addOption(Locale.rename, function()
			{
				var value = Editor.prompt("Rename animation", animation.name);
				if (value !== null && value !== "")
				{
					Editor.addAction(new ChangeAction(animation, "name", value));
					self.updateAnimation();
				}
			});
			context.addOption("Add track", function()
			{
				var attribute = Editor.prompt(Locale.attribute);
				if (!attribute.startsWith("."))
				{
					attribute = "." + attribute;
				}

				var attributes = attribute.split(".");
				var value = object;

				for (var i = 0; i < attributes.length; i++)
				{
					if (attributes !== "")
					{
						var newValue = value[attributes[i]];
					
						if (newValue !== undefined)
						{
							value = newValue;
						}
					}
				}

				if (value === object)
				{
					Editor.alert("Attribute not found");
				}

				if (value.isVector3)
				{
					var track = new VectorKeyframeTrack(attribute, [0], value.toArray());
					track.setInterpolation(InterpolateLinear);
				}
				else if (value instanceof Color)
				{
					var track = new ColorKeyframeTrack(attribute, [0], value.toArray());
					track.setInterpolation(InterpolateLinear);
				}
				else if (value.isQuaternion)
				{
					var track = new QuaternionKeyframeTrack(attribute, [0], value.toArray());
					track.setInterpolation(InterpolateLinear);
				}
				else if (typeof value === "string")
				{
					var track = new StringKeyframeTrack(attribute, [0], [value]);
					track.setInterpolation(InterpolateDiscrete);
				}
				else if (typeof value === "boolean")
				{
					var track = new BooleanKeyframeTrack(attribute, [0], [value]);
					track.setInterpolation(InterpolateDiscrete);
				}
				else if (typeof value === "number")
				{
					var track = new NumberKeyframeTrack(attribute, [0], [value]);
					track.setInterpolation(InterpolateLinear);
				}
				else
				{
					console.warn("nunuStudio: Attribute it no animable", value);
					Editor.alert("Attribute is not animable");
					return;
				}

				track.setColor(MathUtils.randomColor());
				animation.tracks.push(track);
				self.editor.createTimeline();
				self.editor.createAnimationMixer();
			});
			context.addOption(Locale.delete, function()
			{
				if (!Editor.confirm("Delete animation?"))
				{
					return;
				}

				var index = object.animations.indexOf(animation);
				if (index !== -1)
				{
					object.animations.splice(index, 1);
				}
				else
				{
					Editor.alert("Unable to delete animation");
				}

				self.editor.createTimeline();
				self.editor.createAnimationMixer();
			});
			context.updateInterface();
		};

		this.name = document.createElement("div");
		this.name.className = "animation-clip-name";
		this.element.appendChild(this.name);

		this.updateAnimation();
	}

	updateAnimation() 
	{
		this.name.textContent = this.animation.name;
		this.element.title = this.animation.name;
	}

	updateInterface() {}

}
export {AnimationClipButton};
