# 🧵 Kinoria — Kinusaiga Art

> **Crafted to be cherished.** Handcrafted textile art by Rutuja Pawale.

## 🌿 About

Kinoria is the creative portfolio of **Rutuja Pawale**, a Kinusaiga artist who transforms fabric, color, and texture into expressive framed compositions. Inspired by nature and shaped with patience, each piece celebrates the character of cloth and the beauty of thoughtful craft.

Explore the collection, browse artwork in the full-screen image viewer, and get in touch about commissions. The inquiry form prepares an email draft on your device, so you can review it before sending.

📸 Follow the studio on [Instagram](https://www.instagram.com/_.kinoria._/) · **@_.kinoria._**

## ✨ Highlights

- 🖼️ A growing collection of Kinusaiga-inspired textile art
- 🔍 Full-screen image previews with zoom, keyboard navigation, and product thumbnails
- 💌 Inquiry form with validation and optional reference-file sharing
- 📱 Responsive layout for desktop and mobile

## 🧰 Tech stack

- **Frontend:** Angular 20 (standalone components, SCSS)
- **Backend:** ASP.NET Core 10 Web API
- **Database:** SQLite with Entity Framework Core
- **Inquiry form:** Opens a prefilled draft in the visitor's default email app
- **API email:** SMTP via MailKit and MimeKit for direct API submissions

## 📁 Project structure

```text
Kinoria/
├── api/
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   ├── Resources/
│   ├── Services/
│   ├── appsettings.json
│   └── Kinoria.Api.csproj
├── web/
│   ├── src/
│   └── proxy.conf.json
└── setup.sh
```

The setup script restores API and frontend dependencies without overwriting project files.

## ✅ Prerequisites

- .NET 10 SDK
- Node.js and npm
- SMTP credentials only if using the API inquiry endpoint directly

## ⚙️ Setup

Run setup from the project directory:

```bash
./setup.sh
```

This restores the API and frontend dependencies and prepares the project for local development.

## 💌 Inquiry emails

The website's inquiry form opens a prefilled email draft addressed to the Kinoria contact email. The visitor reviews it and sends it from their own email app; the website does not send or store the draft. When a reference file is selected, browsers that support file sharing open the device share sheet so the visitor can choose an email app. The recipient may need to be entered there. Unsupported browsers fall back to a normal email draft and require the file to be attached manually.

The API also exposes `POST /api/inquiry` for direct callers. That endpoint stores submissions and attempts SMTP delivery. Configure SMTP only if you use that endpoint:

```bash
cd api
dotnet user-secrets init
dotnet user-secrets set "Smtp:Password" "<smtp app password>"
```

The default configuration contains SMTP host, port, sender, and recipient settings in `api/appsettings.json`. Override these with `appsettings.Development.json` or user secrets as needed.

## 💻 Run locally

Start the API:

```bash
cd api
dotnet run --urls http://127.0.0.1:5050
```

In a second terminal, start the Angular app:

```bash
cd web
npm install
npm start
```

The Angular development server proxies `/api` requests to `http://127.0.0.1:5050`. In production, serve the frontend and API on the same origin or configure your reverse proxy to route `/api` to the API. The API uses SQLite at `kinoria.db`.

## 📸 Instagram

The site links directly to Rutuja Pawale's public Instagram profile: [@_.kinoria._](https://www.instagram.com/_.kinoria._/). No Instagram API credentials or tokens are used.

## 🔌 API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/artworks` | List seeded artworks |
| `POST` | `/api/artworks/{id}/like` | Increment an artwork's like count |
| `POST` | `/api/artworks/{id}/dislike` | Increment an artwork's dislike count |
| `POST` | `/api/inquiry` | Submit an inquiry with an optional JPG, PNG, WEBP, or PDF attachment |

Direct API inquiry submissions are written to SQLite before email delivery is attempted. Failed delivery is logged while the inquiry remains stored. The website's mail-app flow bypasses this endpoint.
