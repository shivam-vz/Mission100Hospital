// Stub class to prevent compilation errors on non-web platforms

class JsContext {
  dynamic callMethod(String method, [List? args]) => null;
  dynamic operator [](dynamic key) => null;
}

final context = JsContext();
