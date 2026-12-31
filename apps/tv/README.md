# TV app

This is the app for LG and Samsung TVs from 2023 on. People use it with the arrow keys and the OK button of their remote. You can try it in a browser with the arrow keys and Enter, because that is what a remote sends.

```sh
pnpm dev:tv       # try it in a browser
pnpm package:tv   # make the packages for a TV
```

`package:tv` puts three things into `apps/tv/packages`:

| What | What it is |
| --- | --- |
| `io.github.pisethtang.tenfoot_0.1.0_all.ipk` | The app for LG, ready to install |
| `lg/` | The same app as a folder, which LG's simulator can open |
| `samsung/` | The app for Samsung, which has to be signed before a TV accepts it |

The app works in LG's simulator, but it hasn't been tried on a real TV yet.

## LG

**In the simulator**

1. Download the [webOS TV 23 Simulator](https://webostv.developer.lge.com/develop/tools/simulator-installation), accept its licence, unzip it, and start it. It has to be version 23, because that one has the browser of the oldest LG TVs that the app supports ([why 2023](../../docs/adr.md)).
2. Choose **File > Launch App**, and select the folder `apps/tv/packages/lg`. You can then use the app with the remote on the right.

![The window of LG's simulator: a black cartoon bird on the TV screen, and a remote with an arrow pad to the right of it](../../docs/assets/webOS_23_simulator.png)

When you've run `pnpm package:tv` again, open the app again too, so that it loads the new files.

**In the simulator on Windows, with this repo in WSL**

The Linux files need a drive letter first. You only have to do this once, because Windows remembers it:

```sh
net.exe use U: '\\wsl.localhost\'$WSL_DISTRO_NAME /persistent:yes
wslpath -w apps/tv/packages/lg
```

The second command prints the folder as `\\wsl.localhost\<distro>\home\...`. Replace `\\wsl.localhost\<distro>` with `U:`, so that it becomes `U:\home\...`, and paste that into **File > Launch App**.

Without the drive letter, the app opens but closes as soon as a video starts, with the error "Render frame was disposed before WebFrameMain could be accessed". That happens because Chromium 94 takes an address that starts with `\\` for another computer, and it doesn't let a page from there make the `blob:` address that the player needs for the video.

**On a TV**

The TV and the computer have to be on the same network, and you need LG's command line tool, which you install with `pnpm add -g @webos-tools/cli`.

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

## Link the TV

When the app knows the address of a website, its home screen has a button "Link this TV" at the top right. The button leads to a code of six letters, which you type in on the website under "Link your TV". From then on, a video that you stop on one of the two devices goes on at the same place on the other.

To try it on a computer, the website and the app each need one address, which they read from a file called `.env.local`. Git ignores these files, so you make them yourself:

| File | What to put in it | What the address is |
| --- | --- | --- |
| `apps/web/.env.local` | `DATABASE_URL=postgresql://postgres@127.0.0.1:5433/postgres` | The database on your computer, which remembers where people stopped |
| `apps/tv/.env.local` | `VITE_API_URL=http://localhost:3000` | The website on your computer |

Then start these three, each in its own terminal:

```sh
pnpm dev:database
pnpm dev:web
pnpm dev:tv
```

A real TV or a simulator can use the website that is online instead. For that, put `VITE_API_URL=https://tenfoot.seth-tang.me` into `apps/tv/.env.local` and run `pnpm package:tv`.

## Data events

The app can tell the website which shows were seen, opened, started and finished. It sends these events to `/api/events`, so it has to know where the website is.

A page of the website simply sends its events to the address it came from. The TV app comes from the TV itself, or from port 5173 while you work on it, and there is no API in either place. That is why its address goes into `apps/tv/.env.local`, as in the table above.

- Vite, the tool that builds the app, reads that file and puts the address into the app's code. It only does this with names that start with `VITE_`, so nothing else from the file ends up in the app.
- `pnpm dev:web` runs at `http://localhost:3000`. If something else already uses port 3000, it takes the next free one and prints that address, and then the file needs that one.
- On a real TV, `localhost` means the TV itself. To send events to your computer from there, use the computer's IP address.
- Without an address, the app works as usual and just sends nothing.

## How it differs from the website

- Its files are on the TV, and browsers don't load a script of the type "module" from a file. The build therefore makes a plain script, and every address starts from `index.html`.
- The video and its captions still come from the internet, as in any streaming app.
- The Back key of an LG TV goes back in the browser's history by itself. A Samsung TV leaves that to the app, which does it in `src/startSamsungBackKey.ts`.
