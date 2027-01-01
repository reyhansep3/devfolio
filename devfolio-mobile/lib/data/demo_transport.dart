import 'dart:async';
import 'dart:math';

import '../models/chat.dart';
import 'chat_transport.dart';

/// A pretend relay with a few visitors, so the app can be tried without a
/// server. With [simulate] on, new visitors drop in and people answer back.
class DemoTransport implements ChatTransport {
  DemoTransport({this.simulate = true, DateTime Function()? clock, Random? random})
      : _clock = clock ?? DateTime.now,
        _random = random ?? Random();

  final bool simulate;
  final DateTime Function() _clock;
  final Random _random;
  final _events = StreamController<ChatEvent>.broadcast();
  final _timers = <Timer>[];
  final _online = <String>{};
  int _newcomers = 0;

  static const _replies = [
    'Oh nice, thanks for the quick reply! 🙌',
    'That sounds great 😄',
    'Sure, I can send more details by email.',
    'Haha okay 😂',
    'Perfect, talk soon 👋',
  ];

  static const _newVisitors = [
    ('Sari', ['Hi Reyhan! 👋', 'I just saw your QA Hub project, is it open source?']),
    ('Tomás', ['Hello!', 'Are you available for a Flutter contract next month?']),
    ('Mei', ['Your portfolio is so cute ☕✨', 'Who drew the cartoon?']),
  ];

  @override
  Stream<ChatEvent> get events => _events.stream;

  @override
  Future<void> start() async {
    final now = _clock();
    DateTime ago(int minutes) => now.subtract(Duration(minutes: minutes));
    ChatMessage msg(String id, Sender sender, String text, int minutesAgo) =>
        ChatMessage(id: id, sender: sender, text: text, at: ago(minutesAgo));

    final seed = [
      Conversation(sessionId: 'demo-dina', name: 'Dina', online: true, startedAt: ago(9), messages: [
        msg('d1', Sender.visitor, 'Hi! I love the coffee loop on your site ☕', 9),
        msg('d2', Sender.visitor, 'Do you take freelance mobile projects?', 8),
      ]),
      Conversation(sessionId: 'demo-marco', name: 'Marco', online: true, startedAt: ago(42), messages: [
        msg('m1', Sender.visitor, 'Hey Reyhan', 42),
        msg('m2', Sender.owner, 'Hey Marco! What’s up? 😄', 40),
        msg('m3', Sender.visitor, '👍', 39),
      ]),
      Conversation(sessionId: 'demo-aisyah', name: 'Aisyah', startedAt: ago(60 * 5), messages: [
        msg('a1', Sender.visitor, 'Assalamualaikum, can we connect on LinkedIn?', 60 * 5),
        msg('a2', Sender.owner, 'Waalaikumsalam! Sure, I just sent a request 🙏', 60 * 5 - 3),
      ]),
      Conversation(sessionId: 'demo-kenji', name: 'Kenji', startedAt: ago(60 * 26), messages: [
        msg('k1', Sender.visitor, 'How did you cut your app size by 50%?', 60 * 26),
      ]),
    ];
    _online.addAll(seed.where((c) => c.online).map((c) => c.sessionId));
    _emit(const StatusEvent(TransportStatus.demo));
    _emit(SnapshotEvent(seed));

    if (!simulate) return;
    _every(const Duration(seconds: 35), _newcomer);
    _after(const Duration(seconds: 14), () => _visitorSays('demo-dina', 'No rush btw, whenever you’re free 🙂'));
  }

  void _newcomer() {
    if (_newcomers >= _newVisitors.length) return;
    final (name, lines) = _newVisitors[_newcomers];
    final id = 'demo-new-$_newcomers';
    _newcomers += 1;
    _online.add(id);
    _emit(VisitorEvent(sessionId: id, name: name, online: true, startedAt: _clock()));
    for (final (i, line) in lines.indexed) {
      _after(Duration(seconds: 2 + i * 3), () => _visitorSays(id, line));
    }
  }

  void _visitorSays(String sessionId, String text) {
    if (!_online.contains(sessionId)) return;
    _emit(MessageEvent(sessionId: sessionId, sender: Sender.visitor, text: text, at: _clock()));
  }

  @override
  void sendReply(String sessionId, String text) {
    // Like the relay: a reply only goes through while the visitor is there.
    if (!_online.contains(sessionId)) {
      _after(const Duration(milliseconds: 350), () => _emit(VisitorOfflineEvent(sessionId)));
      return;
    }
    _after(const Duration(milliseconds: 250), () {
      _emit(MessageEvent(sessionId: sessionId, sender: Sender.owner, text: text, at: _clock()));
    });
    if (simulate) {
      _after(Duration(seconds: 3 + _random.nextInt(4)), () {
        _visitorSays(sessionId, _replies[_random.nextInt(_replies.length)]);
      });
    }
  }

  void _after(Duration delay, void Function() action) {
    _timers.add(Timer(delay, () {
      if (!_events.isClosed) action();
    }));
  }

  void _every(Duration period, void Function() action) {
    _timers.add(Timer.periodic(period, (_) {
      if (!_events.isClosed) action();
    }));
  }

  void _emit(ChatEvent event) {
    if (!_events.isClosed) _events.add(event);
  }

  @override
  Future<void> dispose() async {
    for (final timer in _timers) {
      timer.cancel();
    }
    await _events.close();
  }
}
