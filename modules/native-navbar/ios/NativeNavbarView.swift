import UIKit
import SwiftUI

@available(iOS 13.0, *)
class NativeNavbarView: UIView {
  private let blurEffect = UIBlurEffect(style: .systemUltraThinMaterialLight)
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
    overlayView.backgroundColor = UIColor(white: 1, alpha: 0.24)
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
    
    layer.cornerRadius = 28
    layer.cornerCurve = .continuous
    layer.borderColor = UIColor(white: 1, alpha: 0.45).cgColor
    layer.borderWidth = 1
    layer.shadowColor = UIColor.black.cgColor
    layer.shadowOpacity = 0.10
    layer.shadowOffset = CGSize(width: 0, height: 14)
    layer.shadowRadius = 18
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
  
  private func createNavButton(key: String, isAvatar: Bool, isActive: Bool) -> UIControl {
    let button = UIControl()
    button.translatesAutoresizingMaskIntoConstraints = false
    
    // Pill-shaped background with refined styling
    button.layer.cornerRadius = 20
    button.layer.cornerCurve = .continuous
    button.clipsToBounds = true
    
    if isActive {
      button.backgroundColor = UIColor(red: 29/255, green: 97/255, blue: 231/255, alpha: 0.95)
    } else {
      button.backgroundColor = UIColor(white: 1, alpha: 0.06)
    }

    let container = UIStackView()
    container.axis = .vertical
    container.alignment = .center
    container.distribution = .fill
    container.spacing = 2
    container.translatesAutoresizingMaskIntoConstraints = false

    let iconHolder = UIView()
    iconHolder.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      iconHolder.widthAnchor.constraint(equalToConstant: 26),
      iconHolder.heightAnchor.constraint(equalToConstant: 22),
    ])

    let iconView = UIImageView()
    iconView.translatesAutoresizingMaskIntoConstraints = false
    iconView.contentMode = .scaleAspectFit
    
    // Set button image based on key with refined sizing
    let config = UIImage.SymbolConfiguration(pointSize: 18, weight: .medium)
    let iconName = getIconName(for: key, isAvatar: isAvatar)

    var resolvedImage = UIImage(systemName: iconName, withConfiguration: config)
    if resolvedImage == nil && key == "store" {
      // Fallback chain keeps the store tab storefront-like on older iOS symbol sets.
      resolvedImage = UIImage(systemName: "storefront", withConfiguration: config)
        ?? UIImage(systemName: "storefront.fill", withConfiguration: config)
        ?? UIImage(systemName: "building.2", withConfiguration: config)
    }
    
    if let image = resolvedImage {
      iconView.image = image.withRenderingMode(.alwaysTemplate)
      iconView.tintColor = isActive ? UIColor(red: 29/255, green: 97/255, blue: 231/255, alpha: 1.0) : UIColor(red: 82/255, green: 93/255, blue: 113/255, alpha: 1.0)
    }

    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.text = getTitle(for: key, isAvatar: isAvatar)
    label.font = UIFont.systemFont(ofSize: 10, weight: .semibold)
    label.textAlignment = .center
    label.adjustsFontForContentSizeCategory = true
    label.textColor = isActive ? UIColor.white : UIColor(red: 82/255, green: 93/255, blue: 113/255, alpha: 1.0)
    
    iconHolder.addSubview(iconView)
    NSLayoutConstraint.activate([
      iconView.centerXAnchor.constraint(equalTo: iconHolder.centerXAnchor),
      iconView.centerYAnchor.constraint(equalTo: iconHolder.centerYAnchor),
      iconView.widthAnchor.constraint(equalToConstant: 18),
      iconView.heightAnchor.constraint(equalToConstant: 18),
    ])

    container.addArrangedSubview(iconHolder)
    container.addArrangedSubview(label)
    button.addSubview(container)
    
    NSLayoutConstraint.activate([
      button.heightAnchor.constraint(equalToConstant: 52),
      container.topAnchor.constraint(equalTo: button.topAnchor, constant: 8),
      container.leadingAnchor.constraint(equalTo: button.leadingAnchor, constant: 12),
      container.trailingAnchor.constraint(equalTo: button.trailingAnchor, constant: -12),
      container.bottomAnchor.constraint(equalTo: button.bottomAnchor, constant: -8),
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
    case "rocket": return "wrench.and.screwdriver"
    case "dashboard": return "square.grid.2x2"
    case "products": return "gamecontroller"
    case "users": return "person"
    case "settings": return "gearshape"
    case "bag": return "bag"
    case "help": return "questionmark.circle"
    default: return "circle"
    }
  }

  private func getTitle(for key: String, isAvatar: Bool) -> String {
    if isAvatar || key == "avatar" {
      return "AI"
    }

    switch key {
    case "library", "list": return "Library"
    case "profile", "user": return "Profile"
    case "store": return "Store"
    case "rocket": return "Tools"
    case "dashboard": return "Dashboard"
    case "products": return "Products"
    case "users": return "Users"
    case "settings": return "Settings"
    case "bag": return "Cart"
    case "help": return "Help"
    default: return key.capitalized
    }
  }
  
  private func updateActiveTab() {
    stackView.arrangedSubviews.enumerated().forEach { index, view in
      guard let button = view as? UIControl else { return }
      
      let itemKey = items[safe: index]?["key"] as? String
      let isActive = itemKey == activeTab

      let label = button.subviews
        .compactMap { $0 as? UIStackView }
        .first?
        .arrangedSubviews
        .compactMap { $0 as? UILabel }
        .first

      let iconView = button.subviews
        .compactMap { $0 as? UIStackView }
        .first?
        .arrangedSubviews
        .first?
        .subviews
        .compactMap { $0 as? UIImageView }
        .first
      
      if isActive {
        button.backgroundColor = UIColor.white.withAlphaComponent(0.68)
        label?.textColor = UIColor.white
        iconView?.tintColor = UIColor(red: 29/255, green: 97/255, blue: 231/255, alpha: 1.0)
      } else {
        button.backgroundColor = UIColor.white.withAlphaComponent(0.12)
        label?.textColor = UIColor(red: 82/255, green: 93/255, blue: 113/255, alpha: 1.0)
        iconView?.tintColor = UIColor(red: 82/255, green: 93/255, blue: 113/255, alpha: 1.0)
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
