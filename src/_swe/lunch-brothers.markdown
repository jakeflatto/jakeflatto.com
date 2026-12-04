---
layout: default
title: Lunch Brothers
image: lunch-brothers
tech_stack: [react, mui, vite, vercel, datamuse]
---
{% include tech-group.html items=page.tech_stack %}
Lunch Brothers was a hackathon project I worked on in 2017 as the company I worked at was in the process of being acquired, and my team was in a holding pattern.

My primary goal was to learn React basics and to interact with AWS for the first time, specifically with AWS Lambda.

The use of the site was to generate food-based puns from a band name, provided by user input. When the user submitted a band name, the site would make a call to AWS Lambda, which had a small database of foods/food-related terms, and a very basic pun generation algorithm, and would return one (or maybe even multiple) matches.

<div class="img-container">
{% include image.html image="lunch-brothers-site" %}
</div>

The idea was based on a road trip game my friends and I played while returning from a bachelor party weekend. ~~It was a fun little project that I sometimes think about re-animating.~~

<div class="img-container">
{% include image.html image="its-alive" %}
</div>

I recently re-animated this project, and updated the stack to use Vercel serverless functions instead of AWS Lambda. Check it out below!
<div class="center">
    {% include social-button.html url=site.data.socials.lb_site.url platform="vercel" text="Lunch Brothers Vercel App" %}
</div>