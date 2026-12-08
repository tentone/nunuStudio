import {Texture, Material, Matrix4, Matrix3} from "three";
import {Locale} from "../../../locale/LocaleManager.js";
import {Image} from "../../../../core/resources/Image.js";
import {TextureRenderer} from "../../preview/TextureRenderer.js";
import {MaterialRenderer} from "../../preview/MaterialRenderer.js";
import {Global} from "../../../Global.js";
import {Editor} from "../../../Editor.js";
import {TabComponent} from "../../../components/tabs/TabComponent.js";
import {SearchBox} from "../../../components/SearchBox.js";
import {ContextMenu} from "../../../components/dropdown/ContextMenu.js";
import {DocumentBody} from "../../../components/DocumentBody.js";
import {Component} from "../../../components/Component.js";
import {ButtonText} from "../../../components/buttons/ButtonText.js";
import {ConsoleInspector} from "./ConsoleInspector.js";
import {ConsoleSuggestions} from "./ConsoleSuggestions.js";

/**
 * Console tab is used for the user to access the system console output (that can be also accessed from the dev tools console).
 *
 * It is also possible to test some JS code directly on the console and navigate the project resources here.
 *
 * @class ConsoleTab
 * @extends {TabComponent}
 */
class ConsoleTab extends TabComponent 
{
	constructor(parent, closeable, container, index) 
	{
		super(parent, closeable, container, index, Locale.console, Global.FILE_PATH + "icons/misc/console.png");

		var self = this;

		/**
		 * History of the last commands written into the console.
		 *
		 * Can be navigate to view previously used commands.
		 * 
		 * @attribute history
		 * @type {Array}
		 */
		this.history = [];

		/**
		 * Retained output entries, bounded to keep long sessions responsive.
		 *
		 * @property entries
		 * @type {Array}
		 */
		this.entries = [];

		/**
		 * History pointer for navigation of the history using the up arrow in the console input box.
		 * 
		 * @attribute historyPointer
		 * @type {number}
		 */
		this.historyPointer = 0;

		/**
		 * Unsubmitted input preserved while navigating command history.
		 *
		 * @property historyDraft
		 * @type {string}
		 */
		this.historyDraft = "";

		/**
		 * Open message group containers.
		 *
		 * @property groups
		 * @type {Array}
		 */
		this.groups = [];

		/**
		 * Start times for named console timers.
		 *
		 * @property timers
		 * @type {Map}
		 */
		this.timers = new Map();

		/**
		 * Named console counters.
		 *
		 * @property counters
		 * @type {Map}
		 */
		this.counters = new Map();

		/**
		 * Installed wrappers, used to restore only handlers owned by this tab.
		 *
		 * @property wrappers
		 * @type {Object}
		 */
		this.wrappers = {};

		/**
		 * Stores a pointer to the original console functions.
		 *
		 * Used to enable and disable the virtual console.
		 *
		 * @attribute handlers
		 * @type {Object}
		 */
		this.handlers = {};
		["log", "info", "debug", "warn", "error", "clear", "dir", "dirxml", "table", "trace", "assert", "group", "groupCollapsed", "groupEnd", "count", "countReset", "time", "timeLog", "timeEnd"].forEach(function(method)
		{
			self.handlers[method] = window.console[method];
		});

		/**
		 * Indicates if the virtual console is enable or disable.
		 *
		 * @attribute enable
		 * @type {boolean} 
		 */
		this.enabled = false;

		/**
		 * Global failures captured without replacing the browser's error handlers.
		 *
		 * @property onError
		 * @type {Function}
		 */
		this.onError = function(event)
		{
			self.error([event.error || event.message + " (" + event.filename + ":" + event.lineno + ":" + event.colno + ")"]);
		};
		this.onRejection = function(event)
		{
			self.error([Locale.consoleUnhandledRejection, event.reason]);
		};

		/**
		 * Toolbar containing output controls.
		 *
		 * @property bar
		 * @type {Component}
		 */
		this.bar = new Component(this);
		this.bar.element.style.backgroundColor = "var(--bar-color)";
		var clear = new ButtonText(this.bar);
		clear.setText(Locale.clear);
		clear.size.set(60, 25);
		clear.updateInterface();
		clear.setOnClick(function() {self.clear();});

		/**
		 * Search box to filter console content.
		 *
		 * @property search
		 * @type {SearchBox}
		 */
		this.search = new SearchBox(this.bar);
		this.search.setMode(Component.TOP_RIGHT);
		this.search.size.set(200, 25);
		this.search.position.set(1, 0);
		this.search.updateInterface();
		this.search.setOnChange(function()
		{
			self.filterByName(self.search.search.getText());
		});

		/**
		 * Console content division, where the messages are displayed.
		 *
		 * @attribute console
		 * @type {Component}
		 */
		this.content = document.createElement("div");
		this.content.className = "console-content";
		this.content.style.position = "absolute";
		this.content.style.overflow = "auto";
		this.content.style.top = "25px";
		this.content.style.left = "0px";
		this.content.oncontextmenu = function(event)
		{
			var context = new ContextMenu(DocumentBody);
			context.size.set(150, 20);
			context.position.set(event.clientX, event.clientY);
		
			context.addOption(Locale.clear, function()
			{
				console.clear();
			});

			context.addOption(self.enabled ? Locale.disable : Locale.enable, function()
			{
				self.useConsole(!self.enabled);
			});

			context.updateInterface();
		};
		this.element.appendChild(this.content);

		/**
		 * Console input code division, where the user inserts JS code.
		 *
		 * @attribute input
		 * @type {DOM} 
		 */
		this.input = document.createElement("div");
		this.input.style.position = "absolute";
		this.input.style.overflow = "auto";
		this.input.style.bottom = "0px";
		this.input.style.left = "0px";
		this.element.appendChild(this.input);

		/**
		 * Command input division, shown as a codemirror code editor division for docs and hint access.
		 *
		 * @attribute code
		 * @type {CodeMirror}
		 */
		this.code = new CodeMirror(this.input, {
			dragDrop: false,
			firstLineNumber: 1,
			indentUnit: 0,
			indentWithTabs: false,
			keyMap: Editor.settings.code.keymap,
			lineNumbers: false,
			lineWrapping: true,
			matchBrackets: true,
			mode: "javascript",
			styleActiveLine: false,
			styleSelectedText: false,
			tabSize: Editor.settings.code.tabSize,
			theme: Editor.settings.code.theme,
			undoDepth: 0,
			value: "",
			viewportMargin: 1,
			wholeLineUpdateBefore: false,
			showMatchesOnScrollbar: false,
			lint: false,
			hintOptions: {completeSingle: false}
		});

		/**
		 * Tern server used to provide code analysis.
		 *
		 * @attribute server
		 * @type {CodeMirror.TernServer}
		 */
		this.server = new CodeMirror.TernServer(
			{
				caseInsensitive: false,
				defs: Editor.ternDefinitions
			});
		this.code.getInputField().setAttribute("aria-label", Locale.consoleCommand);
		this.input.title = Locale.consoleShortcuts;

		var hint = function(cm, callback)
		{
			ConsoleSuggestions.getHints(cm, callback, self.server);
		};
		hint.async = true;
		this.code.setOption("hintOptions", {hint: hint, completeSingle: false});

		this.code.on("inputRead", function(cm, change)
		{
			if (change.origin !== "complete" && /[$\w.]$/.test(change.text.join("\n")) && !cm.state.completionActive)
			{
				cm.showHint();
			}
		});
		this.code.on("changes", function()
		{
			self.updateSize();
		});

		this.code.setOption("extraKeys",
			{
				"Enter": function()
				{
					self.runCommand(self.code.getValue());
					self.code.setValue("");
				},
				"Shift-Enter": "newlineAndIndent",
				"Ctrl-Space": function(cm) {cm.showHint();},
				"Tab": function(cm) {cm.showHint();},
				"Up": function(cm) {return self.navigateHistory(cm, -1);},
				"Down": function(cm) {return self.navigateHistory(cm, 1);},
				"Ctrl-L": function() {self.clear();}
			});

		this.input.oncontextmenu = function(event)
		{
			var context = new ContextMenu(DocumentBody);
			context.size.set(130, 20);
			context.position.set(event.clientX, event.clientY);
		
			context.addOption(Locale.copy, function()
			{
				var text = self.code.getSelection();
				if (text !== "")
				{
					Editor.clipboard.set(text, "text");
				}
			});
			context.addOption(Locale.cut, function()
			{
				var text = self.code.getSelection();
				if (text !== "")
				{
					Editor.clipboard.set(text, "text");
					self.code.replaceSelection("");
				}
			});
			context.addOption(Locale.paste, function()
			{
				self.code.replaceSelection(Editor.clipboard.get("text"));
			});
		
			context.updateInterface();
		};

		this.useConsole(true);
	}

