# RedOnion theme creator

**Open it here: https://guilhermecmt.github.io/redonion-theme-creator/**

Make your own theme for the Miyoo Mini or Mini Plus, see it on the screen, and save it for [RedOnion](https://github.com/Amiga500/Onion). There is nothing to install.

![The page: a Miyoo with the preview on the left, the settings on the right](docs/page.png)

## Make your theme

1. Open the [page](https://guilhermecmt.github.io/redonion-theme-creator/) in your browser.
2. Change what you like, or press **Surprise me**. The buttons of the Miyoo on the page work, so you can look at the other screens.
3. Press **Save the theme**. You get a `.zip`.

What you can change:

- **Background:** waves, gradient, stars, mountains, retro sunset, shapes, blurred lights, buttons, or your own photo (original, black and white, or two colors). Its colors, brightness, dark borders, TV lines or grain.
- **Glass:** round or square corners, clear or frosted, how much it bends, its glow, its color, and how the selected line looks.
- **Letters and symbols:** five fonts, their colors, three kinds of symbols for the home screen, and the word at the top.

If the text gets hard to read, the page tells you and can fix it.

## Put it on the Miyoo

1. Copy the `.zip` to the `Themes` folder of the memory card. Do not unzip it.
2. On the Miyoo, open **Apps**, then **Themes**.
3. Choose your theme and press A.

## Good to know

- Themes are made for the 640x480 screen (Mini and Mini Plus). They have not been tested on the 752x560 screen of the Mini v4 and the Mini Flip. If you have one, please tell me how it looks in an [issue](https://github.com/Guilhermecmt/redonion-theme-creator/issues).
- What was tested: a theme with the first look, in the RedOnion menu running on a PC. The new settings were only seen in the preview of the page. The Liquid Glass Aurora theme, which has the same design, runs on a Mini Plus. A `.zip` from this page has not been tried on a console yet.
- The glass tiles in Tweaks need [this change in RedOnion](https://github.com/Amiga500/Onion/pull/376). Without it, Tweaks keeps its plain tiles.
- The page was tested in Chrome. It needs a recent browser.
- Your photo is not sent anywhere: the theme is made in your browser. If you share the theme, the photo goes with it.
- Letters stay light, because the system also writes over dark boxes. The symbols inside Tweaks belong to the system and do not change.

## Em português

Abra a [página](https://guilhermecmt.github.io/redonion-theme-creator/), que também está em português. Escolha o fundo, o vidro, as letras e os símbolos, ou aperte **Surpreenda-me**. Salve o tema e copie o `.zip` para a pasta `Themes` do cartão, sem descompactar. No Miyoo, abra Apps e depois Themes.

## Change the page

The code is in `src`. `python build.py` joins everything in `index.html`, the page that GitHub Pages shows. The tests are in `teste` and use Chrome: `node teste/pagina.mjs novos`.

## Credits and license

- White symbols from the Silky RedOnion theme, by DiMo + fireball33x. Tweaks symbols from RedOnion. RedOnion logo by dredvm.
- Fonts: Rubik, Nunito, Exo 2, Oswald and Jersey 10, SIL Open Font License 1.1 (the licenses are in `assets`).
- Everything else: [GPL-3.0](LICENSE), the same license as RedOnion.
