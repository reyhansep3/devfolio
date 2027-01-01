import 'package:flutter/material.dart';

class EmojiCategory {
  const EmojiCategory(this.label, this.icon, this.emojis);
  final String label;
  final IconData icon;
  final List<String> emojis;
}

/// One-tap emotes above the message box.
const quickEmotes = ['👋', '😄', '🙏', '👍', '🔥', '☕', '🙌', '❤️'];

List<String> _split(String s) => s.split(' ').where((e) => e.isNotEmpty).toList();

final emojiCategories = <EmojiCategory>[
  EmojiCategory('Smileys', Icons.sentiment_satisfied_alt_rounded, _split(
    '😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 😜 🤪 😝 🤗 🤭 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫠 😏 😒 🙄 😬 😮‍💨 😴 🤤 😪 😵 🥳 😎 🤓 🧐 😕 🫤 😟 😮 😯 😲 🥺 😢 😭 😱 😤 😡 🤯 😳 🥶 🥵 🤠 🤡 👻 👽 🤖 💩',
  )),
  EmojiCategory('Gestures', Icons.back_hand_outlined, _split(
    '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💪 🫡 🙋 🙆 🙅 🤷 🤦 💁',
  )),
  EmojiCategory('Hearts', Icons.favorite_border_rounded, _split(
    '❤️ 🧡 💛 💚 🩵 💙 💜 🤎 🖤 🩶 🤍 💔 ❤️‍🔥 💕 💞 💓 💗 💖 💘 💝 💟 ✨ ⭐ 🌟 💫 🔥 💯 💥 🎉 🎊',
  )),
  EmojiCategory('Work', Icons.laptop_mac_rounded, _split(
    '💻 🖥️ ⌨️ 🖱️ 📱 📲 🔋 🔌 💾 🧠 🐛 🪲 🚀 🛠️ 🔧 🔨 ⚙️ 🧪 📦 📝 📌 📎 📊 📈 ✅ ☑️ ❌ ⚠️ 🔒 🔑 📅 ⏰ ⌛ 💡 🎯 🏁',
  )),
  EmojiCategory('Food', Icons.local_cafe_outlined, _split(
    '☕ 🍵 🧋 🥤 🧃 🍺 🍕 🍔 🍟 🌭 🥪 🌮 🍜 🍣 🍱 🍛 🍙 🍩 🍪 🎂 🍰 🧁 🍫 🍿 🍎 🍌 🍉 🍓 🥑 🌶️',
  )),
  EmojiCategory('Nature', Icons.wb_sunny_outlined, _split(
    '🌙 🌛 ⭐ ☀️ 🌤️ ⛅ 🌧️ ⛈️ 🌈 ❄️ 🌊 🌸 🌼 🌻 🌷 🌱 🌿 🍀 🌵 🌴 🐶 🐱 🐻 🐼 🦊 🐸 🐧 🐢 🦄 🐝',
  )),
  EmojiCategory('Fun', Icons.celebration_outlined, _split(
    '🎮 🕹️ 🎧 🎵 🎶 🎸 🎨 📸 🎬 📚 ✈️ 🚗 🛵 🏖️ 🏔️ ⚽ 🏀 🏸 🏆 🥇 🎁 🎈 🪄 🧩 ♟️ 🎲',
  )),
];

/// Emojis used lately, newest first. Lives for the app session.
class EmojiRecents extends ChangeNotifier {
  EmojiRecents._();
  static final instance = EmojiRecents._();

  static const _max = 24;
  final List<String> _items = [];

  List<String> get items => List.unmodifiable(_items);

  void use(String emoji) {
    _items
      ..remove(emoji)
      ..insert(0, emoji);
    if (_items.length > _max) _items.removeLast();
    notifyListeners();
  }
}

// Pictographs plus the pieces that build up emoji: skin tones, flag
// letters, keycaps, tags, joiners and the emoji presentation selector.
// The analyzer's regex check does not know \p{...} escapes; Dart supports
// them with unicode: true (covered by test/widget_test.dart).
final _emojiOnly = RegExp(
  // ignore: valid_regexps
  r'^(?:\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}\u20E3\u200D\uFE0F]|\s)+$',
  unicode: true,
);

/// True for short messages made only of emoji, which render large.
bool isEmojiOnly(String text) {
  final trimmed = text.trim();
  if (trimmed.isEmpty || !_emojiOnly.hasMatch(trimmed)) return false;
  final count = trimmed.replaceAll(RegExp(r'\s'), '').characters.length;
  return count <= 3;
}
