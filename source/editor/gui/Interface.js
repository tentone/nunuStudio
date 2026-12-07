import {Locale} from "../locale/LocaleManager.js";
import {Nunu} from "../../core/Nunu.js";
import {FileSystem} from "../../core/FileSystem.js";
import {Editor} from "../Editor.js";
import {TabGroup} from "../components/tabs/TabGroup.js";
import {TabGroupSplit} from "../components/tabs/splittable/TabGroupSplit.js";
import {TabContainer} from "../components/tabs/splittable/TabContainer.js";
import {DocumentBody} from "../components/DocumentBody.js";
import {ActivityBar} from "../components/ActivityBar.js";
import {TreeView} from "./tab/tree-view/TreeView.js";
import {ProfilingTab} from "./tab/profiling/ProfilingTab.js";
import {InspectorContainer} from "./tab/inspector/InspectorContainer.js";
import {ConsoleTab} from "./tab/console/ConsoleTab.js";
import {AssetExplorer} from "./tab/asset/AssetExplorer.js";
import {AnimationTab} from "./tab/animation/AnimationTab.js";
import {MainMenu} from "./MainMenu.js";

/**
 * The full GUI of the application.
 *
 * All objects are GUI objects are initialized in this object.
 *
 * @class Interface
 */
class Interface 
{
	constructor() 
	{
	/**
	 * Main tab container that has all the interface tabs.
	 * 
	 * @attribute tab
	 * @type {TabContainer}
	 */
		this.tab = new TabContainer(DocumentBody);
		this.tab.attach(new TabGroupSplit());

		var main = this.tab.split(TabGroup.RIGHT).parent;
		main.tabPosition = 0.7;

		var left = main.elementA.split(TabGroup.BOTTOM).parent;
		left.tabPosition = 0.7;
		var leftBottom = left.elementB;

		var right = main.elementB.split(TabGroup.BOTTOM).parent;
		var rightTop = right.elementA;
		var rightBottom = right.elementB;

		this.assetExplorer = leftBottom.addTab(AssetExplorer, false);

		this.console = leftBottom.addTab(ConsoleTab, false);

		this.animation = leftBottom.addTab(AnimationTab, false);

		if (DEVELOPMENT)
		{
			leftBottom.addTab(ProfilingTab, false);
		}

		this.tree = rightTop.addTab(TreeView, false);

		this.inspector = rightBottom.addTab(InspectorContainer, false);

		this.menuBar = new MainMenu(DocumentBody);
		this.activity = new ActivityBar(DocumentBody);
	}

	/**
	 * Save program into file.
	 *
	 * Dpending on the plaftorm created the required GUI elements to select save file.
	 *
	 * @method saveProgram
	 */
	saveProgram() 
	{
		if (Nunu.runningOnDesktop())
		{
			FileSystem.chooseFile(function(files)
			{
				Editor.saveProgram(files[0].path);
			}, ".nsp", true);
		}
		else
		{
			FileSystem.chooseFileName(function(fname)
			{
				Editor.saveProgram(fname);
			}, ".nsp", Editor.openFile !== null ? Editor.openFile : "file");
		}
	}

	/** 
	 * Load new project from file.
	 *
	 * Creates the necessary GUI elements to select the file.
	 *
	 * @method loadProgram
	 */
	loadProgram() 
	{
		if (Editor.confirm(Locale.changesWillBeLost + " " + Locale.loadProject))
		{
			FileSystem.chooseFile(function(files)
			{
				if (files.length > 0)
				{
					Editor.loadProgram(files[0]);
				}
			}, ".nsp");
		}
	}

	/**
	 * Create new program.
	 *
	 * @method newProgram
	 */
	newProgram() 
	{
		if (Editor.confirm(Locale.changesWillBeLost + " " + Locale.createProject))
		{
			Editor.createNewProgram();
		}
	}

	updateInterface() 
	{
		var width = window.innerWidth;
		var height = window.innerHeight;

		this.tab.position.set(0, this.menuBar.size.y);
		this.tab.size.set(width, height - this.menuBar.size.y);
		this.tab.updateInterface();
	}

}

export {Interface};
