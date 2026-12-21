# GlobalMoney - GitHub Pages Ready

Design: first design, dark green #0A2E1F + black + gold #D4AF37.
Home page visible logo image removed. GlobalMoney text brand stays. Browser tab favicon logo stays same.
Email: vydratechnologies@gmail.com
Powered by Vydra

## Folder structure

```text
index.html
404.html
.nojekyll
about.html
market.html
calculators.html
scam-check.html
contact.html
login.html
signup.html
privacy-policy.html
terms.html
disclaimer.html
favicon.ico
apple-touch-icon.png
robots.txt
sitemap.xml
readme.md
blog/ (10 guide pages)
css/style.css
js/ (main, rates, google-rates, daily-tip, ticker, chatbot, auth, calculators, scam-check)
images/ (compressed webp posters, logo, favicon-32)
```

## GitHub Pages upload steps

1. Unzip the ZIP file.
2. Open your GitHub repository.
3. Upload the files and folders inside the ZIP. Do not upload the ZIP file itself.
4. In the repository root, `index.html` and `.nojekyll` must be visible directly. They must not be inside another folder.
5. Go to Settings, then Pages.
6. Build and deployment: Deploy from a branch.
7. Branch: main. Folder: / (root). Save.
8. Wait 1 to 5 minutes. Open: https://your-username.github.io/your-repo-name/

If `.nojekyll` does not upload because it is a hidden file, create it in GitHub: Add file, Create new file, name it `.nojekyll`, leave it empty, commit.

## Audit fixed

- index.html is in root.
- Local paths are relative: ./css/style.css, ./js/main.js, ./images/hero-website.webp, ../css/style.css for blog pages.
- File names are lowercase.
- .nojekyll added in root.
- 404.html added.
- Broken links, missing files and JavaScript syntax checked.
- Chatbot uses built-in answers on github.io, so no api/chat 404 console error on GitHub Pages.

Note: canonical and sitemap use https://globalmoney.online/. If you only use a github.io URL and do not connect the custom domain, update canonical, sitemap.xml and robots.txt with your github.io URL.
