import {Component} from "../../../components/Component.js";
import {AnimationKeyframe} from "./AnimationKeyframe.js";

class AnimationTrack extends Component 
{
	constructor(parent, editor, track) 
	{
		super(parent, "div");
		this.addClass("animation-track");

		this.editor = editor;
		this.track = track;

		this.createKeyframes();
	}

	updateKeyframes() 
	{
		this.removeAllChildren();
		this.createKeyframes();
	}

	createKeyframes() 
	{
		var times = this.track.times;

		for (var k = 0; k < times.length; k++)
		{
			var key = new AnimationKeyframe(this, this.editor, this, this.track, k);
			key.size.set(16, AnimationTrack.HEIGHT);
			key.position.set(this.editor.zoom * times[k] - 8, 0);
			key.updateInterface();
		}
	}

}

/**
 * Height shared by each track and its property controls, in pixels.
 *
 * @attribute HEIGHT
 * @type {number}
 * @static
 */
AnimationTrack.HEIGHT = 32;

export {AnimationTrack};
