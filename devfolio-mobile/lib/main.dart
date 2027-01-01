import 'package:flutter/material.dart';

import 'screens/beranda_screen.dart';
import 'state/chat_store.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(DevfolioApp(store: ChatStore()..useDemo()));
}

/// Owner app for the portfolio's live chat: see who is chatting (Beranda)
/// and answer them.
class DevfolioApp extends StatefulWidget {
  const DevfolioApp({super.key, required this.store});

  final ChatStore store;

  @override
  State<DevfolioApp> createState() => _DevfolioAppState();
}

class _DevfolioAppState extends State<DevfolioApp> {
  ThemeMode _mode = ThemeMode.system;

  void _toggleTheme(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    setState(() => _mode = dark ? ThemeMode.light : ThemeMode.dark);
  }

  @override
  void dispose() {
    widget.store.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Devfolio',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(Brightness.light),
      darkTheme: buildTheme(Brightness.dark),
      themeMode: _mode,
      home: Builder(
        builder: (context) => BerandaScreen(
          store: widget.store,
          onToggleTheme: () => _toggleTheme(context),
        ),
      ),
    );
  }
}
