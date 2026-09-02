---
layout: homepage
title: Tass Weight Tracker
permalink: /tass.html
canonical: https://maria-wu.github.io/tass.html
tass_tracker: true
---

[← Back to Maria Wu](./)

# Tass Weight Tracker

{% assign tass_weight_readings = site.data.tass_weights | sort: "date" %}
{% assign latest_reading = tass_weight_readings | last %}
{% assign latest_pounds = latest_reading.total_ounces | divided_by: 16 %}
{% assign latest_ounces = latest_reading.total_ounces | modulo: 16 %}

<div class="tass-latest-card" aria-label="Latest Tass weight">
  <span class="tass-latest-label">Latest weigh-in</span>
  <strong id="tass-latest-weight">{{ latest_pounds }} lb {{ latest_ounces }} oz</strong>
  <time id="tass-latest-date" datetime="{{ latest_reading.date | escape }}">{{ latest_reading.date | escape | date: "%B %-d, %Y" }}</time>
</div>

<p id="tass-threshold-message" class="tass-threshold-message" aria-live="polite" hidden></p>

<div id="tass-weight-chart" class="tass-chart" aria-live="polite">
  <p>Loading Tass's weight chart…</p>
</div>

<h2 id="tass-history-heading">Weigh-in history</h2>

<table class="tass-history" aria-labelledby="tass-history-heading">
  <thead>
    <tr>
      <th scope="col">Date</th>
      <th scope="col">Weight</th>
    </tr>
  </thead>
  <tbody>
    {% assign readings_newest_first = tass_weight_readings | reverse %}
    {% for reading in readings_newest_first %}
      {% assign pounds = reading.total_ounces | divided_by: 16 %}
      {% assign ounces = reading.total_ounces | modulo: 16 %}
      <tr>
        <td><time datetime="{{ reading.date | escape }}">{{ reading.date | escape | date: "%B %-d, %Y" }}</time></td>
        <td>{{ pounds }} lb {{ ounces }} oz</td>
      </tr>
    {% endfor %}
  </tbody>
</table>

{% assign tass_weight_json = tass_weight_readings | jsonify | replace: "<", "\u003c" %}
<script id="tass-weight-data" type="application/json">{{ tass_weight_json }}</script>
