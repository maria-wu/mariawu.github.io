# maria-wu.github.io

Source for Maria Wu's personal website — a Jekyll site built on the
[Minimal Light](https://github.com/yaoyao-liu/minimal-light) theme and deployed by GitHub Pages.

## What's where

```
.
├── _config.yml              # name, position, email, social links, avatar, site options
├── index.md                 # the whole homepage: about, experience, education
├── _data
|   └── publications.yml     # publication list (edit this, not the HTML)
├── _includes
|   ├── publications.md      # renders _data/publications.yml
|   └── skills.md            # technical skills + awards & honors
├── _layouts
|   └── homepage.html        # page template (header, social icons, footer)
├── _sass                    # styles (compiled into assets/css)
├── assets
|   ├── css                  # stylesheets, incl. dark-mode variants
|   ├── files
|   |   └── Maria_Wu_Resume.pdf
|   ├── img                  # avatar.png, favicon.png, favicon-dark.png
|   └── js
├── documents                # source material (résumé .docx, profile links); not published
├── Gemfile                  # Ruby dependencies for local builds
└── LICENSE                  # CC0, inherited from the theme
```

## Making changes

| To change... | Edit... |
| --- | --- |
| Name, job title, affiliation, email | `_config.yml` |
| Social links (GitHub, LinkedIn, Instagram, résumé) | `_config.yml` |
| About / experience / education text | `index.md` |
| Publications | `_data/publications.yml` |
| Skills and awards | `_includes/skills.md` |
| Profile photo | replace `assets/img/avatar.png` |
| Résumé PDF | replace `assets/files/Maria_Wu_Resume.pdf` |
| Colors, fonts, spacing | `_sass/minimal-light.scss` |
| Page structure or social icons | `_layouts/homepage.html` |

Both `index.md` and the files in `_includes/` accept Markdown *and* raw HTML.

## Running it locally

Requires [Ruby](https://rubyinstaller.org/) (with DevKit on Windows).

```bash
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000>. The generated static site lands in `_site/`
(git-ignored). Note that `_config.yml` changes require restarting the server.

## Deploying

Pushing to `main` is the deploy. GitHub Pages rebuilds the site automatically;
it takes a minute or two. No build step to run by hand.

The site is served from <https://maria-wu.github.io/>. This works because the
repository name matches the GitHub username exactly — renaming the repo would
change the URL.

To use a custom domain instead, add a `CNAME` file containing just the domain
name, and point the domain's DNS at GitHub Pages.

## Credits

Theme: [Minimal Light](https://github.com/yaoyao-liu/minimal-light) by Yaoyao Liu,
which builds on [pages-themes/minimal](https://github.com/pages-themes/minimal) and
[orderedlist/minimal](https://github.com/orderedlist/minimal). Licensed CC0.
