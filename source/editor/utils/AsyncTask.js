import {FileSystem} from "../../core/FileSystem.js";

/**
 * Runs CPU-intensive editor work outside the UI thread.
 *
 * @class AsyncTask
 * @static
 */
function AsyncTask() {}

/**
 * Run one task in an isolated worker and release it on completion or failure.
 *
 * @method run
 * @static
 * @param {Object} data Task input. Source buffers are copied, never detached.
 * @return {Promise} Task result.
 */
AsyncTask.run = function(data)
{
	return new Promise(function(resolve, reject)
	{
		var worker = new Worker(new URL("./workers/EditorWorker.js", import.meta.url));
		worker.onmessage = function(event)
		{
			worker.terminate();
			if (event.data.error !== undefined)
			{
				reject(new Error(event.data.error));
			}
			else
			{
				resolve(event.data.result);
			}
		};
		worker.onerror = function(event)
		{
			worker.terminate();
			reject(new Error(event.message));
		};
		worker.onmessageerror = function()
		{
			worker.terminate();
			reject(new Error("Could not read the background operation result."));
		};
		try
		{
			worker.postMessage(data);
		}
		catch (error)
		{
			worker.terminate();
			reject(error);
		}
	});
};

/**
 * Write binary data asynchronously on desktop, or download it in the browser.
 *
 * @method writeFile
 * @static
 * @param {string} name File path or download name.
 * @param {ArrayBuffer} data Binary file contents.
 * @return {Promise} Resolves after the write or download dispatch.
 */
AsyncTask.writeFile = function(name, data)
{
	return new Promise(function(resolve, reject)
	{
		if (FileSystem.fs)
		{
			FileSystem.fs.writeFile(name, new Uint8Array(data), function(error)
			{
				if (error)
				{
					reject(error);
				}
				else
				{
					resolve();
				}
			});
		}
		else
		{
			FileSystem.writeFileArrayBuffer(name, data, false, resolve);
		}
	});
};

export {AsyncTask};
