# echocare website

Source of the echocare website, [echocare.help](https://echocare.help), in English and German.

Echocare is a healthtech project from Lviv, Ukraine, developing an AI companion that notices small changes in stroke recovery. The site explains the idea, how the AI will work, safety and privacy, who it is for, and how to get in touch.

## Technology

A static website: plain HTML, CSS and a small JavaScript file. There is no build step and no package manager. It is hosted on Cloudflare.

- No cookies, no analytics, no tracking and no third-party code.
- Fonts are served from this site.
- The browser remembers the language choice in its own local storage. It never leaves the device.
- The contact form does not send or store anything. It only prepares an email that the visitor sends from their own mail app or Gmail.

## Structure

```
index.html            English home page
about/                About
ai-team/              The AI team
how-it-works/         How it works
safety/               Safety
privacy/              Privacy policy
legal/                Legal information
who-it-is-for/        Who it is for
pricing/              Pricing (coming soon)
contact/              Contact form
de/                   German version, with its own page names
assets/               CSS, JavaScript, fonts, brand images, social images
404.html, robots.txt, sitemap.xml, manifest.webmanifest
```

## View locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Licence

All rights reserved. See [LICENSE](LICENSE). The fonts in `assets/fonts` are third-party works licensed under the SIL Open Font License 1.1: Nunito (The Nunito Project Authors) and Atkinson Hyperlegible (Braille Institute of America, Inc.).

## Contact

contact@echocare.help
