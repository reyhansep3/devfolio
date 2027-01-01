# Devfolio (owner app)

Answer the people who chat with you from the phone widget on the portfolio.

- **Beranda** lists everyone who said hi: their name, last message, unread count and whether they are still online.
- Tap a card to open the **chat** and reply, with emotes (quick emote row + a full emoji picker).
- Light and night themes in the same sticker style as the website.

## Run

```sh
cd devfolio-mobile
flutter pub get
flutter run
```

The app starts in **demo mode** with pretend visitors, so it works without a server.

## Connect to the real chat later

Tap the connection chip (top right of Beranda), then enter the relay's owner
address and the owner token. The token is kept in memory only.

To prefill the address:

```sh
flutter run --dart-define=CHAT_OWNER_URL=wss://<your-relay>.fly.dev/owner
```

Never put the owner token in a `--dart-define`: it would be baked into the app.

## Protocol (chat-server)

| Direction | Frame |
| --- | --- |
| visitor → relay | `{type:'hello', sessionId, name}` after the name popup |
| visitor → relay | `{type:'message', sessionId, sender:'visitor', text}` |
| owner → relay | `{type:'auth', token}`, then `{type:'message', sessionId, text}` |
| relay → owner | `{type:'ready', conversations, visitors}` |
| relay → owner | `{type:'visitor', sessionId, name, online, startedAt}` |
| relay → owner | `{type:'message', sessionId, sender, text, at}` |

## Test

```sh
flutter analyze
flutter test
```
