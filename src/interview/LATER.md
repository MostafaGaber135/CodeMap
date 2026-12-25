# Later

Ideas and known gaps kept out of step 2 on purpose. Steps 3 (more questions) and 4 (accounts and
publishing) are planned separately; the items below are extra.

## Content
- Study links are whole YouTube courses for each technology, not videos for each topic: the
  backup only has whole courses. Linking a single video for each topic needs new, checked links.
- There is no Arabic React course in the backup. The React topics list only English courses.
- A mock interview with a topic and a level chosen may find fewer questions than asked for. It
  starts with the ones that exist, and the setup page says how many are available.

## Product
- Search keeps its filters in the URL, but going back and forward does not update the search box.
- Notes are plain text only. Formatting, or a code block inside a note, could come later.
- A reminder (email or notification) when reviews are due needs accounts first (step 4).

## Technical
- Learner code runs isolated (sandboxed iframe, worker, CSP, 2-second stop), but it runs in the
  same worker as the tests, so it could fake its own results. That only cheats the learner;
  if results ever count for something (certificates, a leaderboard), check answers on a server.
- The old site's layout sets openGraph without `metadataBase`, so the build prints a warning. It
  was there before step 2 and belongs to the old site.
- Data lives in one `codemap.data` document (version 2). Account sync (step 4) can merge it
  with the same rule as import: the newer `updatedAt` wins for each record.
