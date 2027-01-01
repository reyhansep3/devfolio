enum Sender { visitor, owner }

enum DeliveryStatus { sending, sent, failed }

class ChatMessage {
  ChatMessage({
    required this.id,
    required this.sender,
    required this.text,
    required this.at,
    this.status = DeliveryStatus.sent,
  });

  final String id;
  final Sender sender;
  final String text;
  final DateTime at;
  DeliveryStatus status;

  bool get fromOwner => sender == Sender.owner;
}

/// One visitor's thread, keyed by the session id their browser made up.
class Conversation {
  Conversation({
    required this.sessionId,
    String? name,
    this.online = false,
    DateTime? startedAt,
    List<ChatMessage>? messages,
  })  : name = _cleanName(name),
        startedAt = startedAt ?? DateTime.now(),
        messages = messages ?? [];

  final String sessionId;
  String name;
  bool online;
  DateTime startedAt;
  DateTime? leftAt;
  final List<ChatMessage> messages;
  int unread = 0;

  static String _cleanName(String? name) {
    final value = name?.trim() ?? '';
    return value.isEmpty ? 'Guest' : value;
  }

  set displayName(String? value) => name = _cleanName(value);

  ChatMessage? get last => messages.isEmpty ? null : messages.last;

  DateTime get lastActivity => last?.at ?? startedAt;
}
