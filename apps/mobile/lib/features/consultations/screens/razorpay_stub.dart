// Stub classes to prevent compilation errors on non-web platforms

class JsObject {
  JsObject();
  static dynamic jsify(dynamic object) => null;
}

class JsContext {
  dynamic callMethod(String method, [List? args]) => null;
  dynamic operator [](dynamic key) => null;
}

final context = JsContext();
