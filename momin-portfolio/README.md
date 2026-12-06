# Momin Ilyas portfolio

## Run locally

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Update the content

- Edit project cards, home-page featuring, GitHub URLs and demo URLs in `src/projects.js`. Empty links display disabled buttons.
- Set the GitHub profile URL and edit credentials, skills and contact details in `src/content.js`.
- Replace `public/momin-ilyas-cv.pdf` with your final CV under the same filename.
- The contact form opens a prefilled draft in the visitor's default email app.

## Deploy

On Vercel, use the Vite preset with `npm run build` and the `dist` output directory. The included rewrite supports direct visits to portfolio pages. On Hostinger with Apache, upload the contents of `dist` to the domain's web root, including the hidden `.htaccess` file.

After choosing a public domain, set the Open Graph image URL in `index.html` to the absolute URL for `/social.jpg`.
