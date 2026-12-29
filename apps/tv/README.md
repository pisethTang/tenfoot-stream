# TV app

For LG and Samsung TVs from 2023. Their remotes send the arrow keys, OK as Enter, and a few extra keys.

```sh
pnpm dev:tv       # try it in a browser, with the arrow keys and Enter
pnpm package:tv   # make the packages for a TV
```

`package:tv` puts these in `apps/tv/packages`:

| What | For |
| --- | --- |
| `io.github.pisethtang.tenfoot_0.1.0_all.ipk` | LG: ready to install |
| `lg/` | LG: the same app as a folder, for the simulator |
| `samsung/` | Samsung: has to be signed first |

Not tried on a real TV yet.

## LG

You need LG's command line tool: `npm install -g @webos-tools/cli`.

**In the simulator**

1. Download the [webOS TV 23 Simulator](https://webostv.developer.lge.com/develop/tools/simulator-installation), accept its licence, and unzip it.
2. Run `ares-launch -s 23 -sp <folder of the simulator> apps/tv/packages/lg`.

**On a TV**, with the TV and the computer on the same network

1. On the TV, install the [Developer Mode app](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app), log in with an LG developer account, and switch on Dev Mode and Key Server.
2. Run `ares-setup-device` and add the TV: its IP address, port 9922, user `prisoner`.
3. Run `ares-novacom --device <name> --getkey` and type the passphrase from the TV.
4. Run `ares-install --device <name> apps/tv/packages/io.github.pisethtang.tenfoot_0.1.0_all.ipk`.
5. Run `ares-launch --device <name> io.github.pisethtang.tenfoot`.

## Samsung

A Samsung TV only installs apps that are signed with a certificate from Samsung, so you need Tizen Studio and a Samsung account.

1. In Tizen Studio, [create a Samsung certificate](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html) for your TV.
2. On the TV, [switch on developer mode](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html): open Apps, type 12345, and enter the IP address of the computer.
3. Run `tizen package -t wgt -s <name of the certificate profile> -- apps/tv/packages/samsung`.
4. Run `tizen install -n <the .wgt file> --target <name of the TV>`.

## How it differs from the website

- **Its files are on the TV.** So the build makes a plain script instead of a module, which browsers don't load from a file, and every address starts from `index.html`.
- **The video and its captions come from the internet,** as in any streaming app.
- **Back:** LG TVs go back in the browser's history by themselves. Samsung TVs leave it to the app, in `src/startSamsungBackKey.ts`.
