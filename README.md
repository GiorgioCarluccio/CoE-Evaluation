# Evaluation Center of Excellence · OpenEconomics

Live dashboard to allocate people to activities, with shared real-time state. On screens at least 1000px wide, **Griglia** shows activities as rows and people as columns: click a cell to assign or remove someone (arrow keys move between cells). **Schede**, which replaces the grid on narrower screens, shows one card per activity: choose **+ Persona** to assign someone and the **×** beside a name to remove them. **Cerchi** shows two linked sunburst charts, one from markets to activities to people, the other from people to activities: click a slice to enlarge it, the centre to go back. Click a person's name at the top of a grid column to see only their activities; click it again, or the green label in the toolbar, to see everything. The panel at the top rotates through seven statistics, one every 4 seconds; it waits while the pointer is on it, and the squares jump to a chart. **Tutte le statistiche** opens the full page. Search and filters (status, activities without people) make workload easy to scan. Assignment, status and archive changes can be undone from the message that appears for a few seconds afterwards.

Use **Gestisci attività** to add, rename, move to another sector, archive or restore activities. Archiving hides an activity but keeps its people and status; only archived activities can be deleted permanently.

The published pages are [`index.html`](index.html) and [`stats.html`](stats.html) (read-only statistics). Both use the files in `assets/`:
`shared.js` (Firebase config, people, statuses, sectors), `charts.js` and `charts.css` (statistics) and `base.css` (common styles).

- **Viewers**: open the public URL and see the current allocation, updating live.
- **Editing**: anyone can assign or remove people directly from each activity card — changes sync to everyone instantly.
- **Hosting**: GitHub Pages (static). Shared state lives in **Firebase Realtime Database**.

> Until Firebase is configured, the page runs in *local-only* mode (a yellow banner shows):
> it works, but each browser keeps its own private copy. Configure Firebase to share state.

---

## 1. Create the Firebase project (one time, ~5 min, free)

1. Go to <https://console.firebase.google.com/> → **Add project** (e.g. `coe-allocation`).
   You can skip Google Analytics.
2. In the left menu: **Build → Realtime Database → Create Database**.
   - Pick a location (e.g. *europe-west1*).
   - Start in **locked mode** (we set rules below).
3. Register a **Web app**: Project settings (gear icon) → **Your apps** → **`</>`** (Web).
   Give it a nickname; **don't** enable Hosting. Copy the `firebaseConfig` object shown.

### Set the database rules (open read/write — matches "anyone can edit")

In **Realtime Database → Rules**, paste this and **Publish**:

```json
{
  "rules": {
    "allocation": {
      ".read": true,
      ".write": true
    }
  }
}
```

> This makes the `allocation` node publicly readable and writable — appropriate for an
> internal team tool where anyone may edit. To later restrict editing, replace `.write`
> with an auth condition and add Firebase Auth.

## 2. Paste the config into `assets/shared.js`

Near the top of the file there is a `firebaseConfig` object with
`PASTE_…` placeholders. Replace it with the values from step 1. These values are **public**
and safe to commit (security is enforced by the database rules above).

Commit and push the change. The yellow banner disappears once configured.

## 3. Enable GitHub Pages

1. On GitHub: **Settings → Pages**.
2. **Build and deployment → Source**: *Deploy from a branch*.
3. **Branch**: `main`, folder `/ (root)` → **Save**.
4. After a minute the site is live at:
   `https://giorgiocarluccio.github.io/CoE-Evaluation/`

Share that URL with external users for read/monitor; they can also edit (open editing).

---

## Notes

- The old standalone file `OE_attività_risorse.html` is kept as a backup; it is **not**
  shared-state. The live, synced version is `index.html`.
- State is stored in the database under `allocation/v4` as `{ createdAt, activities }`, where each activity is
  `{ name, area, status, order, archived, archivedAt, people }`. Each change saves only the fields it touches, so
  simultaneous edits do not overwrite each other.
- `allocation/v4` is created automatically from `allocation/v3` the first time the new page is opened.
  `v3` is then left untouched as a backup and is no longer read.
- Activities are managed in the page. The `SEED` list in `index.html` is only used for that first copy;
  people and sectors are defined in `assets/shared.js`.
- On 23 December 2026, 32 past activities were added to the archive: 8 from `allocation/v3` and 24 rebuilt from
  git history and `allocation/history`. People and status are included only where they were recorded.
- A log of changes is kept in `allocation/history`.
- The status pill in the header shows: *sincronizzato* (synced), *salvataggio…* (saving),
  *non connesso* (no connection) or *salvato in questo browser* (local-only mode, changes are not shared).
