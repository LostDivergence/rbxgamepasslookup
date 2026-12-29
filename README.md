# Roblox Game Pass Lookup

A Discord bot that accepts a Roblox Game Pass ID and returns:
- Game Pass Link
- Game Link, when a clear experience link is present on the public Game Pass page

## Requirements

- Node.js 20+
- A Discord application and bot
- Bot token and Application (Client) ID

No Roblox account, Roblox cookie, database, or Roblox API key is required.

## Setup

1. Clone this repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set the two values:

   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_application_client_id
   ```

5. Invite the bot to your server with the `bot` and `applications.commands` scopes.
6. Start the bot:

   ```bash
   npm start
   ```

The bot registers its global slash command at startup. Global command updates can take some time to appear.

## Usage

```
/pass lookup id:2123517228
```

The response contains only the Game Pass Link and Game Link fields. The command is restricted to members with the Discord Administrator permission, and the bot checks this permission again at runtime.

## Important limitation

Game Pass product information is retrieved through Roblox's public product-info endpoint. The experience link is extracted from the public Game Pass page HTML. That HTML parsing is not a documented Roblox API contract and may stop working if Roblox changes its page markup. Some Game Pass pages may not expose an experience link at all; in that case the bot reports that the Game Link could not be found instead of guessing.

The bot does not use Roblox cookies or attempt to bypass age, privacy, or access restrictions.
