import 'package:flutter/material.dart';

import '../data/chat_transport.dart';
import '../emoji/emoji_data.dart';
import '../models/chat.dart';
import '../state/chat_store.dart';
import '../theme/app_theme.dart';
import '../utils/time_format.dart';
import '../widgets/avatar.dart';
import '../widgets/sticker.dart';
import 'chat_screen.dart';
import 'connection_sheet.dart';

enum _Filter { all, unread, online }

/// Home of the app: everyone who has said hi from the portfolio's phone.
class BerandaScreen extends StatefulWidget {
  const BerandaScreen({super.key, required this.store, required this.onToggleTheme});

  final ChatStore store;
  final VoidCallback onToggleTheme;

  @override
  State<BerandaScreen> createState() => _BerandaScreenState();
}

class _BerandaScreenState extends State<BerandaScreen> {
  _Filter _filter = _Filter.all;

  ChatStore get store => widget.store;

  void _openChat(Conversation c) {
    Navigator.of(context).push(
      PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 320),
        reverseTransitionDuration: const Duration(milliseconds: 260),
        pageBuilder: (_, _, _) => ChatScreen(store: store, sessionId: c.sessionId),
        transitionsBuilder: (_, animation, _, child) {
          final curved = CurvedAnimation(parent: animation, curve: Curves.easeOutCubic);
          return FadeTransition(
            opacity: curved,
            child: SlideTransition(
              position: Tween(begin: const Offset(0.08, 0), end: Offset.zero).animate(curved),
              child: child,
            ),
          );
        },
      ),
    );
  }

  List<Conversation> _visible() {
    final all = store.conversations;
    return switch (_filter) {
      _Filter.all => all,
      _Filter.unread => all.where((c) => c.unread > 0).toList(),
      _Filter.online => all.where((c) => c.online).toList(),
    };
  }

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Scaffold(
      body: ListenableBuilder(
        listenable: store,
        builder: (context, _) {
          final items = _visible();
          return SafeArea(
            bottom: false,
            child: CustomScrollView(
              slivers: [
                SliverToBoxAdapter(child: _Header(store: store, onToggleTheme: widget.onToggleTheme)),
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(20, 20, 20, 6),
                    child: Row(
                      children: [
                        for (final f in _Filter.values) ...[
                          _FilterChip(
                            label: switch (f) {
                              _Filter.all => 'All',
                              _Filter.unread => 'Unread · ${store.unreadTotal}',
                              _Filter.online => 'Online · ${store.onlineCount}',
                            },
                            selected: _filter == f,
                            onTap: () => setState(() => _filter = f),
                          ),
                          const SizedBox(width: 8),
                        ],
                      ],
                    ),
                  ),
                ),
                if (items.isEmpty)
                  SliverFillRemaining(hasScrollBody: false, child: _EmptyState(filter: _filter))
                else
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(20, 12, 20, 40),
                    sliver: SliverList.separated(
                      itemCount: items.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 16),
                      itemBuilder: (context, i) => _ConversationCard(
                        key: ValueKey(items[i].sessionId),
                        conversation: items[i],
                        onTap: () => _openChat(items[i]),
                      ),
                    ),
                  ),
              ],
            ),
          );
        },
      ),
      backgroundColor: toon.bg,
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.store, required this.onToggleTheme});

  final ChatStore store;
  final VoidCallback onToggleTheme;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final waiting = store.unreadTotal;

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text.rich(
                TextSpan(children: [
                  TextSpan(text: '<DEV', style: TextStyle(color: toon.fg)),
                  TextSpan(text: '/S3P', style: TextStyle(color: toon.accentText)),
                  TextSpan(text: '>_', style: TextStyle(color: toon.fg)),
                ]),
                style: const TextStyle(fontFamily: 'SpaceMono', fontSize: 15, fontWeight: FontWeight.w700),
              ),
              const Spacer(),
              StickerIconButton(
                icon: dark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                tooltip: dark ? 'Light mode' : 'Night mode',
                onTap: onToggleTheme,
                size: 42,
              ),
              const SizedBox(width: 10),
              _ConnectionChip(store: store),
            ],
          ),
          const SizedBox(height: 30),
          const StickerPill(label: 'Portfolio inbox', tilt: -0.035),
          const SizedBox(height: 14),
          Text(
            'Beranda',
            style: TextStyle(fontSize: 44, fontWeight: FontWeight.w700, height: 1.05, letterSpacing: -1.6, color: toon.fg),
          ),
          const SizedBox(height: 6),
          Text(
            waiting == 0
                ? 'All caught up. Go grab a coffee ☕'
                : '$waiting ${waiting == 1 ? 'message is' : 'messages are'} waiting for you',
            style: TextStyle(fontSize: 15, color: toon.body),
          ),
        ],
      ),
    );
  }
}

