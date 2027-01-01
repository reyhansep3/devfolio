import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

/// Round initial badge for a visitor, coloured from their name, with an
/// optional online dot.
class VisitorAvatar extends StatelessWidget {
  const VisitorAvatar({super.key, required this.name, this.online = false, this.size = 52});

  final String name;
  final bool online;
  final double size;

  static Color colorFor(String name) {
    final hash = name.codeUnits.fold<int>(7, (value, unit) => (value * 31 + unit) & 0x7fffffff);
    return Palette.avatars[hash % Palette.avatars.length];
  }

  static String initialOf(String name) {
    final trimmed = name.trim();
    return trimmed.isEmpty ? '?' : trimmed.characters.first.toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return SizedBox.square(
      dimension: size,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Container(
            width: size,
            height: size,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: colorFor(name),
              shape: BoxShape.circle,
              border: Border.all(color: toon.line, width: 2),
            ),
            child: Text(
              initialOf(name),
              style: TextStyle(
                color: Palette.ink,
                fontSize: size * 0.42,
                fontWeight: FontWeight.w700,
                height: 1,
              ),
            ),
          ),
          if (online)
            Positioned(
              right: -1,
              bottom: -1,
              child: Semantics(
                label: 'Online',
                child: Container(
                  width: size * 0.3,
                  height: size * 0.3,
                  decoration: BoxDecoration(
                    color: const Color(0xFF3CCB7F),
                    shape: BoxShape.circle,
                    border: Border.all(color: toon.bg, width: 2.5),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
