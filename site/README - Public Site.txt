VENUS ACADEMY — PUBLIC WEBSITE
==============================

Link for customers (after deploy):
  https://venusgym-5c509.web.app/site/

1) CONTACT INFO
   - WhatsApp, phone and address come from the admin app: Settings → Gym Info → Save Changes.
   - site/site-config.js: owner name, opening hours, map link, Instagram, Facebook
     (its whatsapp/phone/address are only used if Gym Info is empty).
   - defaultTheme : gold | light | crimson | ocean

2) FIRESTORE RULES
   Copy the WHOLE content of "firestore.rules" (in the project's main folder)
   and paste it into Firebase console → Firestore Database → Rules, replacing
   everything there, then click Publish.

3) FILL THE SCHEDULE
   Open the admin app → Coaches page once (as admin). It copies each coach's
   name + sports + days/time into "public_coaches" automatically, and keeps it
   in sync after every coach add / edit / delete.

4) DEPLOY as usual (firebase deploy). The admin app stays at the root URL.
