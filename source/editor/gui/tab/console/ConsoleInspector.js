import {Locale} from "../../../locale/LocaleManager.js";

/**
 * Lazy console value inspection without evaluating property getters or serializing objects.
 *
 * @class ConsoleInspector
 */
class ConsoleInspector
{
	/**
	 * Read a data property, including inherited properties, without invoking accessors.
	 *
	 * @method getDescriptor
	 * @param {Object} object Object to inspect.
	 * @param {string|Symbol} key Property key.
	 * @return {Object} Property descriptor, or null when unavailable.
	 */
	static getDescriptor(object, key)
	{
		try
		{
			var visited = new Set();
			while (object !== null && object !== undefined && !visited.has(object))
			{
				visited.add(object);
				var descriptor = Object.getOwnPropertyDescriptor(Object(object), key);
				if (descriptor !== undefined)
				{
					return descriptor;
				}
				object = Object.getPrototypeOf(Object(object));
			}
		}
		catch (error)
		{
			// Proxies and browser objects can deny property inspection.
		}
		return null;
	}

	/**
	 * Describe a value with a short preview, without calling custom string conversions.
	 *
	 * @method describe
	 * @param {Object} value Value to describe.
	 * @param {boolean} nested Whether to include a shallow property preview.
	 * @return {string} Preview text.
	 */
	static describe(value, nested)
	{
		if (value === null || typeof value !== "object" && typeof value !== "function")
		{
			if (typeof value === "string")
			{
				return JSON.stringify(value.length > 150 ? value.slice(0, 150) + "…" : value);
			}
			return String(value) + (typeof value === "bigint" ? "n" : "");
		}

		var constructor = ConsoleInspector.getDescriptor(value, "constructor");
		var name = constructor && constructor.value && ConsoleInspector.getDescriptor(constructor.value, "name");
		var type = name && typeof name.value === "string" ? name.value : "Object";
		try
		{
			if (typeof value === "function")
			{
				name = ConsoleInspector.getDescriptor(value, "name");
				return "ƒ " + (name && name.value || "") + "()";
			}
			if (value instanceof Date)
			{
				return Date.prototype.toString.call(value);
			}
			if (value instanceof RegExp)
			{
				var source = Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get.call(value);
				var flags = "";
				["hasIndices", "global", "ignoreCase", "multiline", "dotAll", "unicode", "unicodeSets", "sticky"].forEach(function(key, index)
				{
					var descriptor = Object.getOwnPropertyDescriptor(RegExp.prototype, key);
					if (descriptor && descriptor.get.call(value))
					{
						flags += "dgimsuvy"[index];
					}
				});
				return "/" + source + "/" + flags;
			}
			if (value instanceof Map || value instanceof Set)
			{
				var prototype = value instanceof Map ? Map.prototype : Set.prototype;
				return type + "(" + Object.getOwnPropertyDescriptor(prototype, "size").get.call(value) + ")";
			}
			if (Array.isArray(value) || ArrayBuffer.isView(value))
			{
				var length = ConsoleInspector.getDescriptor(value, "length");
				type += length && "value" in length ? "(" + length.value + ")" : "";
			}
			if (nested)
			{
				return type;
			}
			var keys = Reflect.ownKeys(value);
			var preview = keys.slice(0, 5).map(function(key)
			{
				var descriptor = Object.getOwnPropertyDescriptor(value, key);
				return String(key) + ": " + (descriptor && "value" in descriptor ? ConsoleInspector.describe(descriptor.value, true) : Locale.consoleAccessor);
			});
			return type + " {" + preview.join(", ") + (keys.length > 5 ? ", …" : "") + "}";
		}
		catch (error)
		{
			return type + " {" + Locale.consoleUnavailable + "}";
		}
	}

