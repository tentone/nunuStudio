import {Editor} from "../../../Editor.js";
import {ConsoleInspector} from "./ConsoleInspector.js";

/**
 * Console completion from live data properties and the existing Tern definitions.
 *
 * @class ConsoleSuggestions
 */
class ConsoleSuggestions
{
	/**
	 * Complete identifiers and simple property paths without evaluating user code.
	 *
	 * @method getHints
	 * @param {CodeMirror} code Command editor.
	 * @param {Function} callback Completion callback.
	 * @param {CodeMirror.TernServer} server Static analysis server.
	 */
	static getHints(code, callback, server)
	{
		var cursor = code.getCursor();
		var token = code.getTokenAt(cursor);
		if (token.type && /string|comment/.test(token.type))
		{
			callback(null);
			return;
		}
		var line = code.getLine(cursor.line).slice(0, cursor.ch);
		var prefix = /[$\w]*$/.exec(line)[0];
		var before = line.slice(0, line.length - prefix.length);
		var path = /[$A-Z_a-z][$\w]*(?:\.[$\w]+|\[(?:\d+|"[^"\\]*"|'[^'\\]*')\])*\.$/.exec(before);
		var names = new Set();
		var target = window;
		try
		{
			if (path !== null)
			{
				var parts = path[0].match(/\[(?:\d+|"[^"\\]*"|'[^'\\]*')\]|[$A-Z_a-z][$\w]*/g).map(function(part)
				{
					return part[0] === "[" ? part.slice(part[1] === "\"" || part[1] === "'" ? 2 : 1, part[1] === "\"" || part[1] === "'" ? -2 : -1) : part;
				});
				for (var i = 0; i < parts.length; i++)
				{
					if (i === 0 && parts[i] === "program")
					{
						target = Editor.program;
					}
					else if (i !== 0 || parts[i] !== "this" && parts[i] !== "window" && parts[i] !== "globalThis")
					{
						var descriptor = ConsoleInspector.getDescriptor(target, parts[i]);
						target = descriptor && "value" in descriptor ? descriptor.value : null;
					}
				}
			}
			else if (/\.$/.test(before))
			{
				target = null;
			}
			else
			{
				names.add("program");
			}
			var visited = new Set();
			while (target !== null && target !== undefined && !visited.has(target))
			{
				visited.add(target);
				Object.getOwnPropertyNames(Object(target)).forEach(function(name)
				{
					if (/^[$A-Z_a-z][$\w]*$/.test(name))
					{
						names.add(name);
					}
				});
				target = Object.getPrototypeOf(Object(target));
			}
		}
		catch (error)
		{
			// Static completion remains available for inaccessible browser objects.
		}
		var from = CodeMirror.Pos(cursor.line, cursor.ch - prefix.length);
		server.request(code, {type: "completions", types: true, guess: false}, function(error, data)
		{
			if (!error && !data.guess && data.start.line === from.line && data.start.ch === from.ch)
			{
				data.completions.forEach(function(completion)
				{
					names.add(completion.name);
				});
			}
			callback({
				from: from,
				to: cursor,
				list: Array.from(names).filter(function(name)
				{
					return name.indexOf(prefix) === 0;
				}).sort().slice(0, 250)
			});
		});
	}
}

export {ConsoleSuggestions};
