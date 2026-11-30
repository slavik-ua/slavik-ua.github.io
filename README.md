# Viacheslav-Illia Detsyk — portfolio

Source for the portfolio at https://slavik-ua.github.io/, published through GitHub Pages.

## Preview

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/.

## Design and content

The page opens with a terminal-style profile, the original portrait, and a CV download. CSS draws the subtle horizontal lines in the page background. Projects, skills, the kernel contribution, and contact follow in the document flow. The profile effects begin when the introduction enters view.

- `index.html`: semantic portfolio content, the supplied portrait, project descriptions and repository links, and a short internship availability ticker. The average is omitted from the page and plain-text profile.
- `styles.css`: responsive grid, type hierarchy, frame decoration, and dark/light themes.
- `script.js`: themes, clipboard controls, arrow-key navigation, a short profile reveal, rotating interests, and brief scramble on link hover/focus.
- `ascii-enhancements.js` and `assets/ascii/`: the previous orbit background. Edge Orbit comes from [bas3line/ascii](https://github.com/bas3line/ascii), under the MIT license in `assets/ascii/LICENSE.txt`.
- `llms.txt`: factual text profile copied by the header action.
- `assets/viacheslav-illia-detsyk-resume.pdf`: downloadable résumé compiled from `../basic-resume/main.typ`.

The interaction styles take inspiration from ascii.rest. Skills are grouped into Languages, Backend, and Tools. The arrow keys move between sections in page order. The ticker pauses on hover, while offscreen, and while the tab is hidden; reduced motion shows its sentence without scrolling. The site uses plain HTML, CSS, and JavaScript, with no framework, external fonts, or external runtime requests. Core content and navigation work without JavaScript. Animation is decorative and does not carry essential information.
