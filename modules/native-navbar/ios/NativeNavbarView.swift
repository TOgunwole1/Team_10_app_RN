import UIKit
import SwiftUI

@available(iOS 13.0, *)
class NativeNavbarView: UIView {
  private let blurEffect = UIBlurEffect(style: .systemMaterialDark)
  private let stackView = UIStackView()
  private var onTabPressed: ((String) -> Void)?
  
  var activeTab: String = "store" {
    didSet {
      updateActiveTab()
    }
  }
  
  var items: [[String: Any]] = [] {
    didSet {
      setupButtons()
    }
  }
  
  override init(frame: CGRect) {
    super.init(frame: frame)
    setupUI()
  }
  
  required init?(coder: NSCoder) {
    super.init(coder: coder)
    setupUI()
  }
  
  private func setupUI() {
    // Blur effect view
    let blurView = UIVisualEffectView(effect: blurEffect)
    blurView.translatesAutoresizingMaskIntoConstraints = false
    addSubview(blurView)
    
    // Semi-transparent overlay for glass effect
    let overlayView = UIView()
    overlayView.backgroundColor = UIColor(red: 18/255, green: 20/255, blue: 28/255, alpha: 0.3)
    overlayView.translatesAutoresizingMaskIntoConstraints = false
    blurView.contentView.addSubview(overlayView)
    
    // Stack view for buttons
    stackView.axis = .horizontal
    stackView.distribution = .fillEqually
    stackView.spacing = 12
    stackView.alignment = .center
    stackView.translatesAutoresizingMaskIntoConstraints = false
    addSubview(stackView)
    
    // Constraints
    NSLayoutConstraint.activate([
      blurView.topAnchor.constraint(equalTo: topAnchor),
      blurView.leadingAnchor.constraint(equalTo: leadingAnchor),
      blurView.trailingAnchor.constraint(equalTo: trailingAnchor),
      blurView.bottomAnchor.constraint(equalTo: bottomAnchor),
      
      overlayView.topAnchor.constraint(equalTo: blurView.contentView.topAnchor),
      overlayView.leadingAnchor.constraint(equalTo: blurView.contentView.leadingAnchor),
      overlayView.trailingAnchor.constraint(equalTo: blurView.contentView.trailingAnchor),
      overlayView.bottomAnchor.constraint(equalTo: blurView.contentView.bottomAnchor),
      
      stackView.topAnchor.constraint(equalTo: topAnchor, constant: 12),
      stackView.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
      stackView.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -12),
      stackView.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -12),
    ])
    
    // Border with subtle glass effect
    layer.borderColor = UIColor(white: 1, alpha: 0.12).cgColor
    layer.borderWidth = 1
  }
  
  private func setupButtons() {
    stackView.arrangedSubviews.forEach { $0.removeFromSuperview() }
    
    for item in items {
      guard let key = item["key"] as? String else { continue }
      
      let button = createNavButton(
        key: key,
        isAvatar: item["isAvatar"] as? Bool ?? false,
        isActive: key == activeTab
      )
      stackView.addArrangedSubview(button)
    }
  }
  
  private func createNavButton(key: String, isAvatar: Bool, isActive: Bool) -> UIButton {
    let button = UIButton(type: .system)
    button.translatesAutoresizingMaskIntoConstraints = false
    
    // Pill-shaped background with refined styling
    button.layer.cornerRadius = 20
    button.clipsToBounds = true
    
    if isActive {
      button.backgroundColor = UIColor(red: 29/255, green: 97/255, blue: 231/255, alpha: 0.95)
    } else {
      button.backgroundColor = UIColor(white: 1, alpha: 0.06)
    }
    
    // Set button image based on key with refined sizing
    let config = UIImage.SymbolConfiguration(pointSize: 20, weight: .medium)
    let iconName = getIconName(for: key, isAvatar: isAvatar)
    
    if let image = UIImage(systemName: iconName, withConfiguration: config) {
      button.setImage(image, for: .normal)
      button.tintColor = isActive ? UIColor(red: 246/255, green: 247/255, blue: 251/255, alpha: 1.0) : UIColor(red: 113/255, green: 128/255, blue: 153/255, alpha: 1.0)
    }
    
    // Padding for balanced spacing
    button.contentEdgeInsets = UIEdgeInsets(top: 10, left: 14, bottom: 10, right: 14)
    
    // Height constraint
    NSLayoutConstraint.activate([
      button.heightAnchor.constraint(equalToConstant: 40)
    ])
    
    // Action
    button.addAction(UIAction { [weak self] _ in
      self?.onTabPressed?(key)
    }, for: .touchUpInside)
    
    return button
  }
  
  private func getIconName(for key: String, isAvatar: Bool) -> String {
    if isAvatar || key == "avatar" {
      return "bubble.left.and.text.bubble.right"
    }
    
    switch key {
    case "library", "list": return "doc.text"
    case "profile", "user": return "person"
    case "store": return "storefront"
    case "rocket": return "rocket.fill"
    case "dashboard": return "square.grid.2x2"
    case "products": return "gamecontroller"
    case "users": return "person.2"
    case "settings": return "gearshape"
    case "bag": return "bag"
    case "help": return "questionmark.circle"
    default: return "circle"
    }
  }
  
  private func updateActiveTab() {
    stackView.arrangedSubviews.enumerated().forEach { index, view in
      guard let button = view as? UIButton else { return }
      
      let itemKey = items[safe: index]?["key"] as? String
      let isActive = itemKey == activeTab
      
      if isActive {
        button.backgroundColor = UIColor(red: 29/255, green: 97/255, blue: 231/255, alpha: 0.95)
        button.tintColor = UIColor(red: 246/255, green: 247/255, blue: 251/255, alpha: 1.0)
      } else {
        button.backgroundColor = UIColor(white: 1, alpha: 0.06)
        button.tintColor = UIColor(red: 113/255, green: 128/255, blue: 153/255, alpha: 1.0)
      }
    }
  }
  
  func setOnTabPressedListener(_ callback: @escaping (String) -> Void) {
    self.onTabPressed = callback
  }
}

// Safe array indexing extension
extension Array {
  subscript(safe index: Int) -> Element? {
    return indices.contains(index) ? self[index] : nil
  }
}
