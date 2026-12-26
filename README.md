<p align="center"><a href="https://supritborkar16.github.io/VamooseKit/"><img src="docs/logo.svg" width="112" alt="VamooseKit logo: a red check mark shaped like a V"></a></p>

<h1 align="center">VamooseKit</h1>

<p align="center">Pack up your Windows PC onto a USB stick. Every copy is checked.</p>

<p align="center"><img src="docs/hero.svg" width="100%" alt="VamooseKit: files travel from a Windows PC to a USB stick, and every copy is checked"></p>

<p align="center">
  <b>Resetting, selling or repairing your PC? Save your files first, with one double-click.</b><br>
  Nothing to install. No internet needed. No account.
</p>

<p align="center"><b>The website is now available:</b> <a href="https://supritborkar16.github.io/VamooseKit/"><b>supritborkar16.github.io/VamooseKit</b></a><br>Point at the app to see what each part does, damage a copy to see it caught, and look inside.</p>

<p align="center">
  <a href="#install-it">Install</a> ·
  <a href="#what-you-need">What you need</a> ·
  <a href="#how-much-can-it-store">How much it stores</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#get-your-files-back">Get files back</a> ·
  <a href="#good-to-know">Good to know</a>
</p>

## What it does

You run it from a USB drive. A page opens in your browser, you tick what matters, and it copies that to the drive.

<img src="docs/choose.png" width="100%" alt="The main page: quick choices, a list of what can be saved, and a panel with the time, the size and the room left on the drive">

| Press | What you get |
|---|---|
| **Everything** | All your files, app data and a list of your apps |
| **Essentials** | App list, settings, notes, and app data up to 100 MB each. **Not** your Documents or Pictures |
| **Quickest** | As much as fits in about 5 minutes |
| **My choice** | Only what you tick. The search box adds any other file or folder |

When it is done, it tells you what is safe, what could not be copied, and what you did not choose:

<img src="docs/done.png" width="100%" alt="The finished page: a list of everything that was safely copied, with the number of files and the size">

There is also a **Google Drive** page. Drop files on it and they wait on the stick until you drag them into your Drive.

<details>
<summary>See the Google Drive page</summary>
<br>
<img src="docs/drive.png" width="100%" alt="The Google Drive page: a box to drop files on, the files that wait, and a button that opens your Drive">
</details>

<sub>The screenshots use made-up files and a made-up USB drive.</sub>

## What you need

| | Bare minimum |
|---|---|
| **PC** | Windows 10 or 11. Tested on Windows 11. It does not run on Mac, Linux or phones |
| **Drive** | Any USB stick or external drive with room for your files. The kit itself is under 1 MB |
| **Browser** | Any modern one, such as Edge, which comes with Windows |
| **To install** | Nothing. It uses the PowerShell that is already in Windows |
| **Internet** | Only to download the kit. Backing up works offline |

Some school and work PCs block scripts. The kit cannot run there.

## Install it

<img src="docs/install.svg" width="100%" alt="1. Download the ZIP and extract it. 2. Copy the folder to your USB drive. 3. Double-click Open VamooseKit.bat">

1. On this page, press the green **Code** button, then **Download ZIP**. Right-click the ZIP and choose **Extract All**.
2. Copy the extracted folder to your USB drive.
3. Open that folder on the drive and double-click **`Open VamooseKit.bat`**.

If Windows shows a warning, that is because the file came from the internet. Choose **More info**, then **Run anyway**.

### Make your first backup

1. Under **Saving to**, check that it shows your USB drive and not `C:`. If not, press **Change**.
2. Press **Everything**, or tick what you want.
3. Press **Start backup**. Leave the drive in, and leave the small helper window open: it does the copying.
4. Read the result, press **Finish** or close the page, and eject the drive.

Closing the page also stops a backup that is still running, after your browser asks if you are sure. What is saved stays saved. If Windows says the drive is in use, wait a few seconds and eject again.

Next time only new and changed files are copied, so it is much faster. For a guide with a step-by-step checklist, open `START HERE.html`.

