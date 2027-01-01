import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../emoji/emoji_data.dart';
import '../emoji/emoji_picker.dart';
import '../models/chat.dart';
import '../state/chat_store.dart';
import '../theme/app_theme.dart';
import '../utils/time_format.dart';
import '../widgets/avatar.dart';
import '../widgets/sticker.dart';

/// One visitor's thread: read what they wrote and answer them.
class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key, required this.store, required this.sessionId});

  final ChatStore store;
  final String sessionId;

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _input = TextEditingController();
  final _focus = FocusNode();
  bool _emojiOpen = false;

  ChatStore get store => widget.store;

  @override
  void initState() {
    super.initState();
    store.openSession = widget.sessionId;
    // Clearing the unread badge notifies listeners, which must not happen
    // while this screen is still being built.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) store.markRead(widget.sessionId);
    });
    _input.addListener(() => setState(() {}));
    _focus.addListener(() {
      if (_focus.hasFocus && _emojiOpen) setState(() => _emojiOpen = false);
    });
  }

  @override
  void dispose() {
    store.close(widget.sessionId);
    _input.dispose();
    _focus.dispose();
    super.dispose();
  }

  void _send([String? text]) {
    final value = (text ?? _input.text).trim();
    if (value.isEmpty) return;
    HapticFeedback.lightImpact();
    store.send(widget.sessionId, value);
    if (text == null) _input.clear();
  }

  void _toggleEmoji() {
    if (_emojiOpen) {
      setState(() => _emojiOpen = false);
      _focus.requestFocus();
    } else {
      _focus.unfocus();
      setState(() => _emojiOpen = true);
    }
  }

  /// Puts text at the cursor, replacing any selection.
  void _insert(String value) {
    final text = _input.text;
    final sel = _input.selection;
    final start = sel.isValid ? sel.start : text.length;
    final end = sel.isValid ? sel.end : text.length;
    _input.value = TextEditingValue(
      text: text.replaceRange(start, end, value),
      selection: TextSelection.collapsed(offset: start + value.length),
    );
  }

  /// Deletes one whole character (so a family emoji goes in one press).
  void _backspace() {
    final text = _input.text;
    final sel = _input.selection;
    final cursor = sel.isValid ? sel.start : text.length;
    if (sel.isValid && !sel.isCollapsed) {
      _insert('');
      return;
    }
    if (cursor == 0) return;
    final before = text.substring(0, cursor).characters.skipLast(1).toString();
    _input.value = TextEditingValue(
      text: before + text.substring(cursor),
      selection: TextSelection.collapsed(offset: before.length),
    );
  }

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return PopScope(
      canPop: !_emojiOpen,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _emojiOpen) setState(() => _emojiOpen = false);
      },
      child: Scaffold(
        backgroundColor: toon.bg,
        body: ListenableBuilder(
          listenable: store,
          builder: (context, _) {
            final c = store.conversation(widget.sessionId);
            if (c == null) return const SizedBox.shrink();
            return Column(
              children: [
                _TopBar(conversation: c),
                if (!c.online) _OfflineBanner(name: c.name),
                Expanded(child: _MessageList(conversation: c, onRetry: (m) => store.retry(c.sessionId, m))),
                _Composer(
                  controller: _input,
                  focus: _focus,
                  emojiOpen: _emojiOpen,
                  onToggleEmoji: _toggleEmoji,
                  onSend: _send,
                  onQuickEmote: (e) {
                    EmojiRecents.instance.use(e);
                    _send(e);
                  },
                ),
                AnimatedSize(
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeOutCubic,
                  child: _emojiOpen
                      ? SafeArea(top: false, child: EmojiPicker(onPicked: _insert, onBackspace: _backspace))
                      : const SizedBox(width: double.infinity),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _TopBar extends StatelessWidget {
  const _TopBar({required this.conversation});

  final Conversation conversation;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final c = conversation;
    return Container(
      decoration: BoxDecoration(
        color: toon.bg,
        border: Border(bottom: BorderSide(color: toon.line, width: 2)),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 16, 12),
          child: Row(
            children: [
              StickerIconButton(
                icon: Icons.arrow_back_rounded,
                tooltip: 'Back to Beranda',
                onTap: () => Navigator.of(context).maybePop(),
                size: 42,
              ),
              const SizedBox(width: 14),
              VisitorAvatar(name: c.name, online: c.online, size: 44),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      c.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: toon.fg, height: 1.2),
                    ),
                    Text(
                      c.online ? 'Online now · on your portfolio' : 'Left the chat',
                      style: TextStyle(fontSize: 12, color: c.online ? toon.accentText : toon.body),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _OfflineBanner extends StatelessWidget {
  const _OfflineBanner({required this.name});

  final String name;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      color: toon.surface,
      child: Row(
        children: [
          const Text('🌙', style: TextStyle(fontSize: 16)),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              '$name closed the chat. Replies can’t reach them until they come back.',
              style: TextStyle(fontSize: 12.5, color: toon.body, height: 1.4),
            ),
          ),
        ],
      ),
    );
  }
}

class _MessageList extends StatelessWidget {
  const _MessageList({required this.conversation, required this.onRetry});

  final Conversation conversation;
  final ValueChanged<ChatMessage> onRetry;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final messages = conversation.messages;
    if (messages.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(40),
          child: Text(
            '${conversation.name} just opened the chat.\nSay hi first 👋',
            textAlign: TextAlign.center,
            style: TextStyle(color: toon.body, height: 1.5),
          ),
        ),
      );
    }
    // Reversed, so the newest message sits at the bottom and the list opens there.
    return ListView.builder(
      reverse: true,
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      itemCount: messages.length,
      itemBuilder: (context, index) {
        final i = messages.length - 1 - index;
        final m = messages[i];
        final prev = i > 0 ? messages[i - 1] : null;
        final next = i < messages.length - 1 ? messages[i + 1] : null;
        final newDay = prev == null || !sameDay(prev.at, m.at);
        final groupedWithNext = next != null && next.sender == m.sender && sameDay(next.at, m.at);
        return Column(
          children: [
            if (newDay) _DayDivider(label: dayLabel(m.at)),
            _Bubble(message: m, tail: !groupedWithNext, onRetry: () => onRetry(m)),
          ],
        );
      },
    );
  }
}

class _DayDivider extends StatelessWidget {
  const _DayDivider({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 14),
      child: Row(
        children: [
          Expanded(child: Divider(color: toon.rule, thickness: 1.5)),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Text(
              label.toUpperCase(),
              style: TextStyle(fontFamily: 'SpaceMono', fontSize: 11, color: toon.body, letterSpacing: 1),
            ),
          ),
          Expanded(child: Divider(color: toon.rule, thickness: 1.5)),
        ],
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.message, required this.tail, required this.onRetry});

  final ChatMessage message;
  final bool tail;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final mine = message.fromOwner;
    final jumbo = isEmojiOnly(message.text);
    final failed = message.status == DeliveryStatus.failed;

    final meta = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(clockTime(message.at), style: TextStyle(fontFamily: 'SpaceMono', fontSize: 10.5, color: toon.body)),
        if (mine) ...[
          const SizedBox(width: 4),
          Icon(
            switch (message.status) {
              DeliveryStatus.sending => Icons.schedule_rounded,
              DeliveryStatus.sent => Icons.done_rounded,
              DeliveryStatus.failed => Icons.error_outline_rounded,
            },
            size: 13,
            color: failed ? Palette.danger : toon.body,
          ),
        ],
      ],
    );

    final Widget body = jumbo
        ? Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: Text(message.text, style: const TextStyle(fontSize: 46, height: 1.15)),
          )
        : Sticker(
            color: mine ? Palette.accent : toon.surface,
            shadow: tail ? const Offset(3, 3) : Offset.zero,
            radius: 18,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Text(
              message.text,
              style: TextStyle(fontSize: 15, height: 1.45, color: mine ? Palette.ink : toon.fg),
            ),
          );

    return Padding(
      padding: EdgeInsets.only(bottom: tail ? 14 : 5),
      child: Align(
        alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.76),
          child: Column(
            crossAxisAlignment: mine ? CrossAxisAlignment.end : CrossAxisAlignment.start,
            children: [
              Opacity(opacity: message.status == DeliveryStatus.sending ? 0.7 : 1, child: body),
              if (tail || failed) ...[
                const SizedBox(height: 5),
                meta,
              ],
              if (failed)
                TextButton.icon(
                  onPressed: onRetry,
                  style: TextButton.styleFrom(
                    foregroundColor: Palette.danger,
                    padding: const EdgeInsets.symmetric(horizontal: 6),
                    minimumSize: const Size(0, 32),
                  ),
                  icon: const Icon(Icons.refresh_rounded, size: 16),
                  label: const Text('Not delivered · try again', style: TextStyle(fontSize: 12)),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Composer extends StatelessWidget {
  const _Composer({
    required this.controller,
    required this.focus,
    required this.emojiOpen,
    required this.onToggleEmoji,
    required this.onSend,
    required this.onQuickEmote,
  });

  final TextEditingController controller;
  final FocusNode focus;
  final bool emojiOpen;
  final VoidCallback onToggleEmoji;
  final void Function([String? text]) onSend;
  final ValueChanged<String> onQuickEmote;

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    final canSend = controller.text.trim().isNotEmpty;

    return Container(
      decoration: BoxDecoration(
        color: toon.bg,
        border: Border(top: BorderSide(color: toon.rule, width: 1.5)),
      ),
      child: SafeArea(
        top: false,
        bottom: !emojiOpen,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              height: 46,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.fromLTRB(14, 8, 14, 0),
                itemCount: quickEmotes.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (context, i) => Semantics(
                  button: true,
                  label: 'Send ${quickEmotes[i]}',
                  child: GestureDetector(
                    onTap: () => onQuickEmote(quickEmotes[i]),
                    child: Container(
                      width: 42,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: toon.surface,
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: toon.rule, width: 1.5),
                      ),
                      child: Text(quickEmotes[i], style: const TextStyle(fontSize: 18)),
                    ),
                  ),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    child: Sticker(
                      radius: 24,
                      shadow: Offset.zero,
                      padding: const EdgeInsets.only(left: 4, right: 14),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          IconButton(
                            tooltip: emojiOpen ? 'Keyboard' : 'Emotes',
                            onPressed: onToggleEmoji,
                            icon: Icon(
                              emojiOpen ? Icons.keyboard_alt_outlined : Icons.emoji_emotions_outlined,
                              color: emojiOpen ? toon.accentText : toon.body,
                            ),
                          ),
                          Expanded(
                            child: TextField(
                              controller: controller,
                              focusNode: focus,
                              minLines: 1,
                              maxLines: 5,
                              maxLength: 1000,
                              textCapitalization: TextCapitalization.sentences,
                              style: TextStyle(fontSize: 15, color: toon.fg),
                              decoration: InputDecoration(
                                hintText: 'Write a reply…',
                                hintStyle: TextStyle(color: toon.body),
                                border: InputBorder.none,
                                counterText: '',
                                isDense: true,
                                contentPadding: const EdgeInsets.symmetric(vertical: 13),
                              ),
                              onSubmitted: (_) => onSend(),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  AnimatedScale(
                    scale: canSend ? 1 : 0.9,
                    duration: const Duration(milliseconds: 160),
                    child: StickerIconButton(
                      icon: Icons.arrow_upward_rounded,
                      tooltip: 'Send',
                      color: canSend ? Palette.accent : toon.surface,
                      iconColor: canSend ? Palette.ink : toon.body,
                      size: 50,
                      onTap: canSend ? onSend : null,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
