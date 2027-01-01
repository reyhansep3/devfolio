import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

/// A box drawn like the portfolio's stickers: ink outline, rounded corners
/// and a hard offset shadow.
class Sticker extends StatelessWidget {
  const Sticker({
    super.key,
    required this.child,
    this.color,
    this.shadowColor,
    this.radius = 20,
    this.shadow = const Offset(4, 4),
    this.padding,
    this.borderWidth = 2,
  });

  final Widget child;
  final Color? color;
  final Color? shadowColor;
  final double radius;
  final Offset shadow;
  final EdgeInsetsGeometry? padding;
  final double borderWidth;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? toon.surface,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: toon.line, width: borderWidth),
        boxShadow: shadow == Offset.zero
            ? null
            : [BoxShadow(color: shadowColor ?? toon.shadow, offset: shadow)],
      ),
      child: child,
    );
  }
}

/// A sticker that presses into its shadow when tapped.
class PressableSticker extends StatefulWidget {
  const PressableSticker({
    super.key,
    required this.child,
    required this.onTap,
    this.color,
    this.shadowColor,
    this.radius = 20,
    this.padding,
    this.semanticLabel,
    this.onLongPress,
  });

  final Widget child;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final Color? color;
  final Color? shadowColor;
  final double radius;
  final EdgeInsetsGeometry? padding;
  final String? semanticLabel;

  @override
  State<PressableSticker> createState() => _PressableStickerState();
}

class _PressableStickerState extends State<PressableSticker> {
  bool _down = false;

  void _set(bool value) {
    if (widget.onTap == null) return;
    setState(() => _down = value);
  }

  @override
  Widget build(BuildContext context) {
    const rest = Offset(4, 4);
    return Semantics(
      button: true,
      label: widget.semanticLabel,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => _set(true),
        onTapUp: (_) => _set(false),
        onTapCancel: () => _set(false),
        onTap: widget.onTap,
        onLongPress: widget.onLongPress,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 110),
          curve: Curves.easeOut,
          transform: Matrix4.translationValues(_down ? 4 : 0, _down ? 4 : 0, 0),
          child: Sticker(
            color: widget.color,
            shadowColor: widget.shadowColor,
            radius: widget.radius,
            padding: widget.padding,
            shadow: _down ? Offset.zero : rest,
            child: widget.child,
          ),
        ),
      ),
    );
  }
}

/// Round sticker button holding an icon.
class StickerIconButton extends StatelessWidget {
  const StickerIconButton({
    super.key,
    required this.icon,
    required this.onTap,
    required this.tooltip,
    this.color,
    this.size = 44,
    this.iconColor,
  });

  final IconData icon;
  final VoidCallback? onTap;
  final String tooltip;
  final Color? color;
  final Color? iconColor;
  final double size;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Tooltip(
      message: tooltip,
      child: PressableSticker(
        onTap: onTap,
        semanticLabel: tooltip,
        color: color,
        radius: size / 2,
        child: SizedBox.square(
          dimension: size - 4,
          child: Icon(icon, size: size * 0.5, color: iconColor ?? toon.fg),
        ),
      ),
    );
  }
}

/// Small pill label, tilted a touch like the portfolio's eyebrows.
class StickerPill extends StatelessWidget {
  const StickerPill({
    super.key,
    required this.label,
    this.color,
    this.textColor,
    this.icon,
    this.tilt = 0,
  });

  final String label;
  final Color? color;
  final Color? textColor;
  final Widget? icon;
  final double tilt;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Transform.rotate(
      angle: tilt,
      child: Sticker(
        color: color ?? Palette.accent,
        radius: 999,
        shadow: const Offset(3, 3),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[icon!, const SizedBox(width: 6)],
            Text(
              label,
              style: TextStyle(
                color: textColor ?? (color == null ? Palette.ink : toon.fg),
                fontSize: 12,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.4,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
