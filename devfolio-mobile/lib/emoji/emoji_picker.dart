import 'package:flutter/material.dart';

import '../theme/app_theme.dart';
import 'emoji_data.dart';

/// Emoji panel that takes the keyboard's place: category tabs, a grid, a
/// "recent" row that fills as you go, and a backspace key.
class EmojiPicker extends StatefulWidget {
  const EmojiPicker({super.key, required this.onPicked, required this.onBackspace, this.height = 290});

  final ValueChanged<String> onPicked;
  final VoidCallback onBackspace;
  final double height;

  @override
  State<EmojiPicker> createState() => _EmojiPickerState();
}

class _EmojiPickerState extends State<EmojiPicker> {
  final _recents = EmojiRecents.instance;
  late int _tab = _recents.items.isEmpty ? 1 : 0;

  List<(String, IconData, List<String>)> get _tabs => [
        ('Recent', Icons.history_rounded, _recents.items),
        for (final c in emojiCategories) (c.label, c.icon, c.emojis),
      ];

  void _pick(String emoji) {
    _recents.use(emoji);
    widget.onPicked(emoji);
  }

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final tabs = _tabs;
    final (label, _, emojis) = tabs[_tab];

    return Container(
      height: widget.height,
      decoration: BoxDecoration(
        color: toon.surface,
        border: Border(top: BorderSide(color: toon.line, width: 2)),
      ),
      child: Column(
        children: [
          SizedBox(
            height: 52,
            child: Row(
              children: [
                Expanded(
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 7),
                    itemCount: tabs.length,
                    itemBuilder: (context, i) {
                      final selected = i == _tab;
                      return Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 3),
                        child: Tooltip(
                          message: tabs[i].$1,
                          child: InkResponse(
                            onTap: () => setState(() => _tab = i),
                            radius: 22,
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 160),
                              width: 38,
                              decoration: BoxDecoration(
                                color: selected ? Palette.accent : Colors.transparent,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: selected ? toon.line : Colors.transparent, width: 2),
                              ),
                              child: Icon(tabs[i].$2, size: 20, color: selected ? Palette.ink : toon.body),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
                IconButton(
                  tooltip: 'Delete',
                  onPressed: widget.onBackspace,
                  icon: Icon(Icons.backspace_outlined, color: toon.fg),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 4),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(
                label.toUpperCase(),
                style: TextStyle(color: toon.accentText, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.2),
              ),
            ),
          ),
          Expanded(
            child: emojis.isEmpty
                ? Center(
                    child: Text('Emojis you use show up here ✨', style: TextStyle(color: toon.body, fontSize: 13)),
                  )
                : GridView.builder(
                    key: PageStorageKey(label),
                    padding: const EdgeInsets.fromLTRB(8, 0, 8, 12),
                    gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 46),
                    itemCount: emojis.length,
                    itemBuilder: (context, i) => InkResponse(
                      onTap: () => _pick(emojis[i]),
                      radius: 24,
                      child: Center(child: Text(emojis[i], style: const TextStyle(fontSize: 26))),
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}
