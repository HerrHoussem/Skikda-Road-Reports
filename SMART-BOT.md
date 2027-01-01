# Turn on the smart assistant
Without these steps the bot only gives fixed answers about reports.

1. Get an API key from an AI provider (OpenAI, or Google AI Studio for Gemini). Check its current price and free limits.
2. Install the Supabase CLI, then run from the project folder:

       supabase login
       supabase secrets set --project-ref xhgjmqyjbtnbdxvronhs OPENAI_API_KEY=your_key
       supabase functions deploy chat-assistant --project-ref xhgjmqyjbtnbdxvronhs

3. For Gemini, also set these secrets (pick a model name from Google AI Studio):

       OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
       OPENAI_MODEL=model_name

4. Recommended: set ALLOWED_ORIGIN to your site address (https://name.github.io, no path) and set a spending limit with your provider.

Never put the key in HTML or on GitHub.
