---
title: Feeds
description: Starbot posts new items from a blog, a YouTube channel, a Reddit community or any RSS or Atom feed into a channel of your Discord server.
sidebar:
  order: 1
---

Feeds posts new items from a blog, a YouTube channel, a Reddit community or any site with an RSS or Atom feed into a channel of your server. It is for staying informed without anyone having to check.

- **Plans:** Plus checks up to 10 feeds every 15 minutes. Pro checks up to 30 feeds every 5 minutes.
- **Who can use it:** members with the Manage Server permission.
- **Permissions:** none beyond what Starbot already has (see messages in the channel you choose, send messages, embed links).

## Add a feed

```
/feed action:add url:<link> channel:<#channel> [ping:<@role>] [label:<text>]
```

- `url` is a feed address, or the address of a page that advertises a feed (most blogs, and YouTube channel pages). For Reddit add `.rss` to a community address, for example `https://www.reddit.com/r/linux/.rss`.
- `channel` is where new items are posted. Starbot must be able to post there.
- `ping` is optional and must be a role of your server (not @everyone). Only this one role is ever mentioned. Nothing a feed contains can ping anyone.
- `label` is optional. It is the name shown on each post (the feed's own title is used if you leave it out).

Starbot answers right away, privately, with the newest item so you can see it works. Nothing is posted to the channel when you add a feed, and the items that already exist are never posted.

## What a post looks like

The label, the title of the item and a link. No text from the item, no images. At most 3 new items are posted per check; if more arrived, one extra line says how many more there were.

## Manage feeds

| Command | What it does |
| --- | --- |
| `/feed action:list` | Shows your feeds with their numbers, channels and state |
| `/feed action:remove id:<n>` | Stops and deletes that feed |
| `/feed action:test id:<n>` | Posts the newest item now. If a feed was paused, a successful test starts it again |

## When a feed breaks

Sites go down and rate-limit. Starbot slows down on its own (it honours the site's Retry-After) and tries again. A feed that fails for 7 days in a row is paused, with one message in its channel. Run `/feed action:test` after fixing it, or remove it.

Reddit sometimes refuses automated readers. If a Reddit feed cannot be added or shows as failing, that is Reddit, not your setup.

## Limits and safety

- Only public feeds. No logins, no passwords, no private addresses; addresses that point inside a network (localhost, 10.x, 192.168.x and similar) are refused.
- Feeds larger than 1 MB, or that are not RSS or Atom, are refused. Only the standard web ports (80 and 443) are used, and Starhold's own sites are never valid feed addresses.
- If an address is refused or cannot be read (blocked, not found, timed out, too large, not a feed), Starbot gives the same generic message and does not say which, so it cannot be used to probe other networks.
- `/feed action:add` and `/feed action:test` can be used once every 10 seconds per server.
- Starbot identifies itself to the site as `Starbot-Feeds/1.0` and spaces its requests to one site.

## Your data

Starbot keeps the addresses of your feeds, the channel, the optional role, the label and a short list of already-posted item ids, until you remove them, your plan ends, or Starbot leaves your server. "Download this server's data" includes them; "Delete this server's data now" removes them. Starbot reads no member messages for Feeds. See the [privacy policy](https://starhold.dev/legal/privacy).

## Not in this version

Twitch, Kick and TikTok live alerts, keyword filters, custom post templates, post bodies and images, and a dashboard page for feeds (everything is done with `/feed`).
