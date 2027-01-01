import 'package:flutter/material.dart';

/// The portfolio's "toon" palette: warm cream paper by day, warm black at
/// night, one yellow accent, thick ink outlines and hard sticker shadows.
abstract final class Palette {
  static const paper = Color(0xFFFBF7F0);
  static const ink = Color(0xFF1B1718);
  static const accent = Color(0xFFFFD23F);
  static const accentTextLight = Color(0xFF8A5A00);
  static const accentTextDark = Color(0xFFFFE07A);
  static const bodyLight = Color(0xFF5D5456);
  static const bodyDark = Color(0xFFC9BFC0);
  static const ruleLight = Color(0xFFDDD3CD);
  static const ruleDark = Color(0xFF3D3537);
  static const surfaceDark = Color(0xFF231F20);
  static const danger = Color(0xFFD64545);

  /// Avatar colours, picked per visitor from their name.
  static const avatars = [
    Color(0xFFFFD23F),
    Color(0xFFFB7A8C),
    Color(0xFF7C9DFF),
    Color(0xFF5FD4B0),
    Color(0xFFFFA45B),
  ];
}

/// Theme tokens the widgets read, so light and dark stay in one place.
@immutable
class Toon extends ThemeExtension<Toon> {
  const Toon({
    required this.bg,
    required this.fg,
    required this.body,
    required this.line,
    required this.shadow,
    required this.surface,
    required this.rule,
    required this.accentText,
  });

  final Color bg;
  final Color fg;
  final Color body;

  /// Outline colour of stickers.
  final Color line;

  /// Colour of the hard offset shadow under stickers.
  final Color shadow;
  final Color surface;
  final Color rule;

  /// Accent for small text: yellow is too faint on paper, so it turns amber.
  final Color accentText;

  static const light = Toon(
    bg: Palette.paper,
    fg: Palette.ink,
    body: Palette.bodyLight,
    line: Palette.ink,
    shadow: Palette.ink,
    surface: Colors.white,
    rule: Palette.ruleLight,
    accentText: Palette.accentTextLight,
  );

  static const dark = Toon(
    bg: Palette.ink,
    fg: Palette.paper,
    body: Palette.bodyDark,
    line: Palette.paper,
    shadow: Palette.accent,
    surface: Palette.surfaceDark,
    rule: Palette.ruleDark,
    accentText: Palette.accentTextDark,
  );

  static Toon of(BuildContext context) => Theme.of(context).extension<Toon>()!;

  @override
  Toon copyWith({
    Color? bg,
    Color? fg,
    Color? body,
    Color? line,
    Color? shadow,
    Color? surface,
    Color? rule,
    Color? accentText,
  }) =>
      Toon(
        bg: bg ?? this.bg,
        fg: fg ?? this.fg,
        body: body ?? this.body,
        line: line ?? this.line,
        shadow: shadow ?? this.shadow,
        surface: surface ?? this.surface,
        rule: rule ?? this.rule,
        accentText: accentText ?? this.accentText,
      );

  @override
  Toon lerp(Toon? other, double t) {
    if (other == null) return this;
    return Toon(
      bg: Color.lerp(bg, other.bg, t)!,
      fg: Color.lerp(fg, other.fg, t)!,
      body: Color.lerp(body, other.body, t)!,
      line: Color.lerp(line, other.line, t)!,
      shadow: Color.lerp(shadow, other.shadow, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      rule: Color.lerp(rule, other.rule, t)!,
      accentText: Color.lerp(accentText, other.accentText, t)!,
    );
  }
}

ThemeData buildTheme(Brightness brightness) {
  final toon = brightness == Brightness.light ? Toon.light : Toon.dark;
  final scheme = ColorScheme.fromSeed(
    seedColor: Palette.accent,
    brightness: brightness,
  ).copyWith(
    primary: Palette.accent,
    onPrimary: Palette.ink,
    surface: toon.bg,
    onSurface: toon.fg,
    error: Palette.danger,
  );

  final base = ThemeData(
    useMaterial3: true,
    brightness: brightness,
    colorScheme: scheme,
    scaffoldBackgroundColor: toon.bg,
    fontFamily: 'Poppins',
    extensions: [toon],
    splashFactory: NoSplash.splashFactory,
    highlightColor: Colors.transparent,
  );

  return base.copyWith(
    textTheme: base.textTheme.apply(bodyColor: toon.fg, displayColor: toon.fg),
    textSelectionTheme: TextSelectionThemeData(
      cursorColor: toon.fg,
      selectionColor: Palette.accent.withValues(alpha: 0.45),
      selectionHandleColor: Palette.accent,
    ),
    bottomSheetTheme: BottomSheetThemeData(
      backgroundColor: toon.bg,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
        side: BorderSide(color: toon.line, width: 2),
      ),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: Palette.ink,
      contentTextStyle: const TextStyle(fontFamily: 'Poppins', color: Palette.paper),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: Palette.accent, width: 2),
      ),
    ),
  );
}
