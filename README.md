# GL Dining website

Website for The Library, GL Dining's restaurant in Norman, Oklahoma. MIS 4013 team project.

**Live site:** https://gldining-norman.github.io/

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| The Library | `library.html` |
| Menus | `menus.html` |
| Q&A | `faq.html` |
| Careers (job application) | `careers.html` |
| Contact and reviews | `contact.html` |
| Design system | `style-guide.html` |

## Structure

- `assets/css/gl.css`: design tokens, components and responsive layout
- `assets/css/fonts.css`: self-hosted web fonts
- `assets/js/gl.js`: hours and open-now status, photo slideshow, menu tabs, form validation, job application steps
- `assets/img/`, `assets/fonts/`: images and fonts
- `assets/vendor/leaflet/`: Leaflet 1.9.4 for the campus map on Home (aerial tiles from Esri World Imagery)

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

CSS and JS links carry a version (`gl.css?v=202612102305`). Bump it in every page whenever `gl.css`, `fonts.css` or `gl.js` changes, so browsers load the new file instead of a cached copy.

## Notes

- Blu closed in late 2026, so all Blu content was removed.
- Forms send through Formspree (`GL_CONFIG.endpoint` in `assets/js/gl.js`).
- Hours live in one place, `HOURS` in `assets/js/gl.js`; every "Today …" hours dropdown on the site reads from it.
- The design system page (`style-guide.html`) asks for the team password. It's a simple in-browser lock, not real security.
- Two OU photos on Home (Bizzell Library, South Oval gates) load from Wikimedia Commons (CC BY-SA 4.0, Michael Barera). Keep the credit line under the campus section.
- The Library logo is `assets/img/library-logo.svg`, traced from a photo of the logo on the restaurant's sign (white badge, black ink). Re-trace it with `python3 tools/trace_logo.py <photo.jpg> assets/img/library-logo.svg` (needs `pip install opencv-python-headless potracer`).
- Photos of The Library itself (`assets/img/library-*.jpg`) are the team's own December 2026 shoot, resized to 1400px with camera metadata removed.
- Menus match the printed food and drink menus photographed in December 2026. Update `menus.html` when the printed menus change.

## Team

Emma, Ava, Claire, Brooke, Maddie

