import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'chat_transport.dart';

/// The live relay: connects to chat-server's `/owner` socket, authenticates
/// with the owner token, and reconnects with backoff when the line drops.
///
/// Protocol (owner side):
///   → {type: auth, token}
///   ← {type: ready, conversations: {id: [message]}, visitors: {id: profile}}
///   ← {type: message, sessionId, sender: visitor|owner, text, at}
///   ← {type: visitor, sessionId, name, online, startedAt}
///   ← {type: error, code: visitor_offline, sessionId}
///   → {type: message, sessionId, text}
class SocketTransport implements ChatTransport {
  SocketTransport({required this.url, required this.token});

  final Uri url;
  final String token;

  final _events = StreamController<ChatEvent>.broadcast();
  WebSocket? _socket;
  Timer? _retry;
  int _attempt = 0;
  bool _disposed = false;

  @override
  Stream<ChatEvent> get events => _events.stream;

  @override
  Future<void> start() => _connect();

  Future<void> _connect() async {
    if (_disposed) return;
    _emit(const StatusEvent(TransportStatus.connecting));
    try {
      final socket = await WebSocket.connect(url.toString()).timeout(const Duration(seconds: 12));
      if (_disposed) {
        await socket.close();
        return;
      }
      _socket = socket;
      socket.add(jsonEncode({'type': 'auth', 'token': token}));
      socket.listen(
        _onFrame,
        onDone: () => _onClosed(socket.closeCode),
        onError: (_) => _onClosed(null),
        cancelOnError: true,
      );
    } catch (_) {
      _onClosed(null);
    }
  }

  void _onFrame(dynamic frame) {
    if (frame is! String) return;
    Object? data;
    try {
      data = jsonDecode(frame);
    } on FormatException {
      return;
    }
    final events = parseOwnerFrame(data);
    for (final event in events) {
      if (event is SnapshotEvent) {
        _attempt = 0;
        _emit(const StatusEvent(TransportStatus.live));
      }
      _emit(event);
    }
  }

  void _onClosed(int? code) {
    _socket = null;
    if (_disposed) return;
    // 1008: the relay rejected the token. Retrying would not help.
    if (code == WebSocketStatus.policyViolation) {
      _emit(const StatusEvent(TransportStatus.unauthorized));
      return;
    }
    _emit(const StatusEvent(TransportStatus.offline));
    final delay = Duration(seconds: [2, 4, 8, 15, 30][_attempt.clamp(0, 4)]);
    _attempt += 1;
    _retry?.cancel();
    _retry = Timer(delay, _connect);
  }

  @override
  void sendReply(String sessionId, String text) {
    final socket = _socket;
    if (socket == null || socket.readyState != WebSocket.open) {
      _emit(VisitorOfflineEvent(sessionId));
      return;
    }
    socket.add(jsonEncode({'type': 'message', 'sessionId': sessionId, 'text': text}));
  }

  void _emit(ChatEvent event) {
    if (!_events.isClosed) _events.add(event);
  }

  @override
  Future<void> dispose() async {
    _disposed = true;
    _retry?.cancel();
    await _socket?.close();
    await _events.close();
  }
}
