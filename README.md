<img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/logo.png">

[![GitHub version](https://badge.fury.io/gh/tentone%2FnunuStudio.svg)](https://badge.fury.io/gh/tentone%2FnunuStudio)[![npm version](https://badge.fury.io/js/nunu-studio.svg)](https://badge.fury.io/js/nunu-studio)[![GitHub issues](https://img.shields.io/github/issues/tentone/nunuStudio.svg)](https://github.com/tentone/nunuStudio/issues) [![GitHub stars](https://img.shields.io/github/stars/tentone/nunuStudio.svg)](https://github.com/tentone/nunuStudio/stargazers)
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Ftentone%2FnunuStudio.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2Ftentone%2FnunuStudio?ref=badge_shield)


- nunuStudio is an open source  game engine for the web it allows designers and web developers to easily develop 3D experiences for the web.
- Powered by [three.js](https://github.com/mrdoob/three.js) can run directly in the web or be exported as desktop application trough [nwjs.io](https://nwjs.io).
- Fully featured visual editor, supports a wide range of file formats, the tools are open source and completely free to use for both personal and commercial usage.
- Visual scene editor, code editor, visual tools to edit textures, materials, particle emitters and a powerful scripting API that allows the creation of complex applications using [JavaScript](https://www.javascript.com/) or [Python](https://www.python.org/).
- Fully featured [web version](https://www.nunustudio.org/build/editor/index.html) of the editor is available on the project page.
- The web version is tested with [Firefox](https://www.mozilla.org/en-US/firefox/new/), [Chrome](https://www.google.com/chrome/) and [Microsoft Edge](https://www.microsoft.com/en-us/edge), mobile browsers are supported as well.

<img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/web.png">

- [API Documentation](https://nunustudio.org/docs) with full details about the inner working of every module are available. These can also be generated from the project source code by running `npm run docs`.
- Basic tutorials are available on the [project page](https://www.nunustudio.org/learn). The basic tutorials explain step-by-step how to use the editor.
- To build the project see the [Build](#build) section below.
- Webpage of the project is built using [Angular](https://angular.io/) and is hosted on [GitHub Pages](https://pages.github.com/)



## Screenshots

<img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/2.png"><img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/3.png">
<img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/4.png"><img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/1.png">
<img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/5.png"><img src="https://raw.githubusercontent.com/tentone/nunuStudio/master/source/page/src/assets/github/6.png">



## Features

- Visual application editor
  - Drag and drop files directly into the project (images, video, models, ...)
  - Manage project resources.
  - Edit material, textures, shaders, code, ...
- Built on [three.js](https://threejs.org/) library w/ physics by [cannon.js](https://schteppe.github.io/cannon.js/)
  - Real time lighting and shadow map support
  - three.js libraries can be imported into the editor
  - Wide range of file formats supported (gltf, dae, obj, fbx, 3ds, ...)
- [NW.js](https://nwjs.io/) and [Cordova](https://cordova.apache.org/) exports for desktop and mobile deployment
- Compatible with [WebXR](https://www.w3.org/TR/webxr/) for Virtual Reality and Augmented Reality

## Build
The project uses [Webpack](https://webpack.js.org/) to build and bundle its code base, and [YuiDocs](https://yui.github.io/yuidoc/) for the API documentation.

1. Install [Node.js](https://nodejs.org/en/) 22 (see `.nvmrc`) and NPM.
2. Install dependencies by running `npm install --legacy-peer-deps`.
3. Install the dependencies for the project webpage running `cd source/page && npm install`.
4. Building/running
    1. Running: to start the editor locally for development and testing run `npm start`
    2. Building: `npm run build-runtime` builds the runtime into `dist/`, `npm run build-editor` builds the editor into `docs/editor/`
    3. Checking: `npm run lint` and `npm test`, see [test/README.md](test/README.md)

### Desktop installers

Run `npm run package` to build the production editor, including its bundled runtime, and create an x64 installer for the operating system running the command. This does not change the package version or require the Angular website dependencies.

| Build host | Installer | Requirements |
| --- | --- | --- |
| Windows | `build/desktop/nunu-studio_<version>_win_x64-Setup.exe` | Node.js 22; the existing NW.js builder includes the NSIS compiler. |
| Linux (Debian/Ubuntu) | `build/desktop/nunu-studio_<version>_linux_x64.deb` | Node.js 22 and `dpkg-deb` (`sudo apt-get install dpkg`). |
| macOS | `build/desktop/nunu-studio_<version>_mac_x64.dmg` | Node.js 22; macOS supplies `hdiutil`, `ditto`, and `codesign`. |

The first build downloads the NW.js version configured in `package.json`. Installers bundle NW.js so users do not need Node.js. The Linux package adds a `nunu-studio` command and an application menu entry; install it with `sudo apt install ./build/desktop/nunu-studio_<version>_linux_x64.deb`. On macOS, open the disk image and drag nunuStudio to Applications. The macOS build targets Intel x64 and requires Rosetta on Apple Silicon. Installers are not signed with a distribution certificate; macOS distribution signing and notarization are separate release steps.

To build all three platforms, run the **Desktop packages** workflow in GitHub Actions, or push a `v*` tag. The workflow runs `npm run package` on Windows, Linux, and macOS and makes each installer available as a downloadable artifact. Each installer must be built on its matching operating system. The existing `build-nwjs` commands remain available for ZIP builds.

## Embedding Application

- Application developed with can be embedded into already existing web pages, and are compatible with frameworks like [Angular](https://angular.io/) or [React](https://reactjs.org/).
- To embed applications in HTML pages the following code can be used, the application is bootstrapped using the `loadApp(file, id)` method.

```html
<html>
    <head>
        <script src="nunu.min.js"></script>
    </head>
    <body onload="Nunu.App.loadApp('pong.nsp', 'canvas')">
        <canvas width="800" height="480" id="canvas"></canvas>
    </body>
</html>
```

## Vue.js with Nuxtjs

 - Build `nunu.min.js` and place into `static/js` folder of your nuxt instance
 - Place canvas element into your `template` area where you want it, for example:
```vue
<template>
  <div>
    <canvas
      id="canvas"
      width="800"
      height="480"
    />
</div>
</template>
```
 - Add the script to your head function of the page you want the 3D integration on (or place is into your global head)
```js
head() {
return {
      script: [
        {
          hid: 'Nunu',
          src: 'assets/js/nunu.min.js',
          defer: true,
          callback: () => {
            Nunu.App.loadApp('assets/file.nsp', 'canvas') //add file to load in here
          },
        },
      ],
    },
  }
```

 - You are now able to address `Nunu` as usual within the app.


## License

- The project is distributed under a MIT license that allow for commercial usage of the platform without any cost.
- The license is available on the project GitHub page

[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Ftentone%2FnunuStudio.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2Ftentone%2FnunuStudio?ref=badge_large)