	/**
	 * Navigate history at the first or last input line, preserving the current draft.
	 *
	 * @method navigateHistory
	 * @param {CodeMirror} code Command editor.
	 * @param {number} direction History direction.
	 * @return {Object} CodeMirror.Pass when ordinary cursor movement is needed.
	 */
	navigateHistory(code, direction)
	{
		var cursor = code.getCursor();
		if (this.history.length === 0 || code.somethingSelected() || direction < 0 && cursor.line !== 0 || direction > 0 && cursor.line !== code.lastLine())
		{
			return CodeMirror.Pass;
		}
		if (this.historyPointer === this.history.length)
		{
			this.historyDraft = code.getValue();
		}
		this.historyPointer = Math.max(0, Math.min(this.history.length, this.historyPointer + direction));
		code.setValue(this.historyPointer === this.history.length ? this.historyDraft : this.history[this.historyPointer]);
		code.setCursor(code.lineCount() - 1, code.getLine(code.lineCount() - 1).length);
	}

	/**
	 * Evaluate a command in the global application scope and display its result.
	 *
	 * @method runCommand
	 * @param {string} code JavaScript command.
	 */
	runCommand(code)
	{
		if (code.trim() === "")
		{
			return;
		}
		var command = document.createElement("span");
		CodeMirror.runMode(code, "javascript", command);
		this.write([], "command", command);
		if (this.history[this.history.length - 1] !== code)
		{
			this.history.push(code);
		}
		this.historyPointer = this.history.length;
		this.historyDraft = "";
		try
		{
			window.program = Editor.program;
			this.write([eval.call(window, code)], "result");
		}
		catch (error)
		{
			console.error(error);
		}
	}

