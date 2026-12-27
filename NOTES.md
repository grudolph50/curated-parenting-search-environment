# Baby library
iPhone home-screen app. Shows exact quotes from approved sources and links to the rest. No AI-written answers.
- `app/` is the website to publish. `tools/` rebuilds `app/library.json`: `fetch.py WEB_CACHE`, then `build.py MEDLINE_CACHE WEB_CACHE`, then `node tools/test.js`.
- Quoted (US government): MedlinePlus topic summaries, Safe to Sleep, womenshealth.gov.
- Link only: HealthyChildren.org (asks Claude's bots not to collect pages), NINDS, Head Start and Nutrition.gov. Never paraphrase them or quote from memory.
- Milestones are on hold and hidden until `milestones` in `tools/links.json` has CDC text.
- Contacts are saved only in the phone's browser.
