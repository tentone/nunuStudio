# Repository guide

## What nunuStudio is

nunuStudio is an MIT-licensed game engine and visual editor for building interactive 3D and 2D experiences for the web. It uses three.js for rendering and cannon-es for physics, supports JavaScript and Python scripting, and includes WebXR support for VR and AR. Projects can run in a browser, be embedded in another website, or be packaged for desktop with NW.js and mobile with Cordova.

The engine runtime, editor, and project website are separate parts of this repository. The runtime must remain usable without loading the editor.

## Repository structure

| Location | Responsibility |
| --- | --- |
| `source/core/` | Engine runtime. `Main.js` exposes the public runtime API; `Nunu.js` loads compatibility patches and provides shared runtime information and helpers; `App.js` loads and runs projects. |
| `source/core/objects/` | Runtime scenes, programs, meshes, cameras, lights, scripts, physics objects, particles, and other scene objects, grouped by domain. |
| `source/core/resources/`, `loaders/`, `texture/` | Resource ownership and management, project/resource deserialization, and runtime texture types. |
| `source/core/animation/`, `geometries/`, `input/`, `renderer/`, `postprocessing/`, `xr/`, `platform/` | Runtime systems organized by feature. |
| `source/core/three/` | nunuStudio extensions and compatibility patches for three.js classes. These include serialization and object lifecycle behavior. |
| `source/core/utils/`, `bsp/` | Shared runtime utilities and spatial/geometry algorithms. Utilities have focused subdirectories for binary data, structures, timers, and workers. |
| `source/editor/` | Visual editor. `Main.js` boots it; `Editor.js` coordinates editing; `Loaders.js`, `Exporters.js`, and `ProjectExporters.js` handle editor import/export workflows. |
| `source/editor/components/` | Reusable editor UI building blocks: inputs, buttons, forms, menus, containers, tabs, and modals. |
| `source/editor/gui/` | Composed editor interface and feature-specific tools. `tab/` contains scene, code, material, texture, inspector, and other editors; `form-snippet/` contains reusable property forms. |
| `source/editor/history/` | Undo/redo management and actions, including object and resource changes. |
| `source/editor/locale/`, `theme/`, `utils/` | Editor text/localization, themes, and editor-specific helpers. The main editor stylesheet is `source/editor/style.css`. |
| `source/files/` | Source assets copied into the editor build: icons, defaults, WebAssembly resources, and runtime export templates in `runtime/`. |
| `source/lib/` | Vendored or adapted third-party helpers, including three.js loaders/exporters. Keep application features in core or editor. |
| `source/page/` | Separate Angular/TypeScript project for the public website and tutorials, with its own `package.json`. Pages live in `src/page/`, shared website components in `src/components/`, and example projects in `src/examples/`. |
| `source/theme-docs/` | Theme, layouts, and assets for generated YUIDoc API documentation. |
| `docs/` | Published website output, including `docs/editor/`, generated API documentation in `docs/docs/`, assets, and example projects. Change source counterparts rather than hand-editing generated output. |
| `dist/`, `build/desktop/` | Generated runtime bundles and packaged desktop output, respectively. |
| `webpack*.js` | Runtime/editor bundling, development server, asset copying, and build configuration. |
| `test/`, `playwright.config.mjs` | Existing automated test infrastructure. Its presence does not change the manual-testing policy below. |
| `.editorconfig`, `.eslintrc.js`, `CODESTYLE.md` | File formatting, enforced JavaScript rules, and broader coding conventions. |

## Code placement and reuse

- Search for existing implementations, helpers, base classes, and similar features before adding code. Extend or reuse them instead of copying logic or creating parallel implementations.
- Put code in the most specific existing feature directory. Keep helpers beside their feature until they are useful across features; put shared runtime helpers in `source/core/utils/` and editor-only helpers in `source/editor/utils/`.
- Keep runtime behavior in `source/core/` and editing workflows in `source/editor/`. Editor modules may import runtime code; runtime modules must not depend on `source/editor/` or the Angular website.
- Reuse `source/editor/components/` controls and `source/editor/gui/form-snippet/` property forms. For example, use the existing `NumberBox`, `Form`, and relevant form snippets before building another input or property editor.
- Extract repeated behavior into small functions, methods, or components with clear inputs and ownership. Make code reusable where practical without adding speculative abstractions or an unrelated framework.
- Keep domain-specific behavior out of generic utilities. A mesh operation belongs with mesh code unless it serves other domains as well.
- Follow the existing history/action pattern for user edits. Reuse actions such as `ChangeAction` and action bundles so undo/redo and editor views stay synchronized.
- Use the locale mechanism for editor-facing text and existing theme variables for styling.
- When adding a runtime type or property, follow a comparable implementation through its lifecycle, cloning/copying, serialization, loaders, and editor inspector as applicable. Preserve loading of existing `.isp` JSON projects and `.nsp` binary projects.
- Expose intended public runtime APIs through `source/core/Main.js`. Keep three.js compatibility changes centralized in `source/core/three/` and preserve initialization imports in `Nunu.js`.
- Respect resource ownership and existing `dispose()`/`destroy()` cleanup patterns when adding objects, UI components, listeners, or GPU resources.
- Prefer existing dependencies and local helpers before adding a package. Keep changes focused; avoid unrelated refactors, file moves, or formatting churn.
- Edit maintained source files. Rebuild generated bundles, website pages, or API documentation only when the task needs those outputs, and review generated changes separately.

## Formatting and coding conventions