	/**
	 * Install or restore console methods and global error listeners.
	 *
	 * Native logging always receives the original arguments, even if inspection fails.
	 *
	 * @method useConsole
	 * @param {boolean} enabled Whether to capture browser console calls.
	 */
	useConsole(enabled)
	{
		if (this.enabled === enabled)
		{
			return;
		}
		this.enabled = enabled;
		var self = this;
		Object.keys(this.handlers).forEach(function(method)
		{
			if (enabled)
			{
				self.handlers[method] = window.console[method];
				self.wrappers[method] = function()
				{
					var args = Array.prototype.slice.call(arguments);
					var native = self.handlers[method];
					var result = typeof native === "function" ? native.apply(window.console, args) : null;
					if (!self.capturing)
					{
						self.capturing = true;
						try
						{
							self.capture(method, args);
						}
						catch (error)
						{
							self.handlers.error.call(window.console, error);
						}
						finally
						{
							self.capturing = false;
						}
					}
					return result;
				};
				window.console[method] = self.wrappers[method];
			}
			else if (window.console[method] === self.wrappers[method])
			{
				window.console[method] = self.handlers[method];
			}
		});
		if (enabled)
		{
			window.addEventListener("error", this.onError);
			window.addEventListener("unhandledrejection", this.onRejection);
		}
		else
		{
			window.removeEventListener("error", this.onError);
			window.removeEventListener("unhandledrejection", this.onRejection);
			this.groups = [];
			this.timers.clear();
			this.counters.clear();
		}
	}

