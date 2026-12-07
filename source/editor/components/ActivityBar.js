import {Component} from "./Component.js";

/**
 * Compact, non-blocking status display for background operations.
 *
 * @class ActivityBar
 * @extends {Component}
 * @param {Component} parent Parent component.
 */
class ActivityBar extends Component
{
	constructor(parent)
	{
		super(parent, "div");
		this.addClass("activity-bar");
		this.element.setAttribute("role", "status");
		this.element.setAttribute("aria-live", "polite");
		this.element.setAttribute("aria-atomic", "true");

		/**
		 * Labels of operations that have not finished.
		 *
		 * @property tasks
		 * @type {Array}
		 */
		this.tasks = [];
		this.setVisibility(false);
	}

	/**
	 * Track an operation until its promise settles, including failures.
	 *
	 * @method run
	 * @param {string} label Operation label.
	 * @param {Function} callback Function returning the operation's result or promise.
	 * @return {Promise} Operation result.
	 */
	run(label, callback)
	{
		var task = {label: label};
		this.tasks.push(task);
		this.refresh();
		var self = this;

		function finish()
		{
			self.tasks.splice(self.tasks.indexOf(task), 1);
			self.refresh();
		}

		// Allow the status to paint before preparing worker data.
		return new Promise(function(resolve)
		{
			setTimeout(resolve, 16);
		}).then(callback).then(function(result)
		{
			finish();
			return result;
		}, function(error)
		{
			finish();
			throw error;
		});
	}

	/**
	 * Refresh the label and hide the bar when no work remains.
	 *
	 * @method refresh
	 */
	refresh()
	{
		this.setVisibility(this.tasks.length > 0);
		this.element.setAttribute("aria-busy", this.tasks.length > 0 ? "true" : "false");
		if (this.tasks.length > 0)
		{
			this.element.textContent = this.tasks[0].label + (this.tasks.length > 1 ? " (" + this.tasks.length + ")" : "");
		}
	}
}

export {ActivityBar};
