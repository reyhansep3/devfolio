import 'package:devfolio_mobile/data/chat_transport.dart';
import 'package:devfolio_mobile/data/demo_transport.dart';
import 'package:devfolio_mobile/emoji/emoji_data.dart';
import 'package:devfolio_mobile/main.dart';
import 'package:devfolio_mobile/models/chat.dart';
import 'package:devfolio_mobile/state/chat_store.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

ChatStore quietStore() => ChatStore(demoFactory: () => DemoTransport(simulate: false));

void main() {
  group('owner protocol', () {
    test('ready frame becomes a snapshot with names and messages', () {
      final events = parseOwnerFrame({
        'type': 'ready',
        'conversations': {
          'abc-1': [
            {'type': 'message', 'sessionId': 'abc-1', 'sender': 'visitor', 'text': 'Hi', 'at': 1000},
          ],
        },
        'visitors': {
          'abc-1': {'name': 'Dina', 'online': true, 'startedAt': 900},
          'abc-2': {'name': 'Kenji', 'online': false},
        },
      });
      final snapshot = events.single as SnapshotEvent;
      final dina = snapshot.conversations.firstWhere((c) => c.sessionId == 'abc-1');
      expect(dina.name, 'Dina');
      expect(dina.online, isTrue);
      expect(dina.messages.single.text, 'Hi');
      expect(snapshot.conversations.any((c) => c.name == 'Kenji' && c.messages.isEmpty), isTrue);
    });

    test('visitor, message and offline frames are understood', () {
      expect(parseOwnerFrame({'type': 'visitor', 'sessionId': 'x', 'name': 'Sari', 'online': true}).single,
          isA<VisitorEvent>().having((e) => e.name, 'name', 'Sari'));
      expect(parseOwnerFrame({'type': 'message', 'sessionId': 'x', 'sender': 'owner', 'text': 'Yo'}).single,
          isA<MessageEvent>().having((e) => e.sender, 'sender', Sender.owner));
      expect(parseOwnerFrame({'type': 'error', 'code': 'visitor_offline', 'sessionId': 'x'}).single,
          isA<VisitorOfflineEvent>());
      expect(parseOwnerFrame({'type': 'message', 'sender': 'owner'}), isEmpty);
      expect(parseOwnerFrame('nonsense'), isEmpty);
    });
  });

  test('emoji-only detection', () {
    expect(isEmojiOnly('👍'), isTrue);
    expect(isEmojiOnly('☕ ✨'), isTrue);
    expect(isEmojiOnly('❤️‍🔥'), isTrue);
    expect(isEmojiOnly('hi 👋'), isFalse);
    expect(isEmojiOnly('1'), isFalse);
    expect(isEmojiOnly('😀😀😀😀'), isFalse);
  });

  group('store', () {
    test('replies settle when echoed and fail when the visitor left', () async {
      final store = quietStore();
      await store.useDemo();
      await Future<void>.delayed(Duration.zero);

      store.send('demo-dina', 'Hello Dina');
      expect(store.conversation('demo-dina')!.last!.status, DeliveryStatus.sending);
      await Future<void>.delayed(const Duration(milliseconds: 300));
      expect(store.conversation('demo-dina')!.last!.status, DeliveryStatus.sent);

      store.send('demo-kenji', 'Still there?');
      await Future<void>.delayed(const Duration(milliseconds: 400));
      expect(store.conversation('demo-kenji')!.last!.status, DeliveryStatus.failed);
      store.dispose();
    });
  });

  testWidgets('Beranda lists visitors and opens a chat to answer', (tester) async {
    final store = quietStore();
    await tester.pumpWidget(DevfolioApp(store: store));
    await tester.runAsync(store.useDemo);
    await tester.pumpAndSettle();

    expect(find.text('Beranda'), findsOneWidget);
    expect(find.text('Dina'), findsOneWidget);
    expect(find.text('Marco'), findsOneWidget);
    expect(find.textContaining('waiting for you'), findsOneWidget);

    await tester.tap(find.text('Dina'));
    await tester.pumpAndSettle();
    expect(find.text('Online now · on your portfolio'), findsOneWidget);
    expect(store.conversation('demo-dina')!.unread, 0);

    await tester.enterText(find.byType(TextField), 'Yes, I do!');
    await tester.pump();
    await tester.tap(find.byTooltip('Send'));
    await tester.pump();
    expect(store.conversation('demo-dina')!.last!.text, 'Yes, I do!');
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, isEmpty);
    expect(find.text('Yes, I do!'), findsOneWidget);

    // Emote picker inserts into the box.
    await tester.tap(find.byTooltip('Emotes'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('😀').first);
    await tester.pump();
    final field = tester.widget<TextField>(find.byType(TextField));
    expect(field.controller!.text, '😀');

    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 400)));
    await tester.pumpWidget(const SizedBox());
  });
}
