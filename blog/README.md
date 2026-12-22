# EduCat India weekly guides

Two guides a week for educatindia.com/guides. The live site's code is in `Educat-India/EducatIndia`;
this folder builds finished pages that are copied into it.

- `calendar.json`: 20 topics over 10 weeks (Honorary DBA 25%, PhD India 25%, DBA 25%, MBA 10%, study abroad 5%, JEE/NEET 5%, viral 5%).
- `posts/`: one file per guide. `images/`: one HTML file per creative.
- `shell/`: header, footer, styles and enquiry forms copied from the live site.

## Each week

1. `python3 blog/scripts/snapshot.py` to pick up any site changes.
2. Take the next two `planned` topics. Search again for current facts and use primary sources. Never invent fees, recognition, accreditation, testimonials or search volumes. Never imply that an honorary award can be bought or is guaranteed.
3. Write each post in `posts/` with: a direct answer first, key points, tables, two or more creatives, a relevant video from the EduCat India channel (`videos/queue.json` on the `media` branch, uploaded ones only), FAQs, sources, and links to at least two other guides. Add a link back from an older guide.
4. `node blog/images/render.mjs`, `node blog/build.mjs`, `node blog/test.mjs`.
5. Copy `dist/guides` and `dist/assets` into the live site's repository. Add the entries in `dist/index-entries.json` to the guides index, `sitemap.xml` and `llms.txt`. Set the publish date to the day it goes live.
6. Open a pull request there. The owner approves by merging. Then mark the topics `published`.

`form: general` topics (MBA, study abroad, JEE/NEET, viral) need a general enquiry form first: the site's
`/api/enquiry` accepts only `dba`, `honorary-dba` and `phd`.