	/**
	 * Create an expandable value. Child properties are only read when opened.
	 *
	 * @method createValue
	 * @param {Object} value Value to display.
	 * @param {Array} ancestors Values on the current inspection path.
	 * @return {Element} Value element.
	 */
	static createValue(value, ancestors)
	{
		ancestors = ancestors || [];
		var element = document.createElement("span");
		element.className = "console-value";
		if (value === null || typeof value !== "object" && typeof value !== "function")
		{
			element.classList.add("console-" + typeof value);
			element.textContent = typeof value === "string" ? value : ConsoleInspector.describe(value);
			return element;
		}

		if (ancestors.indexOf(value) !== -1)
		{
			element.textContent = "[" + Locale.consoleCircular + "]";
			return element;
		}

		var details = document.createElement("details");
		details.className = "console-object";
		var summary = document.createElement("summary");
		summary.textContent = ConsoleInspector.describe(value);
		details.appendChild(summary);
		element.appendChild(details);

		try
		{
			if (value instanceof Error)
			{
				var stack = ConsoleInspector.getDescriptor(value, "stack");
				var message = ConsoleInspector.getDescriptor(value, "message");
				var name = ConsoleInspector.getDescriptor(value, "name");
				var nativeStack = Object.getOwnPropertyDescriptor(new Error(), "stack");
				// Chromium exposes Error.stack through a built-in accessor. Never call a user-defined getter.
				if (stack && stack.get && nativeStack && stack.get === nativeStack.get && (!message || "value" in message) && (!name || "value" in name))
				{
					summary.textContent = stack.get.call(value);
				}
				else
				{
					summary.textContent = stack && "value" in stack ? stack.value : (name && name.value || "Error") + ": " + (message && message.value || "");
				}
			}
		}
		catch (error)
		{
			// Revoked proxies cannot be checked against a prototype.
		}

		var loaded = false;
		details.addEventListener("toggle", function()
		{
			if (!details.open || loaded)
			{
				return;
			}
			loaded = true;
			var path = ancestors.concat([value]);
			var properties = document.createElement("div");
			properties.className = "console-properties";
			details.appendChild(properties);
			try
			{
				if (value instanceof Map || value instanceof Set)
				{
					var iterator = value instanceof Map ? Map.prototype.entries.call(value) : Set.prototype.values.call(value);
					var index = 0;
					var next = iterator.next();
					var entries = document.createElement("div");
					properties.appendChild(entries);
					var moreEntries = document.createElement("button");
					moreEntries.type = "button";
					moreEntries.textContent = Locale.more;
					var appendEntries = function()
					{
						var end = index + 100;
						while (!next.done && index < end)
						{
							ConsoleInspector.appendProperty(entries, index++, {value: next.value}, path);
							next = iterator.next();
						}
						if (next.done)
						{
							moreEntries.remove();
						}
						else
						{
							entries.appendChild(moreEntries);
						}
					};
					moreEntries.onclick = appendEntries;
					appendEntries();
				}

				var keys = Reflect.ownKeys(value);
				var offset = 0;
				var more = document.createElement("button");
				more.type = "button";
				more.textContent = Locale.more;
				var appendPage = function()
				{
					var end = Math.min(offset + 100, keys.length);
					for (; offset < end; offset++)
					{
						ConsoleInspector.appendProperty(properties, keys[offset], Object.getOwnPropertyDescriptor(value, keys[offset]), path);
					}
					if (offset < keys.length)
					{
						properties.appendChild(more);
					}
					else
					{
						more.remove();
					}
				};
				more.onclick = appendPage;
				appendPage();
				var prototype = Object.getPrototypeOf(value);
				if (prototype !== null)
				{
					ConsoleInspector.appendProperty(properties, "[[Prototype]]", {value: prototype}, path);
				}
			}
			catch (error)
			{
				properties.appendChild(document.createTextNode(Locale.consoleUnavailable));
			}
		});
		return element;
	}

	/**
	 * Append a data property or an unevaluated accessor to an object inspector.
	 *
	 * @method appendProperty
	 * @param {Element} parent Property container.
	 * @param {string|Symbol} key Property key.
	 * @param {Object} descriptor Property descriptor.
	 * @param {Array} ancestors Inspection path.
	 */
	static appendProperty(parent, key, descriptor, ancestors)
	{
		var row = document.createElement("div");
		var label = document.createElement("span");
		label.className = "console-property-name";
		label.textContent = String(key) + ": ";
		row.appendChild(label);
		if (descriptor && "value" in descriptor)
		{
			var value = descriptor.value;
			row.appendChild(ConsoleInspector.createValue(typeof value === "string" ? JSON.stringify(value) : value, ancestors));
		}
		else
		{
			row.appendChild(document.createTextNode(descriptor ? Locale.consoleAccessor : Locale.consoleUnavailable));
		}
		parent.appendChild(row);
	}

