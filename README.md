# Garden Soil Calculator

A plugin for [Obsidian](https://obsidian.md) that works out how much soil, compost or mulch to buy. List the beds and pots in your garden note and see the litres, the number of bags and the price.

## Installation

1. In Obsidian open **Settings → Community plugins** and turn community plugins on.
2. Choose **Browse**, search for **Garden Soil Calculator** and select **Install**.
3. Select **Enable**.

To install it by hand, download `main.js`, `manifest.json` and `styles.css` from the latest release into `.obsidian/plugins/garden-soil-calculator/` in your vault and enable the plugin.

## Usage

Run the command **Insert a soil calculation**, or type a `garden-soil` code block:

````
```garden-soil
bag: 50 l
price: 6.50 €
extra: 10 %
raised bed: 2 m x 1 m x 30 cm
herb pot: round 40 cm x 35 cm, x4
```
````

This gives 0.85 m³, or 18 bags of 50 l for 117.00 €.

| Line | Meaning | If left out |
|---|---|---|
| `bag` | Litres in one bag | bags are not counted |
| `price` | Price of one bag. The currency sign is optional | not shown |
| `extra` | Percent to add, because fresh soil settles after watering | 0 |
| `name: 2 m x 1 m x 30 cm` | A bed: length, width and depth of the layer | at least one place |
| `name: round 40 cm x 35 cm` | A round pot or bed: diameter and depth | |

Add `, x4` to count the same bed or pot several times. Sizes can be in `mm`, `cm` or `m`. Lines that start with `#` are ignored.

The result is an estimate. A pot that narrows towards the bottom holds less than a straight one.

## Privacy

The plugin works offline. It makes no network requests and collects nothing.

Made by [sodybai.lt](https://sodybai.lt/), a Lithuanian shop for home and garden. MIT licence.
