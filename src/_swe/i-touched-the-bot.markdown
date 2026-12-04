---
layout: default
title: i-touched-the-bot
image: i-touched-the-bot
tech_stack: [nodejs, discord_developers, dynamodb, imgflip, heroku]
---
{% include tech-group.html items=page.tech_stack %}

i-touched-the-bot is a Discord bot I created as a way to shortcut sending or creating various reactions/memes on the fly from within Discord. This was my first "real" project (I worked on [Lunch Brothers](/swe/side-projects/lunch-brothers/) first, but that was just for a Hackathon).

The bot has a collection of reaction images called "quick images" and a collection of meme templates registered on [imgflip.com](https://imgflip.com){:target="_blank"} called "quick memes." These collections are stored in DynamoDB tables, from which the bot can fetch upon request.

Sending a quick image from the bot's collection is as simple as typing:

`!<quick_image_name>`

Sending a quick meme is also fairly simple, but accepts arguments for "top text" and "bottom text."

`!<quick_meme_name> <top-text> <bottom-text>`

Quick memes are built using the [imgflip API](https://imgflip.com/api){:target="_blank"}, and the quick image templates are fetched from there as well.

Any user can also add a quick image to the bot's collection:

`!addquickimg <name> <url>`

But only admins (myself) can add to the quick meme collection, because of the integration with imgflip.

The bot is built using a (now likely outdated) quick start framework/template for Node.js, which Discord either provided or recommended when I started this project in 2019. The service is deployed via Heroku.

Check out the example behavior below, and if you're interested in using this bot, feel free to contact me at any of the socials at the bottom of the page!

<div class="img-container">
    {% include image.html image="i-touched-the-bot-demo" classes="full-width zoomable" %}
</div>