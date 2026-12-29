# Resume Match

Paste a job posting and your resume to see which skills the job asks for, which ones you already show, and which are missing. Everything runs in the browser, so your resume is never uploaded.

[Live demo](https://hasancan123123.github.io/resume-match/)

![Resume Match comparing a sample resume with a job posting](docs/screenshot.png)

## What it does

- Highlights each skill in both texts: yellow for covered, pink for missing.
- Separates required skills from nice-to-haves by reading the posting's headings and phrases like "is a plus".
- Reads PDF, TXT and Markdown resumes.
- Understands English postings and common Turkish terms.

## How it works

- **Matching** ([`match.ts`](src/lib/match.ts)): plain substring search would find "Java" in "JavaScript", and regex word boundaries break on "C++", ".NET" and Turkish letters. The matcher uses its own Unicode-aware boundaries, and the longest match wins, so "React Native" isn't counted as "React".
- **Ambiguous words** ([`skills.ts`](src/lib/skills.ts)): "Go", "REST" and "Excel" are also ordinary words, so they only match with exact case, with extra rules for phrases like "Go to market".
- **Score**: required skills count twice as much as nice-to-haves.

## Limits

It recognizes a fixed list of skills and compares words. It can't judge how much experience someone has. Scanned PDFs have no text to read.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev     # start locally
npm test        # run the tests
npm run build   # type-check and build
```

Built with React, TypeScript, Vite and Vitest. Every push to `main` is tested and then deployed to GitHub Pages.