	/**
	 * Format console substitutions, retaining object arguments as inspectable values.
	 *
	 * @method formatArguments
	 * @param {Array} args Console arguments.
	 * @return {Array} Formatted strings and values.
	 */
	static formatArguments(args)
	{
		args = Array.prototype.slice.call(args);
		if (typeof args[0] !== "string" || args.length < 2)
		{
			return args;
		}
		var result = [];
		var index = 1;
		var text = "";
		var format = args[0];
		for (var i = 0; i < format.length; i++)
		{
			var specifier = format[i + 1];
			if (format[i] !== "%" || "sdfioOc%".indexOf(specifier) === -1 || specifier === undefined || index >= args.length && specifier !== "%")
			{
				text += format[i];
				continue;
			}
			i++;
			if (specifier === "%")
			{
				text += "%";
				continue;
			}
			var value = args[index++];
			if (specifier === "o" || specifier === "O")
			{
				result.push(text);
				result.push(value);
				text = "";
			}
			else if (specifier !== "c")
			{
				try
				{
					text += specifier === "s" ? String(value) : specifier === "f" ? parseFloat(value) : parseInt(value, 10);
				}
				catch (error)
				{
					text += ConsoleInspector.describe(value);
				}
			}
		}
		if (text !== "")
		{
			result.push(text);
		}
		return result.concat(args.slice(index));
	}

	/**
	 * Render a bounded console.table view of enumerable data properties.
	 *
	 * @method createTable
	 * @param {Object} data Tabular data.
	 * @param {Array} columns Optional property names.
	 * @return {Element} Table or ordinary value for non-tabular data.
	 */
	static createTable(data, columns)
	{
		if (data === null || typeof data !== "object")
		{
			return ConsoleInspector.createValue(data);
		}
		var table = document.createElement("table");
		table.className = "console-table";
		var keys = Object.keys(data);
		var rows = keys.slice(0, 100).map(function(key)
		{
			var descriptor = Object.getOwnPropertyDescriptor(data, key);
			return {key: key, value: descriptor && "value" in descriptor ? descriptor.value : Locale.consoleAccessor};
		});
		var names = new Set();
		rows.forEach(function(row)
		{
			if (row.value !== null && typeof row.value === "object")
			{
				Object.keys(row.value).forEach(function(key)
				{
					if (!Array.isArray(columns) || columns.indexOf(key) !== -1)
					{
						names.add(key);
					}
				});
			}
			else
			{
				names.add(Locale.consoleValue);
			}
		});
		var headings = Array.from(names).slice(0, 20);
		var header = table.createTHead().insertRow();
		[Locale.consoleIndex].concat(headings).forEach(function(name)
		{
			var cell = document.createElement("th");
			cell.textContent = name;
			header.appendChild(cell);
		});
		var body = table.createTBody();
		rows.forEach(function(row)
		{
			var line = body.insertRow();
			line.insertCell().textContent = row.key;
			headings.forEach(function(name)
			{
				var cell = line.insertCell();
				if (row.value !== null && typeof row.value === "object")
				{
					var descriptor = Object.getOwnPropertyDescriptor(row.value, name);
					if (descriptor !== undefined)
					{
						cell.appendChild("value" in descriptor ? ConsoleInspector.createValue(descriptor.value) : document.createTextNode(Locale.consoleAccessor));
					}
				}
				else if (name === Locale.consoleValue)
				{
					cell.appendChild(ConsoleInspector.createValue(row.value));
				}
			});
		});
		if (keys.length > rows.length || names.size > headings.length)
		{
			table.createCaption().textContent = Locale.consoleTruncated;
		}
		return table;
	}
}

export {ConsoleInspector};
