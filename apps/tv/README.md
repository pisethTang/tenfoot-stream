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

Works in LG's simulator. Not tried on a real TV yet.

## LG

**In the simulator**

1. Download the [webOS TV 23 Simulator](https://webostv.developer.lge.com/develop/tools/simulator-installation), accept its licence, unzip it, and start it. Version 23 has the browser of the oldest LG TVs that the app supports ([why 2023](../../docs/adr.md)).
2. Choose **File > Launch App**, and select the folder `apps/tv/packages/lg`.

After a new `pnpm package:tv`, open the app again.

**In the simulator on Windows, with this repo in WSL**

Give the Linux files a drive letter first. This is needed only once, because Windows remembers it:

```sh
net.exe use U: '\\wsl.localhost\'$WSL_DISTRO_NAME /persistent:yes
wslpath -w apps/tv/packages/lg
```

The second command prints the folder as `\\wsl.localhost\<distro>\home\...`. Replace `\\wsl.localhost\<distro>` with `U:`, and paste the result, `U:\home\...`, into **File > Launch App**.

Without the drive letter, the app opens but closes as soon as a video starts, with the error "Render frame was disposed before WebFrameMain could be accessed". For Chromium 94, an address that starts with `\\` is on another computer. It doesn't let such a page make the `blob:` address that the player needs for the video.

**On a TV**, with the TV and the computer on the same network

You need LG's command line tool: `pnpm add -g @webos-tools/cli`.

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

## Data events

The app can report which shows were seen, opened, started and finished, to `/api/events` of the website. Give it the address of the website, and it sends the same events as the website does:

```sh
pnpm dev:web                                      # prints every event it gets
VITE_API_URL=http://localhost:3000 pnpm dev:tv    # in a second terminal
```

`pnpm package:tv` takes the address in the same way. A real TV needs the IP address of the computer instead of `localhost`. Without an address, the app sends nothing.

## How it differs from the website

- **Its files are on the TV.** So the build makes a plain script instead of a module, which browsers don't load from a file, and every address starts from `index.html`.
- **The video and its captions come from the internet,** as in any streaming app.
- **Back:** LG TVs go back in the browser's history by themselves. Samsung TVs leave it to the app, in `src/startSamsungBackKey.ts`.