Read `CODESTYLE.md` for detailed conventions, and use `.editorconfig` and `.eslintrc.js` for precise formatting rules. Some prose and examples in `CODESTYLE.md` describe older ES5 patterns or contradict the current linter. For JavaScript under core/editor, follow the current lint configuration and nearby maintained code when they conflict with that older guidance. The Angular website uses its own TypeScript and template conventions; follow neighboring files there.

- Use UTF-8, LF line endings, and a final newline. Indent with tabs, displayed at a width of four. Avoid trailing whitespace; Markdown permits it where needed for formatting.
- Use Allman braces in core/editor JavaScript: opening braces on their own line, including for classes, functions, and control flow. Always brace control-flow bodies, and put `else`/`catch` on a new line.
- Put a space after control-flow keywords (`if (condition)`, `for (...)`, `while (...)`) and no space before function parameter parentheses (`function(value)`, `update(value)`).
- End statements with semicolons. Function expressions and assignments end with `;`; function declarations and class declarations do not.
- Use double-quoted JavaScript strings. Use template strings where appropriate for multiline content, and preserve shader line breaks needed by GLSL preprocessing.
- Use `PascalCase` for classes/types and their JavaScript filenames, `camelCase` for variables/functions/methods, and `SCREAMING_CAPS` for static constants and Markdown filenames. New directories generally use `camelCase`; preserve existing directory names and Angular filenames such as `*.page.ts` and `*.component.ts`.
- Use descriptive names. Avoid unnecessary abbreviations, type suffixes such as `Array`, and redundant prefixes already supplied by the surrounding namespace.
- Use explicit imports/exports and relative paths for project modules. Place external imports before project imports, group related imports, and follow the local import style. Include `.js` on new core/editor relative JavaScript imports.
- Keep inline arrays and objects compact inside their delimiters: `[a, b]`, `{key: value}`, `import {Thing} from "./Thing.js";`. Put a space after commas and property colons. Do not add trailing commas or object-property shorthand in core/editor JavaScript.
- Use strict equality (`===`, `!==`) and explicit `null`/`undefined` checks where they matter. Avoid implicit coercion and assignments inside conditions.
- Declare variables explicitly and generally one per line. `var` is common and allowed; follow the surrounding module rather than converting it wholesale to `let`/`const`.
- Match the module's existing class or function/prototype style. Current runtime/editor code uses ES modules and ES2015 classes as well as older helpers; do not convert classes back to ES5 constructors. Call `super(...)` before using `this` in a derived constructor; do not invoke an ES class constructor with `Parent.call(this, ...)`.
- Use `//` for short explanatory comments above the relevant code. Keep non-documentation comments concise, and use `// TODO <description>` for deferred work.
- Document classes, methods, properties, and non-obvious APIs with the existing JSDoc/YUIDoc-style blocks. Separate the description from tags with a blank line and use explicit tags such as `@class`, `@method`, `@param`, `@return`, and `@type`. Keep documentation accurate when behavior changes.
- Preserve the surrounding GLSL storage pattern, whether inline strings or imported `.glsl` files. Use valid HTML with lowercase element/attribute names, quoted attribute values, and correctly nested/closed elements.

For example, core/editor JavaScript should look like this (indentation inside the function uses tabs):

```javascript
function updateObject(object)
{
	if (object !== null && object !== undefined)
	{
		object.updateMatrixWorld();
	}
}
```

## Development commands

Use the Node version in `.nvmrc` (currently Node 22). Install root dependencies with `npm install --legacy-peer-deps`; the Angular website also needs its own dependencies installed from `source/page/`.

| Command | Purpose |
| --- | --- |
| `npm start` | Build and serve the editor locally with hot reload. |
| `npm run start-page` | Run the Angular website development server. The website references `dist/nunu.min.js`, so build the runtime first if needed. |
| `npm run build-runtime` | Generate runtime bundles in `dist/`. |
| `npm run build-editor` | Generate the production editor and its bundled runtime/assets in `docs/editor/`. |
| `npm run build-page` | Build the Angular website, API docs, and editor into `docs/`; requires the runtime bundle used by the website. |
| `npm run docs` | Generate YUIDoc API documentation from `source/core/` into `docs/docs/`. |
| `npm run lint` | Check core/editor JavaScript against the existing ESLint rules. |

For focused JavaScript changes, lint the changed files with the installed ESLint executable rather than applying repository-wide fixes. `npm run lint-fix` rewrites both core and editor, so keep its use scoped to intended changes.

`npm run build` is a release-style command: it runs `npm version --no-commit-hooks patch` before building, which changes the package version and can create a Git commit/tag. Use the narrower build commands for ordinary verification.

## Verification policy

- **Do not write automated tests for repository code.** Do not add or expand unit, integration, end-to-end, or snapshot tests, test fixtures, or testing frameworks as part of normal changes. Verify behavior manually.
- Existing files in `test/`, npm test scripts, and test-related PR-template checkboxes are not instructions to add tests. Leave that infrastructure in place unless changing it is part of the task.
- For editor/runtime changes, run the editor locally and manually exercise the affected feature with a representative project. As relevant, check scene rendering, the inspector, undo/redo, save/reload, and running/exporting the project. Check the browser console for errors.
- For loading or serialization changes, manually open an existing project and save/reopen it to check compatibility. For website changes, inspect the affected page and layout in the browser.
- Use targeted linting and the relevant build when appropriate; these are code/build checks, not a requirement to write tests. Documentation-only changes need a content and diff review rather than a runtime build.
- Report what was actually checked and any manual verification still needed. Do not claim verification that was not performed.
