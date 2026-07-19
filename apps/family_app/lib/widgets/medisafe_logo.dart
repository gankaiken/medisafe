import 'package:flutter/material.dart';

class MediSafeLogo extends StatelessWidget {
  const MediSafeLogo({
    super.key,
    this.size = 64,
    this.showWordmark = true,
    this.compact = false,
  });

  final double size;
  final bool showWordmark;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final wordmark = Text(
      'MediSafe',
      style: TextStyle(
        fontSize: compact ? size * 0.36 : size * 0.42,
        fontWeight: FontWeight.w800,
        color: const Color(0xFF0E7C66),
        letterSpacing: -0.02,
      ),
    );

    final mark = SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _MediSafeLogoPainter(),
      ),
    );

    if (!showWordmark) {
      return mark;
    }

    return compact
        ? Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              mark,
              const SizedBox(width: 10),
              wordmark,
            ],
          )
        : Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              mark,
              const SizedBox(height: 10),
              wordmark,
            ],
          );
  }
}

class _MediSafeLogoPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final shieldPath = Path()
      ..moveTo(size.width * 0.5, size.height * 0.08)
      ..lineTo(size.width * 0.82, size.height * 0.18)
      ..lineTo(size.width * 0.82, size.height * 0.46)
      ..quadraticBezierTo(size.width * 0.82, size.height * 0.76, size.width * 0.5, size.height * 0.92)
      ..quadraticBezierTo(size.width * 0.18, size.height * 0.76, size.width * 0.18, size.height * 0.46)
      ..lineTo(size.width * 0.18, size.height * 0.18)
      ..close();

    final shieldPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF5AC6ED), Color(0xFF5963C8)],
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    canvas.drawShadow(shieldPath, const Color(0x223A76B8), size.width * 0.08, false);
    canvas.drawPath(shieldPath, shieldPaint);

    final innerShield = Path()
      ..moveTo(size.width * 0.5, size.height * 0.16)
      ..lineTo(size.width * 0.74, size.height * 0.24)
      ..lineTo(size.width * 0.74, size.height * 0.44)
      ..quadraticBezierTo(size.width * 0.74, size.height * 0.68, size.width * 0.5, size.height * 0.82)
      ..quadraticBezierTo(size.width * 0.26, size.height * 0.68, size.width * 0.26, size.height * 0.44)
      ..lineTo(size.width * 0.26, size.height * 0.24)
      ..close();

    canvas.drawPath(innerShield, Paint()..color = Colors.white);

    final crossPaint = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF0C6B8F), Color(0xFF5C55B7)],
        begin: Alignment.bottomLeft,
        end: Alignment.topRight,
      ).createShader(Rect.fromCircle(center: center, radius: size.width * 0.3));

    final armWidth = size.width * 0.12;
    final armLength = size.width * 0.46;

    final horizontal = RRect.fromRectAndRadius(
      Rect.fromCenter(center: center, width: armLength, height: armWidth),
      Radius.circular(armWidth / 2),
    );
    final vertical = RRect.fromRectAndRadius(
      Rect.fromCenter(center: center, width: armWidth, height: armLength),
      Radius.circular(armWidth / 2),
    );

    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-0.7);
    canvas.translate(-center.dx, -center.dy);
    canvas.drawRRect(horizontal, crossPaint);
    canvas.drawRRect(vertical, crossPaint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
