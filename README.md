# alexirvinemusic.com

The website for Alex Irvine. Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages from the `main` branch.

## Editing the content

Go to [alexirvinemusic.com/admin](https://alexirvinemusic.com/admin/) and log in. Tour dates, music, videos, the about text, the red banner, the contact email and the shop link can all be changed there. Saving publishes the change, usually within a couple of minutes.

The forms run on [Pages CMS](https://pagescms.org), which saves to the JSON files in `content` and the pictures in `img`. `.pages.yml` describes the forms. Every save is a commit, so any change can be undone from the repository's history.

People log in with an emailed code. To add or remove someone, open the project in Pages CMS with a GitHub account that can write to this repository and choose **Collaborators**.

## Bandcamp releases

Every three hours, `.github/workflows/bandcamp.yml` checks [Alex's Bandcamp](https://alexirvine.bandcamp.com/music) and publishes what changed:

- A new release goes to the top of the music section, so it also becomes the featured one. Pre-orders wait until their release date.
- A changed title, cover or link is copied, unless that field was edited on the site.
- Nothing is removed. A release deleted from the site stays deleted, and one taken off Bandcamp has to be deleted by hand.

`content/bandcamp-seen.json` is the update's memory, so don't edit it. To check Bandcamp right away, open the **Bandcamp releases** workflow in the Actions tab and choose **Run workflow**.

## Working on the code

Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening `index.html` directly won't load the content.

After changing `css/site.css` or `js/main.js`, raise the `?v=` number in `index.html` so browsers fetch the new version.

The `CNAME` file holds the domain, so leave it in place.
