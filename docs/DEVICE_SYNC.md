# Sync your progress between phone and computer

WRITEPRO BD keeps your progress in the browser you use. To use **one shared progress record on two devices** (for example your phone and your desktop) without a Claude subscription, login system or server, the app saves it in a private file in **your own GitHub repository**.

## One-time setup (about 5 minutes)

### 1. Create a private repository for your progress
1. Go to github.com → **+** → **New repository**.
2. Name: `writepro-progress`. Choose **Private**. Leave "Add a README" unticked.
3. Click **Create repository**.

### 2. Create a token that can open only that repository
1. Go to **github.com/settings/personal-access-tokens/new** (fine-grained token).
2. **Token name:** `writepro sync`. **Expiration:** choose the longest you are comfortable with. You will need a new token when it expires.
3. **Repository access:** **Only select repositories** → choose `writepro-progress`.
4. **Permissions → Repository permissions → Contents:** **Read and write**.
5. Click **Generate token** and copy it. It starts with `github_pat_`.

### 3. Connect your first device (for example the desktop)
1. Open the WRITEPRO BD website (your Netlify site, or the app installed from it).
2. Go to **Settings → Sync between your devices**.
3. **Repository:** `your-username/writepro-progress`. **GitHub token:** paste it.
4. Press **Connect**. It should say **Synced**.

### 4. Connect your second device (for example the phone)
Open the same website on the phone and repeat step 3 with the **same repository**. You can reuse the token, or make a second one in the same way.

Your desktop progress appears on the phone. If the phone already had some progress of its own, that is kept as a backup in Settings; it does not overwrite your real progress.

## Everyday use

- **Uploads:** changes upload a few seconds after you make them.
- **Downloads:** when you open the app, or switch back to it, it downloads the newest progress from the other device.
- **Status:** the sidebar or menu shows **Synced with your devices**.
- **Use one device at a time.** If both devices change progress at the same moment, the newer version is kept, and the other is saved as a **backup** you can restore under **Settings → Restore this backup**.

## Good to know

- **Where it works:** on the website and the installed app (Netlify, GitHub Pages or any host), and in the stand-alone file. It does not work inside the claude.ai viewer, which cannot contact GitHub. There, progress is saved to your claude.ai account instead.
- **The token stays on your devices.** It is stored only in each device's browser. It is never included in exports or in the progress file, and it can open only the one repository you chose.
- **Changing or ending sync:** to stop syncing on a device, use **Disconnect this device**. To cut off access completely, delete the token on GitHub (Settings → Developer settings → Personal access tokens).
- **History of your progress:** GitHub keeps every version of the progress file. If something goes wrong, earlier versions are in the repository's history.
- **Backups:** **Settings → Export progress** still works as a separate backup.

## If something goes wrong

| Message | What to do |
|---|---|
| "GitHub rejected the token" | The token is wrong or has expired. Create a new token (step 2) and connect again |
| "The token is not allowed to change this repository" | Give the token **Contents: Read and write** on that repository |
| "Repository not found" | Check the name (`username/writepro-progress`) and that the token was given access to it |
| "GitHub could not be reached" | Check your internet connection; the app tries again automatically |
