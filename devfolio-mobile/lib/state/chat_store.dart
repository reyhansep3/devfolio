import 'dart:async';

import 'package:flutter/foundation.dart';

import '../data/chat_transport.dart';
import '../data/demo_transport.dart';
import '../data/socket_transport.dart';
import '../models/chat.dart';

/// Holds every conversation and talks to whichever transport is active.
class ChatStore extends ChangeNotifier {
  ChatStore({ChatTransport Function()? demoFactory})
      : _demoFactory = demoFactory ?? (() => DemoTransport());

  final ChatTransport Function() _demoFactory;
  final Map<String, Conversation> _threads = {};
  ChatTransport? _transport;
  StreamSubscription<ChatEvent>? _subscription;
  int _localIds = 0;

  TransportStatus status = TransportStatus.offline;

  /// Thread on screen right now; its messages count as read.
  String? openSession;

  /// Address and token of the last live connection, for the settings sheet.
  Uri? liveUrl;

  bool get isDemo => status == TransportStatus.demo;

  /// Newest activity first.
  List<Conversation> get conversations =>
      _threads.values.toList()..sort((a, b) => b.lastActivity.compareTo(a.lastActivity));

  Conversation? conversation(String sessionId) => _threads[sessionId];

  int get unreadTotal => _threads.values.fold(0, (sum, c) => sum + c.unread);

  int get onlineCount => _threads.values.where((c) => c.online).length;

  Future<void> useDemo() => _use(_demoFactory());

  Future<void> connectLive({required Uri url, required String token}) {
    liveUrl = url;
    return _use(SocketTransport(url: url, token: token));
  }

  Future<void> _use(ChatTransport transport) async {
    await _subscription?.cancel();
    await _transport?.dispose();
    _threads.clear();
    _transport = transport;
    _subscription = transport.events.listen(_onEvent);
    notifyListeners();
    await transport.start();
  }

  void _onEvent(ChatEvent event) {
    switch (event) {
      case StatusEvent(:final status):
        this.status = status;
      case SnapshotEvent(:final conversations):
        _threads
          ..clear()
          ..addEntries(conversations.map((c) => MapEntry(c.sessionId, c)));
        for (final c in conversations) {
          c.unread = _unansweredCount(c);
        }
      case VisitorEvent():
        final thread = _threads.putIfAbsent(
          event.sessionId,
          () => Conversation(sessionId: event.sessionId, startedAt: event.startedAt),
        );
        if (event.name != null) thread.displayName = event.name;
        thread.online = event.online;
        thread.leftAt = event.online ? null : DateTime.now();
      case MessageEvent():
        _onMessage(event);
      case VisitorOfflineEvent(:final sessionId):
        final thread = _threads[sessionId];
        if (thread != null) {
          thread.online = false;
          for (final m in thread.messages) {
            if (m.status == DeliveryStatus.sending) m.status = DeliveryStatus.failed;
          }
        }
    }
    notifyListeners();
  }

  void _onMessage(MessageEvent event) {
    final thread = _threads.putIfAbsent(event.sessionId, () => Conversation(sessionId: event.sessionId));
    if (event.sender == Sender.owner) {
      // The relay echoes our own replies: settle the matching pending one.
      for (final m in thread.messages) {
        if (m.fromOwner && m.status == DeliveryStatus.sending && m.text == event.text) {
          m.status = DeliveryStatus.sent;
          return;
        }
      }
    } else {
      thread.online = true;
      if (openSession != event.sessionId) thread.unread += 1;
    }
    thread.messages.add(ChatMessage(
      id: 'in-${_localIds++}',
      sender: event.sender,
      text: event.text,
      at: event.at,
    ));
  }

  /// Visitor messages after the owner's last reply.
  int _unansweredCount(Conversation c) {
    var count = 0;
    for (final m in c.messages.reversed) {
      if (m.fromOwner) break;
      count += 1;
    }
    return count;
  }

  void close(String sessionId) {
    if (openSession == sessionId) openSession = null;
  }

  void markRead(String sessionId) {
    final thread = _threads[sessionId];
    if (thread == null || thread.unread == 0) return;
    thread.unread = 0;
    notifyListeners();
  }

  void send(String sessionId, String text) {
    final clean = text.trim();
    final thread = _threads[sessionId];
    if (clean.isEmpty || thread == null) return;
    thread.messages.add(ChatMessage(
      id: 'out-${_localIds++}',
      sender: Sender.owner,
      text: clean,
      at: DateTime.now(),
      status: DeliveryStatus.sending,
    ));
    notifyListeners();
    _transport?.sendReply(sessionId, clean);
  }

  /// Tries a failed reply again.
  void retry(String sessionId, ChatMessage message) {
    final thread = _threads[sessionId];
    if (thread == null) return;
    thread.messages.remove(message);
    send(sessionId, message.text);
  }

  @override
  void dispose() {
    _subscription?.cancel();
    _transport?.dispose();
    super.dispose();
  }
}
