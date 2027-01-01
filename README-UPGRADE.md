# SKIKDI Assistant | المساعد السكيكدي 🇩🇿

## Included
- Arabic homepage (`index.html`) and French homepage (`fr/index.html`)
- Responsive hamburger navigation and improved mobile spacing
- Rebranded location-pin chatbot and Darija/French offline guidance
- Optional real AI backend template (`supabase/functions/chat-assistant/index.ts`)
- Existing reporting, maps, photo upload and tracking logic preserved

## Install
1. Back up your GitHub repository.
2. Copy `index.html`, `fr/index.html`, `style.css`, and `skikdi-enhancements.js` into the matching repository paths.
3. Keep your existing `skikda-banner.jpg` and `fr/track.html` (if present). `track.html` is included unchanged.
4. Commit and publish via GitHub Pages.

## Enable real AI
The UI already invokes the Supabase Edge Function named `chat-assistant`. The included TypeScript is an OPTIONAL starting point for this function, not automatically deployed.
Set the secret `OPENAI_API_KEY` in Supabase Edge Function secrets; optionally set `OPENAI_MODEL`. Deploy the function with Supabase CLI or Dashboard, then test in both languages. **Never put the API key in client-side HTML or GitHub.**

**Before public launch:** Add server-side rate limiting, abuse controls, spending limits, review Supabase RLS and storage policies, and restrict CORS to your actual site origin. The provided example allows cross-origin requests and is not production-hardened. Confirm the chosen AI model is available on your account. The local fallback is rule-based, not generative AI.

## Notes
- The original MapTiler and Supabase browser keys were preserved from your files; review their restrictions and RLS policies.
- Test mobile navigation, report submission, photo upload, tracking, maps and both chat languages on your deployed site.
- The chat assistant does not directly access reports or submit them.
