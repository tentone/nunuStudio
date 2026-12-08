import {Locale} from "../../../../locale/LocaleManager.js";
import {ChangeAction} from "../../../../history/action/ChangeAction.js";
import {Editor} from "../../../../Editor.js";
import {NumberBox} from "../../../../components/input/NumberBox.js";
import {PassNode} from "./PassNode.js";

/**
 * Property controls shared by shader effects with numeric uniforms.
 *
 * @class ShaderPassNode
 * @extends {PassNode}
 */
class ShaderPassNode extends PassNode
{
	constructor(parent, name, properties)
	{
		super(parent, name);
		this.inputs = {};
		var self = this;
		properties.forEach(function(property)
		{
			self.addText(Locale[property[0]]);
			var input = new NumberBox(self);
			input.size.set(80, 18);
			input.setRange(property[1], property[2]);
			input.setStep(property[3]);
			input.setOnChange(function()
			{
				var value = Math.max(property[1], Math.min(property[2], input.getValue()));
				Editor.addAction(new ChangeAction(self.pass, property[0], value));
			});
			self.inputs[property[0]] = input;
			self.add(input);
			self.nextRow();
		});
	}

	setPass(pass)
	{
		super.setPass(pass);
		for (var property in this.inputs)
		{
			this.inputs[property].setValue(pass[property]);
		}
	}
}

var effects = [
	["BrightnessContrast", "brightnessContrast", [["brightness", -1, 1, 0.05], ["contrast", -1, 1, 0.05]]],
	["Sepia", "sepia", [["amount", 0, 1, 0.05]]],
	["Vignette", "vignette", [["offset", 0, 5, 0.05], ["darkness", 0, 3, 0.05]]],
	["RGBShift", "rgbShift", [["amount", 0, 1, 0.001], ["angle", -Math.PI, Math.PI, 0.05]]],
	["BleachBypass", "bleachBypass", [["opacity", 0, 1, 0.05]]],
	["Luminosity", "luminosity", []],
	["Kaleido", "kaleidoscope", [["sides", 1, 32, 1], ["angle", -Math.PI, Math.PI, 0.05]]]
];

effects.forEach(function(effect)
{
	PassNode.registerPass(effect[0], class extends ShaderPassNode
	{
		constructor(parent)
		{
			super(parent, Locale[effect[1]], effect[2]);
		}
	});
});

export {ShaderPassNode};