	/**
	 * Handle the supported Console API methods.
	 *
	 * @method capture
	 * @param {string} method Console method.
	 * @param {Array} args Original arguments.
	 */
	capture(method, args)
	{
		if (method === "clear")
		{
			this.clear();
		}
		else if (method === "assert")
		{
			if (!args[0])
			{
				this.write([Locale.consoleAssertion].concat(ConsoleInspector.formatArguments(args.slice(1))), "error");
			}
		}
		else if (method === "groupEnd")
		{
			this.groups.pop();
		}
		else if (method === "group" || method === "groupCollapsed")
		{
			var entry = this.write(args, "group-entry");
			var group = document.createElement("details");
			group.className = "console-group";
			group.open = method === "group";
			var summary = document.createElement("summary");
			summary.appendChild(entry.firstChild);
			group.appendChild(summary);
			var content = document.createElement("div");
			content.className = "console-group-content";
			group.appendChild(content);
			entry.appendChild(group);
			this.groups.push(content);
		}
		else if (method === "table")
		{
			this.write([], "log", ConsoleInspector.createTable(args[0], args[1]));
		}
		else if (method === "count" || method === "countReset")
		{
			var label = args.length === 0 ? "default" : String(args[0]);
			if (method === "countReset")
			{
				if (this.counters.has(label))
				{
					this.counters.delete(label);
				}
				else
				{
					this.warn([Locale.consoleCounterMissing, label]);
				}
			}
			else
			{
				var count = (this.counters.get(label) || 0) + 1;
				this.counters.set(label, count);
				this.write([label + ": " + count], "log");
			}
		}
		else if (method === "time" || method === "timeLog" || method === "timeEnd")
		{
			var label = args.length === 0 ? "default" : String(args[0]);
			if (method === "time")
			{
				if (!this.timers.has(label))
				{
					this.timers.set(label, performance.now());
				}
				else
				{
					this.warn([Locale.consoleTimerExists, label]);
				}
			}
			else if (this.timers.has(label))
			{
				this.write([label + ": " + (performance.now() - this.timers.get(label)).toFixed(3) + " ms"].concat(args.slice(1)), "log");
				if (method === "timeEnd")
				{
					this.timers.delete(label);
				}
			}
			else
			{
				this.warn([Locale.consoleTimerMissing, label]);
			}
		}
		else if (method === "trace")
		{
			this.write(args.concat([ConsoleTab.getStackTrace().slice(2).join("\n")]), "log");
		}
		else
		{
			this.write(args, method);
		}
	}

	/**
	 * Append one entry per call, preserving arguments and the reader's scroll position.
	 *
	 * @method write
	 * @param {Array} args Values to display.
	 * @param {string} level Message level.
	 * @param {Element} node Optional preformatted content.
	 * @return {Element} Console entry.
	 */
	write(args, level, node)
	{
		var follow = this.content.scrollHeight - this.content.scrollTop - this.content.clientHeight < 30;
		var entry = document.createElement("div");
		entry.className = "console-entry console-" + level;
		var values = document.createElement("div");
		values.className = "console-arguments";
		if (node)
		{
			values.appendChild(node);
		}
		else
		{
			ConsoleInspector.formatArguments(args).forEach(function(value)
			{
				values.appendChild(ConsoleTab.createMessage(value));
			});
		}
		entry.appendChild(values);
		if (this.entries.length >= 1000)
		{
			this.entries.shift().remove();
		}
		while (this.groups.length > 0 && !this.content.contains(this.groups[this.groups.length - 1]))
		{
			this.groups.pop();
		}
		var parent = this.groups.length > 0 ? this.groups[this.groups.length - 1] : this.content;
		parent.appendChild(entry);
		this.entries.push(entry);
		var search = this.search.search.getText();
		if (search !== "")
		{
			this.filterByName(search);
		}
		if (follow)
		{
			this.content.scrollTop = this.content.scrollHeight;
		}
		return entry;
	}

	/**
	 * Display an ordinary console message.
	 *
	 * @method log
	 * @param {Array} args Console arguments.
	 */
	log(args)
	{
		this.write(args, "log");
	}

	/**
	 * Display a console warning.
	 *
	 * @method warn
	 * @param {Array} args Console arguments.
	 */
	warn(args)
	{
		this.write(args, "warn");
	}

	/**
	 * Display a console error, retaining its stack and properties.
	 *
	 * @method error
	 * @param {Array} args Console arguments.
	 */
	error(args)
	{
		this.write(args, "error");
	}

	/**
	 * Filter existing and incoming entries, retaining matching group paths.
	 *
	 * @method filterByName
	 * @param {string} text Search text.
	 */
	filterByName(text)
	{
		text = text.toLowerCase();
		this.entries.forEach(function(entry)
		{
			entry.style.display = text === "" || entry.textContent.toLowerCase().indexOf(text) !== -1 ? "" : "none";
			var group = entry.querySelector(".console-group");
			if (group !== null)
			{
				if (text !== "")
				{
					if (group.consoleOpen === undefined)
					{
						group.consoleOpen = group.open;
					}
					group.open = true;
				}
				else if (group.consoleOpen !== undefined)
				{
					group.open = group.consoleOpen;
					delete group.consoleOpen;
				}
			}
		});
	}

	/**
	 * Clear output and group nesting while preserving command history.
	 *
	 * @method clear
	 */
	clear()
	{
		this.content.textContent = "";
		this.groups = [];
		this.entries = [];
	}

