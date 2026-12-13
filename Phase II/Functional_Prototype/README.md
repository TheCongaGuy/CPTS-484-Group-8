# THEIA Functional Prototype

This is the Phase 2 functional prototype for project THEIA. It uses plain JavaScript, HTML, and CSS, with Vite to run and build the website.

## Requirements

- Node.js 18.x, 20.x, or 22 or newer (a current LTS release is recommended)
- npm, which is included with Node.js

## Set up

If Node.js is not installed, download and install the LTS version from the [official Node.js website](https://nodejs.org/en/download/). Keep the default installer options. After installation, close and reopen VS Code so its
integrated terminal can find Node.js and npm.

Open a terminal and check that both commands print version numbers:

```sh
node --version
npm --version
```

## Run locally

Open a terminal at the repository root, then change to the prototype folder:

```sh
cd "Phase II/Functional_Prototype"
```

The terminal should now be in the folder containing this README and `package.json`. Install the project's dependencies:

```sh
npm install
```

Start Vite's development server:

```sh
npm run dev
```

Open the local URL printed by Vite  in a browser. Leave the terminal running while you work; the page updates when you save changes. Press **Ctrl+C** in the terminal to stop the server.

## Build and preview

Create a production build:

```sh
npm run build
```

This writes the built website to `dist/`. To preview that build locally, run:

```sh
npm run preview
```

Open the local URL printed by Vite. Run `npm run build` again after making changes if you want to preview an updated production build.

## Troubleshooting

- If `node` or `npm` is not recognized, install Node.js, then close and reopen the terminal and check the versions again.
- If npm reports that it cannot find `package.json`, change to the `Phase II/Functional_Prototype` folder before running the npm commands.
