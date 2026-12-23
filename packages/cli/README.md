# drapeui

Drape any design over your app. Apply a `DESIGN.md` to a shadcn/ui + Tailwind v4 project in one command:

```sh
npx drapeui apply kern
```

<p align="center">
  <img alt="Previews from the drapeui gallery wiping one into the next: Kern, Cassette, Splitflap, Gouache, Voltage, Joinery, Dispatch and Tally" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/demo/gallery.gif" width="960">
</p>

drapeui reads the design and dresses your app in it: colours for light and dark mode with contrast checked to WCAG AA, corner radius, motion and fonts. Your components stay as they are.

- **90 designs** in the gallery, each with a live preview: [drapeui.com/designs](https://drapeui.com/designs)
- **Any DESIGN.md:** your own file, a link, or one of 130+ from awesome-design-md
- **110 motion recipes** for your coding agent, with over 250 live demos: [drapeui.com/motion](https://drapeui.com/motion)
- **130 website blocks:** landing pages, heroes and sections to copy into a Next.js project

```sh
npx drapeui apply kern                   # a gallery design
npx drapeui apply ./DESIGN.md            # your own file
npx drapeui apply awesome/stripe         # from awesome-design-md
npx drapeui apply kern --dry-run         # show the diff, change nothing
npx drapeui add law                      # copy a block, pictures included
npx drapeui undo                         # put the previous stylesheet back
npx drapeui lint ./DESIGN.md             # check a design
```

Teach your coding agent to use it: `npx skills add poyrazavsever/drapeui`.

Read the [docs](https://drapeui.com/docs) or the [project README](https://github.com/poyrazavsever/drapeui#readme) for everything it does. Works with Tailwind CSS v4 and Node.js 22 or newer.

MIT © drapeui contributors
