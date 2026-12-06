# Kinoria — Kinusaiga Art
 https://kinoria.in/

Kinoria is the portfolio of Rutuja Pawale, a Kinusaiga artist creating handcrafted textile compositions. The site is a static Angular website: the gallery and images are included in the repository, and inquiries open a draft in the visitor's email app addressed to **kinoriacares@gmail.com**. There is no database, API, or server-side email service.

## Run and build

Requirements: Node.js 22 and npm.

```bash
./setup.sh
cd web
npm start
```

Create a production build with `cd web && npm run build`. The deployable files are written to `web/dist/web/browser`.

## Update artwork

There is no image-upload form on the website. Add the image file to **`web/src/assets/`**, then reference it in **`web/src/app/artworks.ts`** using a path starting with `assets/` (do not include `src/`):

```ts
{
  id: 7,
  title: 'My New Artwork',
  description: 'A short description of the piece.',
  images: ['assets/my-new-artwork.jpg']
}
```

The file path above must match the image's filename and extension exactly. The first image is used in the collection; all listed images appear in the preview. Save both changes, then commit and push to `main` to publish them.


## Inquiries

The inquiry form validates details in the browser and opens a prefilled email draft with the recipient and subject in their proper fields. The visitor reviews and sends it from their own email app. The static site does not support email attachments or send/store inquiries.
