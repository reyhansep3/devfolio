import 'package:flutter/material.dart';

import '../data/chat_transport.dart';
import '../state/chat_store.dart';
import '../theme/app_theme.dart';
import '../widgets/sticker.dart';

/// Relay address baked in at build time, e.g.
/// `--dart-define=CHAT_OWNER_URL=wss://reyhansep3-devfolio-chat.fly.dev/owner`.
const defaultOwnerUrl = String.fromEnvironment('CHAT_OWNER_URL');

Future<void> showConnectionSheet(BuildContext context, ChatStore store) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (_) => _ConnectionSheet(store: store),
  );
}

class _ConnectionSheet extends StatefulWidget {
  const _ConnectionSheet({required this.store});

  final ChatStore store;

  @override
  State<_ConnectionSheet> createState() => _ConnectionSheetState();
}

class _ConnectionSheetState extends State<_ConnectionSheet> {
  late final _url = TextEditingController(text: widget.store.liveUrl?.toString() ?? defaultOwnerUrl);
  final _token = TextEditingController();
  bool _hideToken = true;
  String? _error;

  @override
  void dispose() {
    _url.dispose();
    _token.dispose();
    super.dispose();
  }

  void _connect() {
    final uri = Uri.tryParse(_url.text.trim());
    if (uri == null || !(uri.scheme == 'wss' || uri.scheme == 'ws') || uri.host.isEmpty) {
      setState(() => _error = 'Use the relay’s owner address, starting with wss://');
      return;
    }
    if (_token.text.trim().length < 24) {
      setState(() => _error = 'The owner token is at least 24 characters.');
      return;
    }
    widget.store.connectLive(url: uri, token: _token.text.trim());
    Navigator.of(context).pop();
  }

  void _demo() {
    widget.store.useDemo();
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final toon = Toon.of(context);
    InputDecoration field(String label, {Widget? suffix}) => InputDecoration(
          labelText: label,
          labelStyle: TextStyle(color: toon.body),
          floatingLabelStyle: TextStyle(color: toon.accentText),
          filled: true,
          fillColor: toon.surface,
          suffixIcon: suffix,
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16),
            borderSide: BorderSide(color: toon.line, width: 2),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16),
            borderSide: BorderSide(color: toon.line, width: 2.5),
          ),
        );

    return Padding(
      padding: EdgeInsets.fromLTRB(22, 0, 22, MediaQuery.viewInsetsOf(context).bottom + 28),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Connection', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: toon.fg)),
          const SizedBox(height: 4),
          Text(
            widget.store.status == TransportStatus.demo
                ? 'You’re in demo mode with pretend visitors.'
                : 'Connected to your chat relay.',
            style: TextStyle(color: toon.body),
          ),
          const SizedBox(height: 22),
          TextField(
            controller: _url,
            keyboardType: TextInputType.url,
            autocorrect: false,
            style: TextStyle(color: toon.fg),
            decoration: field('Relay owner address'),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _token,
            obscureText: _hideToken,
            autocorrect: false,
            enableSuggestions: false,
            style: TextStyle(color: toon.fg),
            decoration: field(
              'Owner token',
              suffix: IconButton(
                tooltip: _hideToken ? 'Show token' : 'Hide token',
                onPressed: () => setState(() => _hideToken = !_hideToken),
                icon: Icon(_hideToken ? Icons.visibility_outlined : Icons.visibility_off_outlined, color: toon.body),
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'The token stays in memory only and is forgotten when the app closes.',
            style: TextStyle(fontSize: 12, color: toon.body),
          ),
          if (_error != null) ...[
            const SizedBox(height: 10),
            Text(_error!, style: const TextStyle(fontSize: 13, color: Palette.danger, fontWeight: FontWeight.w600)),
          ],
          const SizedBox(height: 22),
          Row(
            children: [
              Expanded(
                child: PressableSticker(
                  onTap: _demo,
                  radius: 999,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  child: Center(
                    child: Text('Use demo', style: TextStyle(fontWeight: FontWeight.w700, color: toon.fg)),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: PressableSticker(
                  onTap: _connect,
                  color: Palette.accent,
                  radius: 999,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  child: const Center(
                    child: Text('Connect live', style: TextStyle(fontWeight: FontWeight.w700, color: Palette.ink)),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
