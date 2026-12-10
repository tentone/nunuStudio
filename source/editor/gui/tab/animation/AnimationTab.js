import {Timer as TTimer, VectorKeyframeTrack, AnimationClip, InterpolateLinear, QuaternionKeyframeTrack, BooleanKeyframeTrack, InterpolateDiscrete, ColorKeyframeTrack, NumberKeyframeTrack} from "three";
import {Locale} from "../../../locale/LocaleManager.js";
import {EventManager} from "../../../../core/utils/EventManager.js";
import {AnimationMixer} from "../../../../core/animation/AnimationMixer.js";
import {Global} from "../../../Global.js";
import {Editor} from "../../../Editor.js";
import {Text} from "../../../components/Text.js";
import {TabComponent} from "../../../components/tabs/TabComponent.js";
import {Slider} from "../../../components/input/Slider.js";
import {Division} from "../../../components/Division.js";
import {Component} from "../../../components/Component.js";
import {ButtonText} from "../../../components/buttons/ButtonText.js";
import {AnimationClipTrack} from "./AnimationClipTrack.js";

/**
 * The animation tab is used to display and edit object animations timelines.
 *
 * Animations can be composed of multiple tracks. A object can have multiple animations.
 *
 * Each track is composed of keyframes that represent the states of the animation.
 *
 * @class AnimationTab
 * @extends {AnimationTab}
 * @param {Component} parent
 */
