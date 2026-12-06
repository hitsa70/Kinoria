# Kinoria — Kinusaiga Art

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

## Hostinger deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds the site on pull requests and deploys to Hostinger over SSH when a commit is pushed to `main` (or when manually started from the Actions tab).

In Hostinger hPanel, enable SSH access and authorize the public key for a dedicated deployment key. Then add these repository **Actions secrets** in GitHub under **Settings → Secrets and variables → Actions**:

- `HOSTINGER_SSH_HOST`: SSH hostname from Hostinger hPanel
- `HOSTINGER_SSH_PORT`: SSH port from Hostinger hPanel
- `HOSTINGER_SSH_USER`: SSH username from Hostinger hPanel
- `HOSTINGER_SSH_PRIVATE_KEY`: private half of the deployment key (never commit or send it in chat)
- `HOSTINGER_SSH_KNOWN_HOSTS`: verified SSH host key entry for the Hostinger server
- `HOSTINGER_DEPLOY_PATH`: absolute document-root path for `kinoria.in`

The workflow uploads the production build to `HOSTINGER_DEPLOY_PATH`. Point your domain at the Hostinger hosting account and enable SSL in hPanel; the workflow publishes website files but does not change DNS or SSL settings.

## Inquiries

The inquiry form validates details in the browser and opens a prefilled email draft with the recipient and subject in their proper fields. The visitor reviews and sends it from their own email app. The static site does not support email attachments or send/store inquiries.