class _ConnectionChip extends StatelessWidget {
  const _ConnectionChip({required this.store});

  final ChatStore store;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final (label, dot) = switch (store.status) {
      TransportStatus.demo => ('Demo', Palette.accent),
      TransportStatus.connecting => ('Connecting', const Color(0xFFFFA45B)),
      TransportStatus.live => ('Live', const Color(0xFF3CCB7F)),
      TransportStatus.offline => ('Offline', Palette.danger),
      TransportStatus.unauthorized => ('Bad token', Palette.danger),
    };
    return PressableSticker(
      onTap: () => showConnectionSheet(context, store),
      semanticLabel: 'Connection: $label. Change connection',
      radius: 999,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 9,
            height: 9,
            decoration: BoxDecoration(color: dot, shape: BoxShape.circle, border: Border.all(color: toon.line, width: 1.5)),
          ),
          const SizedBox(width: 7),
          Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: toon.fg)),
        ],
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  const _FilterChip({required this.label, required this.selected, required this.onTap});

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Semantics(
      selected: selected,
      button: true,
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            color: selected ? Palette.accent : Colors.transparent,
            borderRadius: BorderRadius.circular(999),
            border: Border.all(color: selected ? toon.line : toon.rule, width: selected ? 2 : 1.5),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: selected ? Palette.ink : toon.body,
            ),
          ),
        ),
      ),
    );
  }
}

class _ConversationCard extends StatelessWidget {
  const _ConversationCard({super.key, required this.conversation, required this.onTap});

  final Conversation conversation;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final c = conversation;
    final last = c.last;
    final unread = c.unread > 0;
    final preview = last == null
        ? 'Just said hi · no messages yet'
        : '${last.fromOwner ? 'You: ' : ''}${last.text}';

    return PressableSticker(
      onTap: onTap,
      semanticLabel: 'Chat with ${c.name}${unread ? ', ${c.unread} unread' : ''}',
      shadowColor: unread ? Palette.accent : null,
      padding: const EdgeInsets.fromLTRB(14, 14, 16, 14),
      child: Row(
        children: [
          VisitorAvatar(name: c.name, online: c.online),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        c.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: toon.fg),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      listTime(c.lastActivity),
                      style: TextStyle(
                        fontFamily: 'SpaceMono',
                        fontSize: 11,
                        color: unread ? toon.accentText : toon.body,
                        fontWeight: unread ? FontWeight.w700 : FontWeight.w400,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        preview,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          color: unread ? toon.fg : toon.body,
                          fontWeight: unread ? FontWeight.w600 : FontWeight.w400,
                        ),
                      ),
                    ),
                    if (unread) ...[
                      const SizedBox(width: 10),
                      Container(
                        constraints: const BoxConstraints(minWidth: 24),
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                        decoration: BoxDecoration(
                          color: Palette.accent,
                          borderRadius: BorderRadius.circular(999),
                          border: Border.all(color: toon.line, width: 1.5),
                        ),
                        child: Text(
                          '${c.unread}',
                          textAlign: TextAlign.center,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Palette.ink),
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState({required this.filter});

  final _Filter filter;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final (emoji, title, text) = switch (filter) {
      _Filter.all => ('☕', 'Quiet for now', 'When someone says hi from the phone on your portfolio, they show up here.'),
      _Filter.unread => ('🙌', 'Nothing unread', 'You’ve answered everyone. Nice.'),
      _Filter.online => ('🌙', 'No one online', 'Visitors appear here while their chat is open.'),
    };
    return Padding(
      padding: const EdgeInsets.fromLTRB(40, 30, 40, 80),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Transform.rotate(
            angle: -0.08,
            child: Sticker(
              radius: 28,
              color: Palette.accent,
              padding: const EdgeInsets.all(18),
              child: Text(emoji, style: TextStyle(fontSize: isEmojiOnly(emoji) ? 44 : 30)),
            ),
          ),
          const SizedBox(height: 22),
          Text(title, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: toon.fg)),
          const SizedBox(height: 6),
          Text(text, textAlign: TextAlign.center, style: TextStyle(color: toon.body, height: 1.5)),
        ],
      ),
    );
  }
}
