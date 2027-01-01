import 'dart:async';

import '../models/chat.dart';

/// Connection state reported by a transport.
enum TransportStatus { demo, connecting, live, offline, unauthorized }

/// What a transport tells the app. These mirror the owner side of the
/// chat-server protocol (see chat-server/server.cjs).
sealed class ChatEvent {
  const ChatEvent();
}

/// Sent once after authenticating: everything the relay still remembers.
class SnapshotEvent extends ChatEvent {
  const SnapshotEvent(this.conversations);
  final List<Conversation> conversations;
}

class MessageEvent extends ChatEvent {
  const MessageEvent({required this.sessionId, required this.sender, required this.text, required this.at});
  final String sessionId;
  final Sender sender;
  final String text;
  final DateTime at;
}

/// A visitor said hello with their name, or came online / went offline.
class VisitorEvent extends ChatEvent {
  const VisitorEvent({required this.sessionId, this.name, required this.online, this.startedAt});
  final String sessionId;
  final String? name;
  final bool online;
  final DateTime? startedAt;
}

/// The relay could not deliver a reply because the visitor has left.
class VisitorOfflineEvent extends ChatEvent {
  const VisitorOfflineEvent(this.sessionId);
  final String sessionId;
}

class StatusEvent extends ChatEvent {
  const StatusEvent(this.status);
  final TransportStatus status;
}

/// Anything that can feed the inbox: the live relay or the demo.
abstract class ChatTransport {
  Stream<ChatEvent> get events;

  /// Starts delivering events. Safe to call once.
  Future<void> start();

  /// Sends a reply to one visitor. The relay echoes it back as a
  /// [MessageEvent] from [Sender.owner] when it went through.
  void sendReply(String sessionId, String text);

  Future<void> dispose();
}

/// Turns one decoded frame from the relay into events. Kept free of I/O so
/// it can be tested on its own.
List<ChatEvent> parseOwnerFrame(Object? data) {
  if (data is! Map) return const [];
  DateTime? time(Object? value) =>
      value is num ? DateTime.fromMillisecondsSinceEpoch(value.toInt()) : null;
  Sender? sender(Object? value) => switch (value) {
        'visitor' => Sender.visitor,
        'owner' => Sender.owner,
        _ => null,
      };

  switch (data['type']) {
    case 'ready':
      final threads = data['conversations'];
      final visitors = data['visitors'];
      final ids = <String>{
        if (threads is Map) ...threads.keys.whereType<String>(),
        if (visitors is Map) ...visitors.keys.whereType<String>(),
      };
      final conversations = <Conversation>[];
      for (final id in ids) {
        final profile = visitors is Map ? visitors[id] : null;
        final raw = threads is Map ? threads[id] : null;
        final messages = <ChatMessage>[];
        if (raw is List) {
          for (final (index, item) in raw.indexed) {
            if (item is! Map) continue;
            final who = sender(item['sender']);
            final text = item['text'];
            if (who == null || text is! String) continue;
            messages.add(ChatMessage(
              id: '$id-$index',
              sender: who,
              text: text,
              at: time(item['at']) ?? DateTime.now(),
            ));
          }
        }
        conversations.add(Conversation(
          sessionId: id,
          name: profile is Map ? profile['name'] as String? : null,
          online: profile is Map && profile['online'] == true,
          startedAt: profile is Map ? time(profile['startedAt']) : null,
          messages: messages,
        ));
      }
      return [SnapshotEvent(conversations)];
    case 'message':
      final id = data['sessionId'];
      final who = sender(data['sender']);
      final text = data['text'];
      if (id is! String || who == null || text is! String) return const [];
      return [MessageEvent(sessionId: id, sender: who, text: text, at: time(data['at']) ?? DateTime.now())];
    case 'visitor':
      final id = data['sessionId'];
      if (id is! String) return const [];
      return [
        VisitorEvent(
          sessionId: id,
          name: data['name'] as String?,
          online: data['online'] == true,
          startedAt: time(data['startedAt']),
        ),
      ];
    case 'error':
      final id = data['sessionId'];
      if (data['code'] == 'visitor_offline' && id is String) return [VisitorOfflineEvent(id)];
      return const [];
    default:
      return const [];
  }
}
