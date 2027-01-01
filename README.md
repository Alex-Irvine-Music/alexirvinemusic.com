# alexirvinemusic.com

The website for Alex Irvine, served by GitHub Pages from the `main` branch.

## Editing the site

Go to [alexirvinemusic.com/admin](https://alexirvinemusic.com/admin/) and log in. Saving a form publishes the change, usually within a couple of minutes.

| Form | What it changes |
|---|---|
| Page sections | The sections of the page: their order, headings, text, pictures, buttons and backgrounds |
| Tour dates and past gigs | Upcoming shows and past gigs. Each show moves to Past gigs by itself the day after it happens |
| Music | Releases |
| Videos | YouTube videos |
| Name, menu and footer | The site name, top bar, extra menu links, social links, footer, and how the site appears in Google and shared links |
| Colours and font | The five colours, the heading font and capitals |

The forms run on [Pages CMS](https://pagescms.org), which saves to the JSON files in `content` and the pictures in `img`. `.pages.yml` describes the forms. Every save is a commit, so any change can be undone from the repository's history.

People log in with an emailed code. To add or remove someone, open the project in Pages CMS with a GitHub account that can write to this repository and choose **Collaborators**.

## Bandcamp releases

Every three hours, `.github/workflows/bandcamp.yml` checks [Alex's Bandcamp](https://alexirvine.bandcamp.com/music) and publishes what changed:

- A new release goes to the top of the music section, so it also becomes the featured one. Pre-orders wait until their release date.
- A changed title, cover or link is copied, unless that field was edited on the site.
- Nothing is removed. A release deleted from the site stays deleted, and one taken off Bandcamp has to be deleted by hand.

`content/bandcamp-seen.json` is the update's memory, so don't edit it. To check Bandcamp right away, open the **Bandcamp releases** workflow in the Actions tab and choose **Run workflow**.

## Analytics

[GoatCounter](https://www.goatcounter.com) counts visits without cookies. It also counts presses of Play and clicks on ticket, email and outside links, which show up in its dashboard as events named `Play: …`, `Tickets: …`, `Email` and `Link: …`. Plays inside the YouTube and Bandcamp players can't be counted.

The account's code is `goatcounter` in `_config.yml`. With no code, nothing is counted.

To leave out your own visits, open [alexirvinemusic.com/#toggle-goatcounter](https://alexirvinemusic.com/#toggle-goatcounter) once in each browser you use.

## Working on the code

GitHub Pages builds the site with Jekyll 3.10, which fills `index.html` from the files in `content`. To preview it, run `gem install jekyll:3.10.0 kramdown-parser-gfm webrick`, then `jekyll serve`, and open http://localhost:4000.

A field added to `index.html` also needs adding to `.pages.yml`. Otherwise saving the form removes it from the content file.

After changing `css/site.css` or `js/main.js`, raise the `?v=` number in `index.html` so browsers fetch the new version.

The `CNAME` file holds the domain, so leave it in place. The icons in `_includes/icon.html` come mostly from [Simple Icons](https://simpleicons.org) (CC0).
