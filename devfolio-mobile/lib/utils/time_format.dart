String _two(int v) => v.toString().padLeft(2, '0');

/// 14:05
String clockTime(DateTime t) => '${_two(t.hour)}:${_two(t.minute)}';

bool _sameDay(DateTime a, DateTime b) => a.year == b.year && a.month == b.month && a.day == b.day;

/// Short stamp for the inbox list: now, 5m, 14:05, Yesterday, 03/01.
String listTime(DateTime t, {DateTime? now}) {
  final current = now ?? DateTime.now();
  final diff = current.difference(t);
  if (diff.inSeconds < 60) return 'now';
  if (diff.inMinutes < 60) return '${diff.inMinutes}m';
  if (_sameDay(t, current)) return clockTime(t);
  if (_sameDay(t, current.subtract(const Duration(days: 1)))) return 'Yesterday';
  return '${_two(t.day)}/${_two(t.month)}';
}

/// Day divider inside a thread: Today, Yesterday, 3 Jan 2027.
String dayLabel(DateTime t, {DateTime? now}) {
  final current = now ?? DateTime.now();
  if (_sameDay(t, current)) return 'Today';
  if (_sameDay(t, current.subtract(const Duration(days: 1)))) return 'Yesterday';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return '${t.day} ${months[t.month - 1]} ${t.year}';
}

bool sameDay(DateTime a, DateTime b) => _sameDay(a, b);