class AnimationTab extends TabComponent 
{
	constructor(parent, closeable, container, index) 
	{
		super(parent, closeable, container, index, Locale.animation, Global.FILE_PATH + "icons/misc/animation.png");

		var self = this;
		this.addClass("animation-editor");

		this.mixer = null;
		this.object = null;
		this.clock = new TTimer();
	
		this.zoom = 120.0; // Pixels/sec
		this.animations = [];

		/**
		 * Menu bar where the options to create animation clip, and play the animation controls are located.
		 *
		 * @attribute bar
		 * @type {Component}
		 */
		this.bar = new Component(this, "div");
		this.bar.addClass("animation-toolbar");
		this.bar.size.set(0, 42);

		/**
		 * Add animation clip button.
		 *
		 * @attribute add
		 * @type {ButtonText}
		 */
		this.add = new ButtonText(this.bar);
		this.add.addClass("animation-add");
		this.add.size.set(106, 28);
		this.add.setText(Locale.add);
		this.add.updateInterface();
		this.add.setOnClick(function()
		{
			if (self.object !== null)
			{
				if (self.object.animations === undefined)
				{
					self.object.animations = [];
				}

				var clip = new AnimationClip(Locale.animation + self.object.animations.length, 3, []);
			
				// Object 3D
				if (self.object.isObject3D)
				{
					var position = new VectorKeyframeTrack(".position", [0], self.object.position.toArray());
					position.setInterpolation(InterpolateLinear);
					position.setColor("#FF0000");
					clip.tracks.push(position);

					var scale = new VectorKeyframeTrack(".scale", [0], self.object.scale.toArray());
					scale.setInterpolation(InterpolateLinear);
					scale.setColor("#00FF00");
					clip.tracks.push(scale);

					var quaternion = new QuaternionKeyframeTrack(".quaternion", [0], self.object.quaternion.toArray());
					quaternion.setInterpolation(InterpolateLinear);
					quaternion.setColor("#0000FF");
					clip.tracks.push(quaternion);
				
					var visible = new BooleanKeyframeTrack(".visible", [0], [self.object.visible]);
					visible.setInterpolation(InterpolateDiscrete);
					visible.setColor("#FFFF00");
					clip.tracks.push(visible);
				}
				// Material
				else if (self.object.isMaterial)
				{
					if (self.object.color !== undefined)
					{
						var color = new ColorKeyframeTrack(".color", [0], [self.object.color]);
						color.setInterpolation(InterpolateLinear);
						color.setColor("#00FF00");
						clip.tracks.push(color);
					}

					var opacity = new NumberKeyframeTrack(".opacity", [0], [self.object.opacity]);
					opacity.setInterpolation(InterpolateLinear);
					opacity.setColor("#FF0000");
					clip.tracks.push(opacity);
				}

				self.object.animations.push(clip);
				self.attach(self.object);
			}
			else
			{
				Editor.alert(Locale.selectObjectEditAnimation);
			}
		});

		this.play = new ButtonText(this.bar);
		this.play.addClass("animation-play");
		this.play.size.set(84, 28);
		this.play.setText(Locale.play);
		this.play.updateInterface();
		this.play.setOnClick(function()
		{
			if (self.mixer === null)
			{
				Editor.alert("No animation found!");
				return;
			}

			if (self.mixer.playing)
			{
				self.mixer.pause();
			}
			else
			{
				self.mixer.play();
			}
			self.updatePlayback();
		});

		this.stop = new ButtonText(this.bar);
		this.stop.addClass("animation-stop");
		this.stop.size.set(76, 28);
		this.stop.setText(Locale.stop);
		this.stop.updateInterface();
		this.stop.setOnClick(function()
		{
			if (self.mixer === null)
			{
				Editor.alert("No animation playing!");
				return;
			}

			self.mixer.stop();
			self.updatePlayback();
		});

		this.zoomText = new Text(this.bar);
		this.zoomText.addClass("animation-zoom-label");
		this.zoomText.setText(Locale.zoom);
		this.zoomText.size.set(40, 20);
		this.zoomText.updateSize();

		this.zoomSlider = new Slider(this.bar);
		this.zoomSlider.addClass("animation-zoom");
		this.zoomSlider.size.set(100, 20);
		this.zoomSlider.setStep(10);
		this.zoomSlider.setRange(20, 1000);
		this.zoomSlider.updateSize();
		this.zoomSlider.setValue(this.zoom);
		this.zoomSlider.setOnChange(function()
		{
			self.zoom = self.zoomSlider.getValue();
			self.createTimeline();
		});
		this.zoomSlider.text.style.right = "5px";

		var buttons = [this.add, this.play, this.stop];
		for (var i = 0; i < buttons.length; i++)
		{
			buttons[i].element.setAttribute("role", "button");
			buttons[i].element.tabIndex = 0;
			buttons[i].addEvent("keydown", function(event)
			{
				if (event.key === "Enter" || event.key === " ")
				{
					event.preventDefault();
					this.click();
				}
			});
		}
		this.updatePlayback();

		/**
		 * Timeline division (movable tab) occupies the hole tab except for the options bar.
		 *
		 * Contains the info on the left and tracks on right side.
		 *
		 * @property timeline
		 * @type {Component}
		 */
		this.timeline = new Component(this, "div");
		this.timeline.addClass("animation-timeline");
		this.timeline.element.style.overflowY = "auto";

		/**
		 * Information button tab.
		 *
		 * @property info
		 * @type {Division}
		 */
		this.info = new Division(this.timeline);
		this.info.addClass("animation-info");

		/**
		 * Tracks section.
		 *
		 * @property info
		 * @type {Division}
		 */
		this.tracks = new Division(this.timeline);
		this.tracks.addClass("animation-tracks");

		/**
		 * Text shown when there is no object selected to display animation timeline.
		 *
		 * @attribute emptyText
		 * @type {Text}
		 */
		this.emptyText = new Text(this);
		this.emptyText.addClass("animation-empty");
		this.emptyText.allowWordBreak(true);
		this.emptyText.setTextSize(12);
		this.emptyText.setTextColor("var(--color-light)");
		this.emptyText.setText(Locale.selectObjectEditAnimation);

		// Temporary variables for mouse movement
		var mouse = 0, initial = 0;

		/**
		 * Resize tab placed between the info and tracks divisions
		 *
		 * @property tab
		 * @type {Component}
		 */
		this.tab = document.createElement("div");
		this.tab.className = "animation-divider";
		this.tab.style.position = "absolute";
		this.tab.style.cursor = "e-resize";
		this.tab.style.width = "5px";
		this.tab.style.top = "0px";
		this.tab.style.height = "100%";
		this.tab.position = 250;
		this.timeline.element.appendChild(this.tab);

		this.tab.onmousedown = function(event)
		{
			mouse = event.clientX;
			initial = this.position;
			self.tabManager.create();
		};

		/** 
		 * Tab drag event manager.
		 *
		 * @property tabManager
		 * @type {EventManager}
		 */
		this.tabManager = new EventManager();
		this.tabManager.add(window, "mousemove", function(event)
		{
			self.tab.position = initial + (event.clientX - mouse);
			self.updateInterface();
		});
		this.tabManager.add(window, "mouseup", function()
		{
			self.tabManager.destroy();
		});
	}

	attach(object) 
	{
		this.object = object;

		if (this.object !== null)
		{
			this.createAnimationMixer();
			this.createTimeline();
		}
		else
		{
			this.clearAnimationMixer();
			this.clearTimeline();
		}

		this.updateInterface();
	}

	activate() 
	{
		super.activate();

		this.updateSelection();
	}

	deactivate() 
	{
		super.deactivate();

		if (this.mixer !== null && this.mixer.playing)
		{
			this.mixer.stop();
			this.updatePlayback();
		}
	}

	/**
	 * Synchronize the transport label and icon with animation playback.
	 *
	 * @method updatePlayback
	 */
	updatePlayback()
	{
		var playing = this.mixer !== null && this.mixer.playing;
		this.play.setText(playing ? Locale.pause : Locale.play);
		this.play.element.classList.toggle("playing", playing);
		this.play.element.setAttribute("aria-pressed", String(playing));
	}

	updateSelection() 
	{
		this.attach(Editor.selection.length > 0 ? Editor.selection[0] : null);
	}

	/**
	 * Clear animation mixer object.
	 *
	 * @method clearAnimationMixer
	 */
	clearAnimationMixer() 
	{
		if (this.mixer !== null)
		{
			this.mixer.stop();
			this.mixer.dispose();
			this.mixer = null;
			this.updatePlayback();
		}
	}

