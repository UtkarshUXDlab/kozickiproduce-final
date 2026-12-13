# kozickiproduce-final

## Kozicki Produce client preview

Run with Node 24, npm ci and npm run dev. Use npm run build to generate dist/index.html. The file includes all fonts, images, styles and scripts. Open it in a browser or serve the dist folder with npm run preview.

## Research and design decisions

- [Farm home](http://kozickiproduce.com/) and [products](http://kozickiproduce.com/products) provide the crop names and photography. The 12 entries in src/farm.js are a curated static catalog. Categories, featured selections and kitchen suggestions are editorial choices.
- [Family history](http://kozickiproduce.com/about-us) records the move to Ontario in 1941, the 1989 succession and the third generation joining in 2016. Historical acreage is excluded because current acreage is unverified.
- [Contact page](http://kozickiproduce.com/contact) supplies the address and three contacts. [Profile Canada](https://www.profilecanada.com/companydetail.cfm?company=2491257_KOZICKI_PRODUCE_Waterford_ON) also lists the Waterford location and describes a wholesale business.
- [Local Line buyer tools](https://www.localline.co/buyers) informed catalog discovery and selection. This preview lets buyers draft a single inquiry to Joe in their own email app. The profile, pickup planner, order history and notifications use local browser storage. Demo checkout does not send orders, take payments or reserve stock.
- The sun and field emblem is a proposed brand treatment. The hero is AI-generated illustration, not a documentary photograph of the property. Confirm artwork and crop photo rights, contacts, current product list and preferred inquiry recipient with the farm before publication.

## App layout

The interface uses a single scrolling screen, five bottom tabs and a product detail sheet. Phone widths use the entire viewport. At 560 CSS pixels and above a device frame centres the same app and scales it for laptop displays. Swipe across the category row on touchscreens or use the arrow controls on desktop.

## Client walkthrough

1. Follow or skip the welcome slides. Choose Restaurant and look for “For your menu” on Home. Change the selection in Profile → Buyer preferences.
2. Explore the catalog, filter for September, and compare Roma Tomatoes with Sweet Corn using the scales. Add one tomato case and two packs of corn. The sample total is CAD 36.
3. Choose a preferred pickup date, time window and note. Review and place a demo order. Open Track order and simulate packing, readiness and collection. Download Invoice PDF to see the saved prices and pickup details.
4. Create a named list in Saved and add crops. Share opens an email draft. The separate price inquiry uses the real farm email with quantities and notes, excluding demo prices.

5. Open a crop in Explore and choose Trace this crop to see the sample batch. The QR code includes illustrative dates, pack and lot details.
6. Open Our family farm from Profile. Select 1989 to see Mark and Bonnie, then open the family album.

## Data and hosting

- [Foodland Ontario](https://www.ontario.ca/foodland/page/availability-guide) informs the typical seasonal windows. The guide does not show current farm stock. All sizes, prices and pickup workflows are illustrative.
- [Gran Trade](https://grantrade-stone.pages.dev/) informed the tour and buyer workflows.
- For a phone installation preview, serve the entire dist directory over HTTPS at its own site or subdirectory, keeping index.html, app.webmanifest, sw.js and all PNG icons together. Open the directory URL, then use the phone browser's Install app or Add to Home Screen option. The standalone HTML also runs directly from disk without the installation features.
- Use fictional buyer details when presenting. Profile, lists, notes and order data are local to one browser. Clearing site data resets the demo. Use an approved backend and authenticated accounts before accepting real orders.

## Seasonal and wholesale showcase

In Home, open Harvest guide and select a month or plan a week. Use the bell to follow a crop locally. Add to calendar exports a reminder for the first day of the next typical opening month. The guide uses month-level Ontario data, with no live inventory or confirmed harvest dates.

Transfer the week start to Wholesale. For a sample quote, select five Roma Tomato cases and four bundles of five Sweet Corn packs. With four weekly pickups the estimate is CAD 972. The five-pack minimum, volume discounts of 5% at ten packs and 10% at twenty-five packs, pickup options and prices are illustrative. Orders → Quotes stores drafts in the current browser. Use Summary to download an estimate, or open the email draft to ask the farm for actual pricing. No request is sent by the app.
