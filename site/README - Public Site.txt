VENUS ACADEMY — PUBLIC WEBSITE
==============================

Link for customers (after deploy):
  https://venusgym-5c509.web.app/site/

1) CONTACT INFO
   - WhatsApp, phone and address come from the admin app: Settings → Gym Info → Save Changes.
   - site/site-config.js: owner name, opening hours, map link, Instagram, Facebook
     (its whatsapp/phone/address are only used if Gym Info is empty).
   - defaultTheme : gold | light | crimson | ocean

2) FIRESTORE RULES (Firebase console → Firestore → Rules)
   The site reads 3 collections WITHOUT login. Add these lines inside
   "match /databases/{database}/documents { ... }"  — keep your existing rules:

     match /products/{id}        { allow read: if true; }
     match /sports/{id}          { allow read: if true; }
     match /public_coaches/{id}  { allow read: if true; }
     match /public_site/{id}     { allow read: if true; }

   Nothing private is exposed: products = name/price/stock/category/picture,
   sports = name/price/icon/description. Coaches' phone, salary and commission
   stay private — the site only reads "public_coaches" (name + sport schedule).

3) FILL THE SCHEDULE
   Open the admin app → Coaches page once (as admin). It copies each coach's
   name + sports + days/time into "public_coaches" automatically, and keeps it
   in sync after every coach add / edit / delete.

4) DEPLOY as usual (firebase deploy). The admin app stays at the root URL.
