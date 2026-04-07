import ExpoModulesCore

public class NativeNavbarModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NativeNavbar")
    
    View(NativeNavbarView.self) {
      Prop("activeTab") { (view: NativeNavbarView, activeTab: String) in
        view.activeTab = activeTab
      }
      
      Prop("items") { (view: NativeNavbarView, items: [[String: Any]]) in
        view.items = items
      }
      
      Events("onTabPressed")
    }
  }
}