	destroy()
	{
		this.useConsole(false);
		this.code.closeHint();
		this.server.destroy();
		this.clear();
		super.destroy();
	}

	updateSize() 
	{
		super.updateSize();

		var inputHeight = Math.min(120, Math.max(30, this.code.lineCount() * this.code.defaultTextHeight() + 10));
		this.bar.size.set(this.size.x, 25);
		this.bar.updateInterface();
		this.search.size.x = Math.min(200, Math.max(50, this.size.x - 65));
		this.search.updateInterface();
		this.content.style.height = Math.max(0, this.size.y - inputHeight - 25) + "px";
		this.content.style.width = this.size.x + "px";

		this.input.style.height = inputHeight + "px";
		this.input.style.width = this.size.x + "px";
		this.code.setSize(this.size.x, inputHeight);
	}

}

/**
 * Get stack trace up until the point that this method was called.
 *
 * Includes the place were this method was called.
 *
 * Result is returned as a array of strings and may be different from browser to browser.
 *
 * @static
 * @method getStackTrace
 */
ConsoleTab.getStackTrace = function()
{
	var stack;

	try
	{
		throw new Error("");
	}
	catch (error)
	{
		stack = error.stack || "";
		stack = stack.split("\n").map(function(line)
		{
			return line.trim();
		});
		return stack.splice(stack[0] === "Error" ? 2 : 1);
	}
};

/**
 * Create the existing engine-specific resource, vector or matrix preview.
 * 
 * @static
 * @method createPreview
 * @param {Object} object Object to be logged into the console.
 * @return {Element} Element created.
 */
