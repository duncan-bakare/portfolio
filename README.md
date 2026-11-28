# Duncan Bakare: portfolio

Single-page portfolio built with Bootstrap 5.3, custom CSS and vanilla JavaScript.

## Structure

```
index.html            the portfolio
deliverables.html     CA2 deliverables page (components, features, hosted URL)
css/styles.css        theme and layout on top of Bootstrap
js/data.js            content: profile, modules, projects  <- edit this
js/main.js            interactive features
assets/img/           profile photo and favicon
.github/workflows/    GitHub Pages deploy pipeline
```

## Before submitting

1. Replace `assets/img/profile.jpg` with your own photo (same file name, square or portrait).
2. In `js/data.js`, add your Year 3 semester 1 modules (the one remaining `TODO`).
3. Update the URL in `deliverables.html` if your repo name isn't `portfolio`.

## Run locally

Open `index.html` in a browser, or use the VS Code "Live Server" extension.

## Deploy to GitHub Pages

```powershell
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/duncan-bakare/portfolio.git
git push -u origin main
```

Then on GitHub: **Settings > Pages > Build and deployment > Source > GitHub Actions**.
The workflow in `.github/workflows/deploy.yml` publishes the site on every push to `main`.
The site goes live at `https://duncan-bakare.github.io/portfolio/`.
