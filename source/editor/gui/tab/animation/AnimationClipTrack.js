import {EventManager} from "../../../../core/utils/EventManager.js";
import {Locale} from "../../../locale/LocaleManager.js";
import {Editor} from "../../../Editor.js";
import {Component} from "../../../components/Component.js";
import {AnimationTrackButton} from "./AnimationTrackButton.js";
import {AnimationTrack} from "./AnimationTrack.js";
import {AnimationClipMenuBar} from "./AnimationClipMenuBar.js";
import {AnimationClipButton} from "./AnimationClipButton.js";

/**
 * Animation clip track contains all the elements of an animation track.
 *
 * Creates the animation clip button and option bar and all the tracks buttons and timegrids.
 *
 * @class AnimationClipTrack
 */
class AnimationClipTrack
{
	constructor(editor, animation)
	{
		this.editor = editor;
		this.animation = animation;

		var tracks = animation.tracks;

		var width = this.editor.zoom * animation.duration;
		var height = AnimationTrack.HEIGHT * tracks.length;

		var self = this;

		/**
		 * Button of the animation clip.
		 *
		 * @attribute button
		 * @type {AnimationClipButton}
		 */
		this.button = new AnimationClipButton(this.editor.info, this.editor, animation);

		/**
		 * Options of this animation clip track.
		 *
		 * @attribute options
		 * @type {AnimationClipMenuBar}
		 */
		this.options = new AnimationClipMenuBar(this.editor.tracks, this.editor, animation);

		var heading = document.createElement("div");
		heading.className = "animation-track-heading";
		heading.style.height = AnimationClipTrack.RULER_HEIGHT + "px";
		heading.textContent = Locale.attribute;
		this.editor.info.element.appendChild(heading);

		var timeline = new Component(this.editor.tracks, "div");
		this.timeline = timeline.element;
		this.timeline.className = "animation-clip-timeline";
		this.timeline.style.overflowX = "scroll";
		this.timeline.style.overflowY = "hidden";
		this.timeline.style.position = "relative";
		this.timeline.style.width = "100%";
		this.timeline.style.height = height + AnimationClipTrack.RULER_HEIGHT + AnimationClipTrack.SCROLLBAR_HEIGHT + "px";

		var content = new Component(timeline, "div");
		content.addClass("animation-clip-content");
		content.element.style.position = "relative";
		content.element.style.width = width + AnimationClipTrack.PADDING * 2 + "px";
		content.element.style.height = height + AnimationClipTrack.RULER_HEIGHT + "px";

		// Keep ruler labels readable at every zoom level.
		var interval = 64 / this.editor.zoom;
		var magnitude = Math.pow(10, Math.floor(Math.log10(interval)));
		var fraction = interval / magnitude;
		var step = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * magnitude;
		content.element.style.setProperty("--timeline-major-step", step * this.editor.zoom + "px");
		content.element.style.setProperty("--timeline-minor-step", step * this.editor.zoom / 5 + "px");
		content.element.style.setProperty("--timeline-row-height", AnimationTrack.HEIGHT + "px");

		var ruler = document.createElement("div");
		ruler.className = "animation-ruler";
		ruler.style.height = AnimationClipTrack.RULER_HEIGHT + "px";
		content.element.appendChild(ruler);
		for (var i = 0; i <= animation.duration / step; i++)
		{
			var label = document.createElement("span");
			label.style.left = AnimationClipTrack.PADDING + i * step * this.editor.zoom + "px";
			label.textContent = Number((i * step).toFixed(3)) + " s";
			ruler.appendChild(label);
		}

		/**
		 * Timeline grid styled with theme colors and zoom-dependent intervals.
		 *
		 * @attribute timegrid
		 * @type {HTMLCanvasElement}
		 */
		this.timegrid = document.createElement("canvas");
		this.timegrid.className = "animation-timegrid";
		this.timegrid.width = width + 1;
		this.timegrid.height = height + 1;
		this.timegrid.style.left = AnimationClipTrack.PADDING + "px";
		this.timegrid.style.top = AnimationClipTrack.RULER_HEIGHT + "px";
		content.element.appendChild(this.timegrid);

		var mouse = 0, initial = 0;

		// Seekbar
		this.seek = document.createElement("div");
		this.seek.className = "animation-playhead";
		this.seek.style.left = AnimationClipTrack.PADDING + "px";
		this.seek.onmousedown = function(event)
		{
			initial = self.editor.mixer._actions[self.editor.animations.indexOf(self)].time;
			mouse = event.clientX;

			self.manager.create();
		};
		content.element.appendChild(this.seek);

		// Seekbar manager
		this.manager = new EventManager();
		this.manager.add(window, "mousemove", function(event)
		{
			var time = initial + (event.clientX - mouse) / self.editor.zoom;

			if (time < 0)
			{
				time = 0;
			}
			else if (time > self.animation.duration)
			{
				time = self.animation.duration;
			}

			self.editor.mixer.setTime(time > 0 ? time : 0);

			Editor.gui.inspector.updateValues();
		});
		this.manager.add(window, "mouseup", function()
		{
			self.manager.destroy();
		});

		// Tracks
		for (var j = 0; j < tracks.length; j++)
		{
			var track = new AnimationTrack(content, this.editor, tracks[j]);
			track.position.set(AnimationClipTrack.PADDING, AnimationClipTrack.RULER_HEIGHT + j * AnimationTrack.HEIGHT);
			track.size.set(width, AnimationTrack.HEIGHT);
			track.updateInterface();

			var button = new AnimationTrackButton(this.editor.info, this.editor, animation, tracks[j], track);
			button.size.set(0, AnimationTrack.HEIGHT);
			button.updateInterface();
		}

		var spacer = document.createElement("div");
		spacer.className = "animation-clip-spacer";
		spacer.style.height = AnimationClipTrack.SCROLLBAR_HEIGHT + "px";
		this.editor.info.element.appendChild(spacer);
	}
}

/**
 * Height of the time ruler, in pixels.
 *
 * @attribute RULER_HEIGHT
 * @type {number}
 * @static
 */
AnimationClipTrack.RULER_HEIGHT = 26;

/**
 * Space around the first and last keyframes, in pixels.
 *
 * @attribute PADDING
 * @type {number}
 * @static
 */
AnimationClipTrack.PADDING = 12;

/**
 * Reserved height for each clip's horizontal scrollbar, in pixels.
 *
 * @attribute SCROLLBAR_HEIGHT
 * @type {number}
 * @static
 */
AnimationClipTrack.SCROLLBAR_HEIGHT = 10;

export {AnimationClipTrack};
