# RedOnion theme creator

Make a glass theme for your Miyoo Mini or Mini Plus: pick the colors or use your own photo, see it on the screen, and save a theme for [RedOnion](https://github.com/Amiga500/Onion).

It is one page that opens in your browser. Nothing to install, and it works without internet.

![The page: a Miyoo with the preview on the left, the colors on the right](docs/page.png)

## Make your theme

1. Download `redonion-theme-creator.html` from the [latest release](https://github.com/Guilhermecmt/redonion-theme-creator/releases/latest) and open it in your browser.
2. Pick the colors, or use a photo. The buttons of the Miyoo on the page work, so you can look at the other screens.
3. Press **Save the theme**. You get a `.zip`.

## Put it on the Miyoo

1. Copy the `.zip` to the `Themes` folder of the memory card. Do not unzip it.
2. On the Miyoo, open **Apps**, then **Themes**.
3. Choose your theme and press A.

## Good to know

- Themes are made for the 640x480 screen (Mini and Mini Plus). They have not been tested on the 752x560 screen of the Mini v4 and the Mini Flip. If you have one, please tell me how it looks in an [issue](https://github.com/Guilhermecmt/redonion-theme-creator/issues).
- What was tested: a theme saved by the page, in the RedOnion menu running on a PC. The Liquid Glass Aurora theme, which has the same design, runs on a Mini Plus. A `.zip` from this page has not been tried on a console yet.
- The glass tiles in Tweaks need [this change in RedOnion](https://github.com/Amiga500/Onion/pull/376). Without it, Tweaks keeps its plain tiles.
- The page was tested in Chrome. It needs a recent browser.
- Your photo stays on your computer. If you share the theme, the photo goes with it.

## Em português

Baixe o `redonion-theme-creator.html` na [última versão](https://github.com/Guilhermecmt/redonion-theme-creator/releases/latest) e abra no navegador. A página também está em português. Escolha as cores ou uma foto, salve o tema e copie o `.zip` para a pasta `Themes` do cartão, sem descompactar. No Miyoo, abra Apps e depois Themes.

## Change the page

The code is in `src`. `python build.py` joins everything in `redonion-theme-creator.html`.

## Credits and license

- White symbols from the Silky RedOnion theme, by DiMo + fireball33x. Tweaks symbols from RedOnion. RedOnion logo by dredvm.
- Font: Rubik, [SIL Open Font License 1.1](assets/OFL-Rubik.txt).
- Everything else: [GPL-3.0](LICENSE), the same license as RedOnion.
