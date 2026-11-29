# Idea Helper

Idea Helper is a simple project idea generator. Choose a topic or leave it on **Any topic**, then get a project prompt and a suggested first step.

The generator covers 21 topics. It offers a short set of starter ideas for each topic; the full 19,990-idea collection is searchable in [`idea-library.html`](./idea-library.html). The app works offline.

The interface uses Varela Round from Google Fonts, with a system sans-serif fallback when offline. Saved ideas are stored locally in the current browser; they are not synced to other devices.

## Run it

Open `index.html` in a modern web browser. No other files, installation, or build step are needed.

## How to use it

1. Leave the topic picker on **Any topic** for a surprise, or choose a topic.
2. Select **Get an idea**.
3. Read the idea and its first step, then select **Copy idea** to copy it.
4. Select **Get an idea** again whenever you want another prompt.
5. Select **Browse ideas** to search and filter the full collection by category.
6. Select **Save idea** to keep a prompt in the saved list on this browser.
7. Use **Add your own idea** to add a title, topic, description, and first step to that list.

## Tests

Install the development dependencies with `npm install`, then run `npm test`. The Playwright tests cover library search and filtering, topic-specific idea generation, saved ideas across reloads, removal, and responsive layout.

## Features

- 21 topics with starter prompts and a searchable 19,990-idea library
- Random or topic-specific prompts
- Category filters and paginated search results
- Locally saved ideas with remove controls
- Custom ideas saved in the current browser
- Copy the selected idea to the clipboard
- Responsive layout and reduced-motion support
- 19,980 runnable project examples under [`Examples/`](./Examples/), organized by theme and idea

The ten newest prompts in **Counterfactuals** and **Hidden Worlds** are available in the generator and library, but do not yet have standalone example pages.
