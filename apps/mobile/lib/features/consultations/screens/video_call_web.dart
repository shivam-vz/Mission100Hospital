// Web implementation using dart:html
// ignore: avoid_web_libraries_in_flutter
import 'dart:html' as html;
// ignore: avoid_web_libraries_in_flutter
import 'dart:ui_web' as ui_web;

String getWindowOrigin() => html.window.location.origin;

void listenForZoomMessages(void Function() onEnd) {
  html.window.onMessage.listen((event) {
    final data = event.data;
    if (data is Map) {
      final type = data['type'];
      if (type == 'zoom-ended' || type == 'zoom-error') {
        onEnd();
      }
    }
  });
}

void registerIframeViewFactory(String id, String url) {
  ui_web.platformViewRegistry.registerViewFactory(
    id,
    (int viewId) {
      final iframe = html.IFrameElement()
        ..src = url
        ..style.border = 'none'
        ..style.width = '100%'
        ..style.height = '100%'
        ..allow = 'camera; microphone; fullscreen; display-capture; autoplay'
        ..allowFullscreen = true;
      return iframe;
    },
  );
}