## How much can it store?

**As much as your drive can hold.** The kit has no limit of its own. It always leaves 100 MB free, and shows whether your files fit before it starts.

| Drive | Real space | Photos of 3 MB, about | Time to fill it, about |
|---|---|---|---|
| 32 GB | 30 GB | 10,000 | 25 min to 1 hour |
| 64 GB | 60 GB | 21,000 | 45 min to 1.5 hours |
| 128 GB | 119 GB | 42,000 | 1.5 to 3 hours |
| 1 TB | 931 GB | 333,000 | 11 hours or more |

<sub>The times are estimates for a stick that saves 25 MB each second, the speed the kit assumes until it has measured yours. The longer time is for many small files. Fast drives take much less.</sub>

**Files bigger than 4 GB** do not fit on a drive with the FAT32 format. Use exFAT or NTFS for those. Formatting erases a drive, so do it before you put anything on it.

## How it works

<img src="docs/one-file.svg" width="100%" alt="Every file is read, gets a SHA-256 fingerprint, is written under a temporary name, is read back from the drive and is compared">

The page in your browser only shows and asks. A small helper on your PC does the work:

```mermaid
flowchart LR
    A["Open VamooseKit.bat"] --> B["Helper<br>(PowerShell)"]
    B <-->|"only on this PC,<br>with a secret key"| C["Page in<br>your browser"]
    B --> D["Backup engine"]
    E[("Your files")] -->|"only read"| D
    D -->|"copied and checked"| F[("PC backups<br>on the USB drive")]
```

1. **Look.** The helper goes through your folders and counts files and sizes. It opens small files where needed, to spot private keys.
2. **Plan.** It measures how fast the drive is, and works out the time and the space.
3. **Copy and check.** Each file goes through the five steps above.
4. **Report.** It writes a `Summary.txt` with what was saved and what was not.

### What it leaves out

| Left out | Why |
|---|---|
| Known places of passwords, sign-ins, private keys and `.env` files | A backup has no password, so these should not be in it |
| Windows, installed programs | They cannot be copied that way. You get a list of your apps instead |
| Caches, `node_modules` and the like | They can be made or downloaded again |
| OneDrive files that are only online | They are not on your PC |

It cannot recognise everything. A document in which **you typed a password yourself** is copied like any other file.

## Get your files back

There is no restore button yet. A backup is a normal folder, so you copy files back by hand, on any PC, even without the kit:

```text
PC backups/
└─ MY-LAPTOP 2026-12-25 1830/
   ├─ Summary.txt     what was saved, and what was not
   ├─ files/          your files: Documents, Pictures, Desktop ...
   ├─ apps/           the list of your apps
   ├─ files.tsv       the fingerprint of every file
   └─ backup.json     where every folder came from
```

To install your apps again, open a terminal in the `apps` folder. This works for apps that Windows can find, and needs internet:

```powershell
winget import -i winget.json --ignore-unavailable --ignore-versions
```

## Good to know

- **There is no password on a backup.** Anyone who has the drive can read it. Keep it somewhere safe.
- **It keeps one version.** A changed file replaces its older copy.
- **Check before you erase a PC.** Read the finished page, and open a few files from the drive.
- **Pulled the drive out too early?** Plug it in and start again. It goes on from where it was.

<details>
<summary><b>What is in this repository</b></summary>
<br>

| File | What it does |
|---|---|
| `Open VamooseKit.bat` | Starts the kit |
| `START HERE.html` | The guide with a checklist |
| `app/helper.ps1` | Starts everything and keeps it going |
| `app/web.ps1` | The small web server, for this PC only |
| `app/answers.ps1` | Everything the page can ask |
| `app/backup.ps1` | The backup job and the queue |
| `app/engine/` | Looks, copies and checks |
| `app/page/` | The page you see |
| `site/` | The website. It is not in the ZIP |

The kit makes `PC backups`, `For Google Drive` and `app/data` when you use it. They are private, and Git ignores them.

</details>

## License

[MIT](LICENSE)
