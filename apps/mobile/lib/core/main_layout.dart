import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../features/sos/widgets/sos_bottom_sheet.dart';
import '../features/sos/widgets/animated_sos_button.dart';
import 'app_config.dart';

class MainLayout extends StatelessWidget {
  final StatefulNavigationShell navigationShell;

  const MainLayout({super.key, required this.navigationShell});

  Widget _buildNavItem(int index, IconData outlineIcon, IconData solidIcon, String label) {
    final isSelected = navigationShell.currentIndex == index;
    final color = isSelected ? const Color(0xFF16A34A) : const Color(0xFF9CA3AF);
    final icon = isSelected ? solidIcon : outlineIcon;

    return Container(
      constraints: const BoxConstraints(minWidth: 60),
      child: InkWell(
        onTap: () {
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        highlightColor: Colors.transparent,
        splashColor: Colors.transparent,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, color: color, size: 24),
            const SizedBox(height: 4),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.visible,
              style: TextStyle(
                color: color,
                fontSize: 10,
                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                letterSpacing: 0.2,
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: Container(
        height: 65,
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: Colors.grey.shade200, width: 1)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 20,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: BottomAppBar(
          elevation: 0,
          color: Colors.transparent,
          padding: EdgeInsets.zero,
          child: Row(
            children: [
              Expanded(
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _buildNavItem(0, Icons.home_outlined, Icons.home_rounded, 'Home'),
                    _buildNavItem(1, Icons.calendar_month_outlined, Icons.calendar_month, 'Appointments'),
                  ],
                ),
              ),
              SizedBox(
                width: 70, // 70px gap for a 56px button provides 7px padding on each side
                child: OverflowBox(
                  maxHeight: 150,
                  alignment: Alignment.center,
                  child: Transform.translate(
                    offset: const Offset(0, -10), // Negative Y shifts the button UPWARDS out of the nav bar
                    child: const AnimatedSOSButton(),
                  ),
                ),
              ),
              Expanded(
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _buildNavItem(2, Icons.auto_awesome_outlined, Icons.auto_awesome, AppConfig.isPlayStoreMode ? 'Health Tips' : 'AI Assistant'),
                    _buildNavItem(3, Icons.health_and_safety_outlined, Icons.health_and_safety, 'Wellness'),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
