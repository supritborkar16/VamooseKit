# USB Kit V2

The kit as a page in your browser. Double-click `Open USB Kit.bat`. New here? Open `START HERE.html`. Keep this folder next to the `KIT` folder: V2 uses its backup engine.

A small helper window opens, minimized. It does the copying, so leave it open. Press **Finish** on the page when you are done.
It works without internet and without installing anything.

## Backup

1. Choose Essentials, Quickest, Everything, or switch rows on and off yourself. The search box adds any other file or folder.
2. The panel on the right shows the time, the size, how full the drive will be, and how much of your files is covered.
3. Press **Start backup**. While it copies, you can switch on more and add it. It is saved next.
4. The finished screen lists what is safely copied, what could not be, and what you did not choose.

- Backups go in `PC backups` on the drive, in the same form as those of the terminal kit. Each version can go on with one of the other.
- Next time only new and changed files are copied. A changed file replaces its older copy.
- Every copy is read back and compared. Passwords, keys, sign-ins, Windows and programs are left out.
- There is no password on a backup.
- To put files back, open the full kit menu, press 6, then R.

## Google Drive

Drop files on the page. They wait in `For Google Drive`, in this folder. **Open my Drive folder** opens your Drive in a new tab and that
folder in a window, so you can drag them across. You sign in to Google in the browser: the kit never sees your password.
If the Google Drive program is on the PC, drops can also go straight into it.

## Files

| File | What it does |
|---|---|
| `START HERE.html` | The guide, step by step |
| `Open USB Kit.bat` | Opens the kit |
| `For Google Drive/` | Files you dropped for Google Drive |
| `app/helper.ps1` | Starts everything and keeps it going |
| `app/web.ps1` | The web server. Only this PC, and only the page it opened, can use it |
| `app/backup.ps1` | The backup job and the line of what comes next |
| `app/answers.ps1` | Everything the page can ask |
| `app/page/` | The page itself |

`app/data` (your choices) and `For Google Drive` are private and stay out of Git.
