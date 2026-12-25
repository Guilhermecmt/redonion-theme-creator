# RedOnion theme creator

**Open it here: https://guilhermecmt.github.io/redonion-theme-creator/**

Make your own theme for the Miyoo Mini or Mini Plus, see it on the screen, and save it for [RedOnion](https://github.com/Amiga500/Onion). There is nothing to install.

![The page: a Miyoo with the preview on the left, the settings on the right](docs/page.png)

## Make your theme

1. Open the [page](https://guilhermecmt.github.io/redonion-theme-creator/) in your browser.
2. Pick one of the 38 ready-made themes, or press **Surprise me**. Then change what you like; **Undo** takes back each step. The buttons of the Miyoo on the page work, so you can look at the other screens.
3. Press **Save the theme**. You get a `.zip`.

What you can change:

- **Background:** 27 scenes, or your own photo (original, black and white, or two colors). Any scene takes any colors, and **Change the drawing** makes another one of the same kind.
  - Nature: forest, northern lights, snowy peaks, hills, cherry blossom, beach, under the sea, volcano, outer space
  - Adventure: Wild West, pyramids, castle, pirate ship
  - Future and games: cyberpunk, retro sunset, code rain, circuit, falling blocks, maze, buttons
  - Abstract: waves, gradient, facets, blurred lights, marble, contour map, hexagons
  - Also brightness, dark borders, TV lines and grain
- **Glass:** round or square corners, clear or frosted, how much it bends, its glow, its color, and how the selected line looks.
- **Letters and symbols:** five fonts, their colors, three kinds of symbols for the home screen, and the word at the top.

**Surprise me** does not mix at random: the colors turn together from a palette made for the scene, the highlight sits at the golden angle, and fonts, symbols and corners come in styles that match.

If the text gets hard to read, the page tells you and can fix it.

## Put it on the Miyoo

1. Copy the `.zip` to the `Themes` folder of the memory card. Do not unzip it.
2. On the Miyoo, open **Apps**, then **Themes**.
3. Choose your theme and press A.

## Share it

Fill in **Made by** before you save. The file is then named `Theme name by Author.zip`, with a 640x480 preview and your text about the theme, as the [RedOnion themes repository](https://github.com/Amiga500/RedOnion-themes) asks. Send it there with a pull request that adds it to the `themes` folder. Only send pictures you made or may share.

## Good to know

- Themes are made for the 640x480 screen (Mini and Mini Plus). They have not been tested on the 752x560 screen of the Mini v4 and the Mini Flip. If you have one, please tell me how it looks in an [issue](https://github.com/Guilhermecmt/redonion-theme-creator/issues).
- What was tested: a theme with the first look, in the RedOnion menu running on a PC. One `.zip` saved from this page, with the Cherry blossom look, was installed with the Themes app and used on a Mini Plus. The other settings were only seen in the preview of the page.
- The glass tiles in Tweaks need [this change in RedOnion](https://github.com/Amiga500/Onion/pull/376). Without it, Tweaks keeps its plain tiles.
- The page was tested in Chrome. It needs a recent browser.
- Your photo is not sent anywhere: the theme is made in your browser. If you share the theme, the photo goes with it.
- Letters stay light, because the system also writes over dark boxes. The symbols inside Tweaks belong to the system and do not change.

## Em português

Abra a [página](https://guilhermecmt.github.io/redonion-theme-creator/), que também está em português. Comece por um dos 38 temas prontos ou aperte **Surpreenda-me**, e depois mude o fundo, o vidro, as letras e os símbolos. Salve o tema e copie o `.zip` para a pasta `Themes` do cartão, sem descompactar. No Miyoo, abra Apps e depois Themes.

## Change the page

The code is in `src`. `python build.py` joins everything in `index.html`, the page that GitHub Pages shows. The scenes are in `src/scenes.js` and the ready-made themes in `src/starts.js`; after changing them, run `node teste/miniaturas.mjs` for their small pictures. The tests are in `teste` and use Chrome: `node teste/pagina.mjs controles`.

## Credits and license

- White symbols from the Silky RedOnion theme, by DiMo + fireball33x. Tweaks symbols from RedOnion. RedOnion logo by dredvm.
- Fonts: Rubik, Nunito, Exo 2, Oswald and Jersey 10, SIL Open Font License 1.1 (the licenses are in `assets`).
- Everything else: [GPL-3.0](LICENSE), the same license as RedOnion.