ConsoleTab.createPreview = function(object)
{
	var log = document.createElement("div");
	log.style.width = "100%";
	log.style.color = "var(--color-light)";
	var flags = ["isVector2", "isVector3", "isVector4", "isQuaternion"].map(function(key)
	{
		var descriptor = ConsoleInspector.getDescriptor(object, key);
		return descriptor !== null && descriptor.value === true;
	});

	if (object instanceof Image)
	{
		var preview = document.createElement("img");
		preview.src = object.data;
		preview.height = 70;
		log.appendChild(preview);

		var table = document.createElement("table");
		table.style.display = "inline-block";

		var type = table.insertRow(0);
		type.insertCell(0).appendChild(document.createTextNode("Image"));

		var name = table.insertRow(1);
		name.insertCell(0).appendChild(document.createTextNode(Locale.name));
		name.insertCell(1).appendChild(document.createTextNode(object.name));

		var uuid = table.insertRow(2);
		uuid.insertCell(0).appendChild(document.createTextNode(Locale.uuid));
		uuid.insertCell(1).appendChild(document.createTextNode(object.uuid));

		var format = table.insertRow(3);
		format.insertCell(0).appendChild(document.createTextNode("Format"));
		format.insertCell(1).appendChild(document.createTextNode(object.format));

		var encoding = table.insertRow(4);
		encoding.insertCell(0).appendChild(document.createTextNode("Encoding"));
		encoding.insertCell(1).appendChild(document.createTextNode(object.encoding));

		log.appendChild(table);
	}
	else if (object instanceof Texture)
	{
		var preview = TextureRenderer.generateElement(object);
		preview.height = 70;
		log.appendChild(preview);

		var table = document.createElement("table");
		table.style.display = "inline-block";

		var type = table.insertRow(0);
		type.insertCell(0).appendChild(document.createTextNode(Locale.type));
		type.insertCell(1).appendChild(document.createTextNode(object.type));

		var name = table.insertRow(1);
		name.insertCell(0).appendChild(document.createTextNode(Locale.name));
		name.insertCell(1).appendChild(document.createTextNode(object.name));

		var uuid = table.insertRow(2);
		uuid.insertCell(0).appendChild(document.createTextNode(Locale.uuid));
		uuid.insertCell(1).appendChild(document.createTextNode(object.uuid));

		log.appendChild(table);
	}
	else if (object instanceof Material)
	{
		var preview = MaterialRenderer.generateElement(object);
		preview.height = 60;
		log.appendChild(preview);

		var table = document.createElement("table");
		table.style.display = "inline-block";

		var type = table.insertRow(0);
		type.insertCell(0).appendChild(document.createTextNode(Locale.type));
		type.insertCell(1).appendChild(document.createTextNode(object.type));

		var name = table.insertRow(1);
		name.insertCell(0).appendChild(document.createTextNode(Locale.name));
		name.insertCell(1).appendChild(document.createTextNode(object.name));

		var uuid = table.insertRow(2);
		uuid.insertCell(0).appendChild(document.createTextNode(Locale.uuid));
		uuid.insertCell(1).appendChild(document.createTextNode(object.uuid));

		log.appendChild(table);
	}
	else if (flags[0])
	{
		var table = document.createElement("table");
		table.style.display = "inline-block";

		var coord = table.insertRow(0);
		coord.insertCell(0).appendChild(document.createTextNode("X"));
		coord.insertCell(1).appendChild(document.createTextNode("Y"));

		var value = table.insertRow(1);
		value.insertCell(0).appendChild(document.createTextNode(object.x));
		value.insertCell(1).appendChild(document.createTextNode(object.y));

		log.appendChild(table);
	}
	else if (flags[1])
	{
		var table = document.createElement("table");
		table.style.display = "inline-block";

		var coord = table.insertRow(0);
		coord.insertCell(0).appendChild(document.createTextNode("X"));
		coord.insertCell(1).appendChild(document.createTextNode("Y"));
		coord.insertCell(2).appendChild(document.createTextNode("Z"));

		var value = table.insertRow(1);
		value.insertCell(0).appendChild(document.createTextNode(object.x));
		value.insertCell(1).appendChild(document.createTextNode(object.y));
		value.insertCell(2).appendChild(document.createTextNode(object.z));

		log.appendChild(table);
	}
	else if (flags[2] || flags[3])
	{
		var table = document.createElement("table");
		table.style.display = "inline-block";

		var coord = table.insertRow(0);
		coord.insertCell(0).appendChild(document.createTextNode("X"));
		coord.insertCell(1).appendChild(document.createTextNode("Y"));
		coord.insertCell(2).appendChild(document.createTextNode("Z"));
		coord.insertCell(3).appendChild(document.createTextNode("W"));

		var value = table.insertRow(1);
		value.insertCell(0).appendChild(document.createTextNode(object.x));
		value.insertCell(1).appendChild(document.createTextNode(object.y));
		value.insertCell(2).appendChild(document.createTextNode(object.z));
		value.insertCell(3).appendChild(document.createTextNode(object.w));

		log.appendChild(table);
	}
	else if (object instanceof Matrix4)
	{
		var table = document.createElement("table");
		table.style.display = "inline-block";

		for (var i = 0, j = 0; i < 16; i += 4, j++)
		{
			var row = table.insertRow(j);
			row.insertCell(0).appendChild(document.createTextNode(object.elements[i]));
			row.insertCell(1).appendChild(document.createTextNode(object.elements[i + 1]));
			row.insertCell(2).appendChild(document.createTextNode(object.elements[i + 2]));
			row.insertCell(3).appendChild(document.createTextNode(object.elements[i + 3]));
		}

		log.appendChild(table);
	}
	else if (object instanceof Matrix3)
	{
		var table = document.createElement("table");
		table.style.display = "inline-block";

		for (var i = 0, j = 0; i < 9; i += 3, j++)
		{
			var row = table.insertRow(j);
			row.insertCell(0).appendChild(document.createTextNode(object.elements[i]));
			row.insertCell(1).appendChild(document.createTextNode(object.elements[i + 1]));
			row.insertCell(2).appendChild(document.createTextNode(object.elements[i + 2]));
		}

		log.appendChild(table);
	}
	return log;
};

/**
 * Create an inspectable message, preserving engine-specific visual previews.
 *
 * @static
 * @method createMessage
 * @param {Object} object Logged value.
 * @return {Element} Value and optional preview.
 */
ConsoleTab.createMessage = function(object)
{
	var value = ConsoleInspector.createValue(object);
	if (object === null || typeof object !== "object")
	{
		return value;
	}
	try
	{
		var vector = ["isVector2", "isVector3", "isVector4", "isQuaternion"].some(function(key)
		{
			var descriptor = ConsoleInspector.getDescriptor(object, key);
			return descriptor !== null && descriptor.value === true;
		});
		if (object instanceof Image || object instanceof Texture || object instanceof Material || object instanceof Matrix3 || object instanceof Matrix4 || vector)
		{
			value.appendChild(ConsoleTab.createPreview(object));
		}
	}
	catch (error)
	{
		// Objects remain inspectable when a GPU preview is unavailable.
	}
	return value;
};

export {ConsoleTab};
