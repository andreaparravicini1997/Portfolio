# Andrea Parravicini — Photography portfolio

A free, static website (HTML + CSS + JavaScript). No database, no subscription.

## Folder structure

| Folder / file | What it is |
|---|---|
| `Photos/` | **Your originals.** One subfolder per place (`Namibia`, `Peru`, …). Never published online. |
| `content/places.json` | Captions (EN/IT), locations, tags, map coordinates, featured photos, place intros. |
| `content/site.json` | Your name, homepage statement, About text, contacts. |
| `docs/` | **The website.** Generated web images + pages. This is what gets published. |
| `scripts/` | The build script and the local preview server. |

## Add new photos

1. Export your photos (full size JPG is fine) into `Photos/<Place>/`.
   A new folder = a new place on the site.
2. Run:
   ```
   npm run build
   ```
   This creates the web versions (max 2000 px, no GPS data), reads camera / lens / settings
   from the file, and adds the new photos to `content/places.json` with empty captions.
3. Open `content/places.json` and fill in, for each new photo:
   - `caption`: `{ "en": "...", "it": "..." }`
   - `location`: e.g. `"Kyoto"`
   - `tags`: any of `landscape`, `street`, `architecture`, `wildlife`, `people`, `motorsport`, `bw` (or new ones)
   - `coords`: `[latitude, longitude]` to put it on the map (right-click a spot in Google Maps to copy them), or `null`
   - `featured`: `true` to show it on the homepage
   The order of photos in the file is the order on the site.
4. Run `npm run build` again, then preview:
   ```
   npm run serve
   ```
   and open http://localhost:4173

## Remove a photo

Delete it from `Photos/` and from `content/places.json`, then `npm run build`.

## Other settings

- Homepage photo: `"hero"` in `content/site.json` (`"Folder/file.jpg"`).
- Cover of a place: `"cover"` in `content/places.json`.
- Contact form: create a free form on https://formspree.io, then paste its URL
  (e.g. `https://formspree.io/f/xxxxxx`) into `"formEndpoint"` in `content/site.json`.
