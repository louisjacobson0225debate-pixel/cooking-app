# Cooking App

An iPhone app and website built with Expo (React Native, SDK 58). Dark, with a floating tab bar.

- **Explore**
  - *For you*: what you can make now, what is one ingredient away, and what to buy to unlock more.
  - *Recipes*: online recipes from TheMealDB plus 16 built in, each with macros, ingredients, tools and steps. Filter by calories, macros, number of ingredients, what you'd need to buy and tools.
  - *Frameworks*: 12 dishes as parts, ratios and a method. Fill in the parts and save your version with its macros.
  - *Collections*, *Fundamentals* (50 short lessons on flavor, the five tastes, techniques, reactions and molecules) and *Meal plans*.
- **Planner**: meals on days of the week with macro totals, turned into a grocery list in one tap.
- **Grocery**: your own list, typed by hand or picked from the catalogue, beside what your recipes need.
- **Chat**: a kitchen helper that looks things up in the app. It matches words and isn't an AI.
- **Cookbook**: favorites, recipes you write, framework variations, what you cooked, and folders. Add a recipe from a link to Instagram, YouTube or a recipe website.
- **Your kitchen**: 395 ingredients across fridge, freezer, pantry and spices, plus tools.

Lesson and framework text is in `src/data/lessons.ts` and `src/data/frameworks.ts`, and the drawings are in `src/ui/Drawing.tsx`.

## Use the website

The site lives on the `gh-pages` branch. On an iPhone, open it in Safari, tap Share, then Add to Home Screen.
To update it, run `npm run build:web` and put everything in `dist` on the `gh-pages` branch.

## Open it on your iPhone with Expo Go

1. Install Node.js 22.13 or newer from nodejs.org on a Mac or Windows computer.
2. Install **Expo Go** from the App Store and make a free account at expo.dev.
3. In a terminal, in this folder:

   ```
   npm install
   npx expo login
   npx expo start
   ```
4. Sign in to Expo Go with the same account, then scan the QR code with the iPhone camera. The phone and computer need the same Wi-Fi.

## Make it a real iPhone app

This gives it its own icon and installs it without Expo Go. Any Mac or Windows computer works, because Expo builds it on its own Macs.

1. Join the Apple Developer Program at developer.apple.com/programs ($99 a year).
2. In a terminal, in this folder:

   ```
   npm install
   npx expo login
   npx testflight
   ```
3. Sign in with your Apple account when asked, and accept the suggested settings.
4. When Apple finishes processing it, install **TestFlight** from the App Store and open the app from there.

To put it on the App Store, add screenshots, a description and a privacy policy link at appstoreconnect.apple.com, then send it for Apple's review. Before that, get a TheMealDB supporter key and put it in `src/config.ts`.

## Recipes from links

`src/lib/importer.ts` reads the recipe block that most recipe websites include, or the ingredients and steps in a video's caption. It doesn't watch or listen to the video. Browsers don't let one site read another, so pages are fetched through Jina Reader (r.jina.ai), which is free, limited to about 20 links a minute, and may be blocked by some sites. If it fails, you paste the caption. Opening the site with `?add=<link>` starts an import, which is what the iPhone Shortcut and Android's share menu use.

## MacroFactor

MacroFactor has no public API. Each online recipe has a button that copies its link, which you paste into MacroFactor under a new custom recipe, Import from Link.

## Good to know

- Macros are estimates worked out from each ingredient amount and the table in `src/data/foods.ts`. They are not for medical use.
- TheMealDB doesn't list servings or tools. Servings are assumed (you can change them on each recipe) and tools are found by reading the steps.
- TheMealDB's free key is for development and personal use. Put a supporter key in `src/config.ts` before publishing.
- Publishing on the App Store needs a paid Apple Developer account.

## Check changes

`npm test` and `npm run typecheck`
