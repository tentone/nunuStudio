import {LoopOnce, LoopRepeat, LoopPingPong} from "three";
import {Locale} from "../../../locale/LocaleManager.js";
import {Text} from "../../../components/Text.js";
import {NumberBox} from "../../../components/input/NumberBox.js";
import {DropdownList} from "../../../components/input/DropdownList.js";
import {CheckBox} from "../../../components/input/CheckBox.js";
import {Component} from "../../../components/Component.js";

/**
 * Animation tab menu bar with options to set the properties of the animation clip.
 *
 * @class AnimationClipMenuBar
 * @extends {Component}
 */
class AnimationClipMenuBar extends Component 
{
	constructor(parent, editor, animation) 
	{
		super(parent, "div");

		this.addClass("animation-clip-options");
		this.element.style.position = "relative";
		this.element.style.width = "100%";
		this.element.style.height = "38px";

		this.editor = editor;
		this.animation = animation;

		var self = this;

		var text = new Text(this);
		text.addClass("animation-clip-label");
		text.position.set(5, 5);
		text.size.set(50, 20);
		text.setText(Locale.enabled);
		text.updateInterface();

		this.enabled = new CheckBox(this);
		this.enabled.element.title = Locale.enabled;
		this.enabled.position.set(55, 5);
		this.enabled.size.set(18, 18);
		this.enabled.updateInterface();
		this.enabled.setOnChange(function()
		{
			self.animation.enabled = self.enabled.getValue();
			self.editor.createAnimationMixer(true);
		});

		var text = new Text(this);
		text.position.set(70, 5);
		text.addClass("animation-clip-label");
		text.size.set(100, 20);
		text.setText(Locale.duration);
		text.updateInterface();

		this.duration = new NumberBox(this);
		this.duration.element.setAttribute("aria-label", Locale.duration);
		this.duration.element.title = Locale.duration;
		this.duration.position.set(150, 5);
		this.duration.size.set(60, 18);
		this.duration.updateInterface();
		this.duration.setOnChange(function()
		{
			self.animation.duration = self.duration.getValue();
			self.editor.createTimeline();
			self.editor.createAnimationMixer();
		});

		var text = new Text(this);
		text.position.set(190, 5);
		text.addClass("animation-clip-label");
		text.size.set(100, 20);
		text.setText(Locale.loop);
		text.updateInterface();

		this.loop = new DropdownList(this);
		this.loop.select.setAttribute("aria-label", Locale.loop);
		this.loop.select.title = Locale.loop;
		this.loop.position.set(260, 5);
		this.loop.size.set(102, 24);
		this.loop.addValue("Once", LoopOnce);
		this.loop.addValue(Locale.repeat, LoopRepeat);
		this.loop.addValue("PingPong", LoopPingPong);
		this.loop.updateInterface();
		this.loop.setOnChange(function()
		{
			self.animation.loop = self.loop.getValue();
			self.editor.createAnimationMixer(true);
		});

		var text = new Text(this);
		text.position.set(335, 5);
		text.addClass("animation-clip-label");
		text.size.set(100, 20);
		text.setText(Locale.speed);
		text.updateInterface();

		this.timeScale = new NumberBox(this);
		this.timeScale.element.setAttribute("aria-label", Locale.speed);
		this.timeScale.element.title = Locale.speed;
		this.timeScale.position.set(410, 5);
		this.timeScale.size.set(60, 18);
		this.timeScale.updateInterface();
		this.timeScale.setOnChange(function()
		{
			self.animation.timeScale = self.timeScale.getValue();
			self.editor.createAnimationMixer(true);
		});

		this.updateAnimation();
	}

	updateAnimation() 
	{
		this.loop.setValue(this.animation.loop);
		this.timeScale.setValue(this.animation.timeScale);
		this.duration.setValue(this.animation.duration);
		this.enabled.setValue(this.animation.enabled);
	}

	updateInterface() {}

}
export {AnimationClipMenuBar};
