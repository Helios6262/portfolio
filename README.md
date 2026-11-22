# portfolio
Dynamic Portfolio project to add a nice visual which will add a human component to the people that see my CV :)

It is a static site: the build produces plain files with no server and no database.

## Change the content

All text lives in two files. No other file needs to change for content edits.

| What | File |
| --- | --- |
| Front page: intro, about, experience, education, results, contact | `content/site.ts` |
| Projects and project groups | `content/projects.ts` |

Text inside `[brackets]` is still to confirm. It shows highlighted while `draft: true` is set in `content/site.ts`.

## Add a picture

1. Put the file in `public/images/`, for example `public/images/portrait.jpg`.
2. Set the matching `image` field in the content file to `"/images/portrait.jpg"`.

Until a slot has a picture it shows a hatched box with a hint of what belongs there.

## Run it on a computer

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Publish

`npm run build` writes the finished site to the `out` folder. Any static host can serve that folder. On Vercel, importing this repository is enough: it detects Next.js and builds on every push.

## Layout rule

The page never rearranges when the window changes size.

- Computers show a fixed 1024 px layout at its real size.
- Tablets fit that same layout to their screen.
- Phones get a separate 360 px layout, fitted to their screen.

The rule is implemented by the small script in `app/layout.tsx` and the styles in `app/globals.css`.
