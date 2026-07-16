import 'package:flutter/material.dart';
import 'sos_bottom_sheet.dart';

class AnimatedSOSButton extends StatefulWidget {
  const AnimatedSOSButton({super.key});

  @override
  State<AnimatedSOSButton> createState() => _AnimatedSOSButtonState();
}

class _AnimatedSOSButtonState extends State<AnimatedSOSButton> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
    _animation = Tween<double>(begin: 0.0, end: 1.0).animate(CurvedAnimation(parent: _controller, curve: Curves.easeInOut));
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        final shadowOpacity = 0.45 + (_animation.value * 0.2); // pulse-sos animation
        final spreadRadius = 4.0 + (_animation.value * 4.0);
        final blurRadius = 16.0 + (_animation.value * 8.0);
        
        return SizedBox(
          width: 56,
          height: 74,
          child: Stack(
              clipBehavior: Clip.none,
              alignment: Alignment.topCenter,
              children: [
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [Color(0xFFDC2626), Color(0xFFB91C1C)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  border: Border.all(color: Colors.white, width: 3),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFFDC2626).withOpacity(shadowOpacity),
                      blurRadius: blurRadius,
                      spreadRadius: 0,
                    ),
                    BoxShadow(
                      color: const Color(0xFFDC2626).withOpacity(0.12 + (_animation.value * 0.13)),
                      spreadRadius: spreadRadius,
                      blurRadius: 0,
                    ),
                  ],
                ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              customBorder: const CircleBorder(),
              onTap: () {
                showModalBottomSheet(
                  context: context,
                  backgroundColor: Colors.transparent,
                  isScrollControlled: true,
                  builder: (context) => const SOSBottomSheet(),
                );
              },
              child: const Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.phone_in_talk, color: Colors.white, size: 22),
                  SizedBox(height: 2),
                ],
              ),
            ),
          ),
        ),
        const Positioned(
          bottom: 0,
          child: Text(
            'SOS',
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w900,
              color: Color(0xFFDC2626),
            ),
          ),
        ),
      ],
    ),
  );
      },
    );
  }
}
