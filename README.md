# Idea Orbit

Idea Orbit is a field-guide-inspired project generator for hackathons, events, and brainstorming sessions. Spin a colorful wheel to get a random project prompt, or choose a theme first to get an idea from a specific area. Each prompt includes a short description and a suggested first step to help you start building.

The wheel covers 21 themes, including the unusual **Counterfactuals** and **Hidden Worlds** collections alongside climate, health, learning, art, science, and more. It includes 19,990 built-in ideas. The complete collection is available in [`idea-library.html`](./idea-library.html), and the app works without an internet connection or an AI service.

## Run it

Open `index.html` in a modern web browser. No other files, installation, or build step are needed.

## How to use it

1. Leave the theme picker on **Surprise me** for an idea from any theme, or select a theme to focus the wheel.
2. Select **Spin** to reveal a project idea.
3. Read the idea description and first step, then select **Copy idea** to copy it.
4. Spin again whenever you want another prompt.
5. Select **Browse idea library** to search and filter the full collection by category.

Open `idea-library.html` or select **Full library** in the main app to browse the standalone searchable collection. **Browse idea library** opens the same collection in a quick in-page dialog.

## Tests

Install the development dependencies with `npm install`, then run `npm test`. The Playwright smoke tests cover the standalone library's search, category filtering, pagination, and empty state, plus the generator spin, library navigation, and responsive layout.

## Features

- 21 themes with 19,990 built-in project prompts
- Animated spins that land on the theme used for the selected idea
- Searchable idea library with category filters and paginated results
- Random or theme-specific spins
- Copy the selected idea to the clipboard
- Responsive layout and reduced-motion support
- 19,980 runnable project examples under [`Examples/`](./Examples/), organized by theme and idea

The ten newest prompts in **Counterfactuals** and **Hidden Worlds** are available in the generator and library, but do not yet have standalone example pages.
