# GL Dining website

Website for The Library, GL Dining's restaurant in Norman, Oklahoma. MIS 4013 team project.

**Live site:** https://gldining-norman.github.io/

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| The Library | `library.html` |
| Menus | `menus.html` |
| Careers (job application) | `careers.html` |
| Contact and reviews | `contact.html` |
| Design system | `style-guide.html` |

## Structure

- `assets/css/gl.css`: design tokens, components and responsive layout
- `assets/css/fonts.css`: self-hosted web fonts
- `assets/js/gl.js`: hours and open-now status, photo slideshow, menu tabs, form validation, job application steps
- `assets/img/`, `assets/fonts/`: images and fonts

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

## Notes

- Blu closed in late 2026, so all Blu content was removed.
- Forms send through Formspree (`GL_CONFIG.endpoint` in `assets/js/gl.js`).
- Hours live in one place, `HOURS` in `assets/js/gl.js`; every "Today …" hours dropdown on the site reads from it.
- Menu items and prices are samples until the owners send the final menu.

## Team

Emma, Ava, Claire, Brooke, Maddie