	/**
	 * Create a new animation mixer for the attached object.
	 *
	 * Destroy the old animation mixed and recreate a new one.
	 *
	 * @method createAnimationMixer
	 */
	createAnimationMixer(keepTime) 
	{
		var time = 0;

		// Remove old mixer
		if (this.mixer !== null)
		{
			if (keepTime)
			{
				time = this.mixer.time;
			}

			this.clearAnimationMixer();
		}

		// Check if the object has animations
		if (this.object !== null && this.object.animations !== undefined)
		{
			this.mixer = new AnimationMixer(this.object);
			this.mixer.createActions(this.object.animations);
			this.mixer.setTime(time);
		}
	}

	update() 
	{
		if (this.mixer !== null)
		{
			for (var i = 0; i < this.mixer._actions.length; i++)
			{
				this.animations[i].seek.style.left = AnimationClipTrack.PADDING + this.mixer._actions[i].time * this.zoom + "px";
			}

			this.mixer.update(this.clock.update().getDelta());

			// Update object panel when playing
			if (this.mixer.playing)
			{
				Editor.gui.inspector.updateValues();
			}
		}
	}

	/**
	 * Clear timeline GUI elements.
	 *
	 * @method clearTimeline
	 */
	clearTimeline() 
	{
		for (var i = 0; i < this.animations.length; i++)
		{
			this.animations[i].manager.destroy();
		}
		this.animations = [];
		this.tracks.removeAllChildren();
		this.info.removeAllChildren();
	}

	/**
	 * Create new timeline GUI elements remove the old ones from the tab.
	 *
	 * @method createTimeline
	 */
	createTimeline() 
	{
		this.clearTimeline();

		if (this.object !== null && this.object.animations !== undefined)
		{
			var animations = this.object.animations;

			for (var i = 0; i < animations.length; i++)
			{
				this.animations.push(new AnimationClipTrack(this, animations[i]));
			}
		}

		this.updateInterface();
	}

	/**
	 * Add a new keyframe to a specific track with a specific value.
	 *
	 * @method addKeyframe
	 * @param {Object} track
	 * @param {Object} value
	 */
	addKeyFrame(track, value) 
	{
		var attributes = track.name.split(".");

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

		value = value.toArray !== undefined ? value.toArray() : [value];

		// Check if there is already a keyframe with same time
		for (var i = 0; i < track.times.length; i++)
		{
			if (track.times[i] === this.mixer.time)
			{
				break;
			}
		}

		// If there is already a keyframe with time update values
		if (i < track.times.length)
		{
			var valueSize = track.getValueSize();
			var index = i * valueSize;

			for (var i = 0; i < valueSize; i++)
			{
				track.values[index] = value[i];
				index++;
			}
		}
		// Add new keyframe to track
		else
		{
			var times = [];
			for (var i = 0; i < track.times.length; i++)
			{
				times.push(track.times[i]);
			}
			times.push(this.mixer.time);

			var values = [];
			for (var i = 0; i < track.values.length; i++)
			{
				values.push(track.values[i]);
			}
			values = values.concat(value);

			track.times = new Float32Array(times);
			track.values = new Float32Array(values);

			track.sort();
		}
	}

	updateInterface() 
	{
		if (this.visible)
		{
			// Timeline
			this.timeline.position.set(0, this.bar.size.y);
			this.timeline.size.set(this.size.x, this.size.y - this.bar.size.y);
			this.timeline.updateInterface();

			// Keep both columns usable while resizing the tab or its divider.
			var width = this.timeline.element.clientWidth;
			if (width > 0)
			{
				this.tab.position = Math.max(Math.min(210, width * 0.45), Math.min(this.tab.position, width - 180));
			}

			// Tab
			this.tab.style.left = this.tab.position + "px";

			// Information
			this.info.size.set(this.tab.position, this.size.y - this.bar.size.y);
			this.info.updateInterface();
		
			// Tracks
			this.tracks.position.set(this.tab.position + 5, 0);
			this.tracks.size.set(Math.max(0, width - this.tracks.position.x), this.size.y - this.bar.size.y);
			this.tracks.updateInterface();
		
			// Empty text
			var empty = this.object === null || this.object.animations === undefined || this.object.animations.length === 0;
			this.emptyText.setText(this.object === null ? Locale.selectObjectEditAnimation : Locale.noAnimations);
			this.emptyText.setVisibility(empty);
			this.emptyText.position.set(0, this.bar.size.y);
			this.emptyText.size.set(this.size.x, this.size.y - this.bar.size.y);
			this.emptyText.updateInterface();

			// Element
			this.element.style.display = "block";
			this.element.style.top = this.position.y + "px";
			this.element.style.left = this.position.x + "px";
			this.element.style.width = this.size.x + "px";
			this.element.style.height = this.size.y + "px";
		}
		else
		{
			this.element.style.display = "none";
		}
	}

}

export {AnimationTab};
