import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../utils/api";
import {
    ActionSheetIOS,
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../../components/BottomNav";

const filters = ["All", "Creators", "Customers", "Flagged", "Admins"];

const isIos = Platform.OS === "ios";

const MATERIAL_TO_SF = {
  search: "magnifyingglass",
  tune: "line.3.horizontal.decrease.circle",
  delete: "trash",
  close: "xmark",
  check: "checkmark",
  group: "person.2",
  "sports-esports": "gamecontroller",
  "hourglass-top": "hourglass",
  "gpp-bad": "exclamationmark.shield",
  "verified-user": "checkmark.shield",
};

function PlatformIcon({ materialName, size, color }) {
  if (isIos && MATERIAL_TO_SF[materialName]) {
    return (
      <SymbolView
        name={MATERIAL_TO_SF[materialName]}
        size={size}
        tintColor={color}
        fallback={
          <MaterialIcons name={materialName} size={size} color={color} />
        }
      />
    );
  }

  return <MaterialIcons name={materialName} size={size} color={color} />;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function mapUser(u) {
  const role = u.role ? u.role.charAt(0).toUpperCase() + u.role.slice(1) : "User";
  const status = u.bannedAt ? "Flagged" : "Active";
  return {
    id: u.id,
    name: u.username || u.email,
    email: u.email,
    role,
    status,
    joined: formatDate(u.createdAt),
  };
}

function getInitials(name) {
  const parts = String(name).trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join("");
}

function UserCard({ item, onDelete, onReject, onApprove, banningId }) {
  const isFlagged = item.status === "Flagged";
  const isPending = item.status === "Pending";
  const isBanning = banningId === item.id;

  return (
    <View style={styles.userCard}>
      <View style={styles.userTopRow}>
        <View style={styles.userIdentity}>
          <View style={styles.avatarWrap}>
            <LinearGradient
              colors={["rgba(88,124,255,0.9)", "rgba(60,84,194,0.9)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarFill}
            />
            <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
          </View>

          <View style={styles.userTextCol}>
            <Text style={styles.userName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {item.email}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.statusBadge,
            isFlagged && styles.statusBadgeFlagged,
            isPending && styles.statusBadgePending,
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.userMetaRow}>
        <Text style={styles.metaText}>Role: {item.role}</Text>
        <Text style={styles.metaText}>Joined: {item.joined}</Text>
      </View>

      <View style={styles.userBottomRow}>
        <Text style={styles.metaText}>Listings: {item.listings}</Text>

        <View style={styles.userActions}>
          <Pressable
            style={styles.iconOnlyAction}
            onPress={() => onDelete(item.id)}
          >
            <PlatformIcon materialName="delete" size={15} color="#ffd2d8" />
          </Pressable>
          <Pressable
            style={[styles.iconOnlyAction, isBanning && styles.iconActionDisabled]}
            onPress={() => !isBanning && onReject(item.id, item.name)}
            disabled={isBanning}
          >
            <PlatformIcon
              materialName="close"
              size={15}
              color={isBanning ? "#6b7280" : "#ffd2d8"}
            />
          </Pressable>
          <Pressable
            style={styles.iconOnlyAction}
            onPress={() => onApprove(item.id, item.name)}
          >
            <PlatformIcon materialName="check" size={15} color="#d4ffe7" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIconWrap}>
        <PlatformIcon materialName={icon} size={17} color="#dfe7ff" />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const SEED_USERS = [
  { id: "s1", name: "Marcus Johnson", email: "marcus.j@gmail.com", role: "Creator", status: "Active", joined: "Mar 12, 2026", listings: 8 },
  { id: "s2", name: "Aisha Patel", email: "aisha.p@outlook.com", role: "Creator", status: "Active", joined: "Feb 28, 2026", listings: 14 },
  { id: "s3", name: "Tyler Brooks", email: "tyler.b@yahoo.com", role: "User", status: "Flagged", joined: "Jan 15, 2026", listings: 2 },
  { id: "s4", name: "Sofia Reyes", email: "sofia.r@gmail.com", role: "User", status: "Active", joined: "Mar 20, 2026", listings: 0 },
  { id: "s5", name: "James Chen", email: "james.chen@icloud.com", role: "Creator", status: "Active", joined: "Apr 1, 2026", listings: 5 },
  { id: "s6", name: "Olivia Thompson", email: "olivia.t@gmail.com", role: "User", status: "Flagged", joined: "Dec 8, 2025", listings: 1 },
  { id: "s7", name: "Daniel Kim", email: "dkim@proton.me", role: "Admin", status: "Active", joined: "Nov 1, 2025", listings: 0 },
  { id: "s8", name: "Nia Williams", email: "nia.w@hotmail.com", role: "User", status: "Active", joined: "Apr 10, 2026", listings: 0 },
  { id: "s9", name: "Ethan Rodriguez", email: "ethan.r@gmail.com", role: "Creator", status: "Flagged", joined: "Feb 3, 2026", listings: 11 },
  { id: "s10", name: "Priya Sharma", email: "priya.s@gmail.com", role: "User", status: "Active", joined: "Mar 30, 2026", listings: 0 },
];

function AdminUsersScreen() {
  const [users, setUsers] = useState(SEED_USERS);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [banningId, setBanningId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get("/api/admin/users");
      const live = (data.users || data || []).map(mapUser);
      setUsers(live.length > 0 ? live : SEED_USERS);
    } catch (err) {
      // Fall back to seed data on error
      setUsers(SEED_USERS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDeleteUser = (userId) => {
    setUsers((current) => current.filter((item) => item.id !== userId));
  };

  const handleRejectUser = (userId, userName) => {
    Alert.alert(
      "Ban User",
      `Ban ${userName}? Their account will be flagged and access suspended.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Ban",
          style: "destructive",
          onPress: async () => {
            setBanningId(userId);
            try {
              await api.post(`/api/admin/users/${userId}/ban`, {
                notes: "Flagged by admin",
              });
              setUsers((current) =>
                current.map((item) =>
                  item.id === userId ? { ...item, status: "Flagged" } : item
                )
              );
              Alert.alert("User Banned", `${userName} has been banned successfully.`);
            } catch (err) {
              const message =
                err?.message || "Something went wrong. Please try again.";
              Alert.alert("Ban Failed", message);
            } finally {
              setBanningId(null);
            }
          },
        },
      ]
    );
  };

  const handleApproveUser = (userId, userName) => {
    Alert.alert(
      "Activate User",
      `Activate ${userName}? Their status will be set to Active.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Activate",
          onPress: () => {
            setUsers((current) =>
              current.map((item) =>
                item.id === userId ? { ...item, status: "Active" } : item
              )
            );
            Alert.alert("User Activated", `${userName} has been activated.`);
          },
        },
      ]
    );
  };

  const handleFilterPress = () => {
    if (isIos) {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...filters, "Cancel"],
          cancelButtonIndex: filters.length,
          title: "Filter Users",
        },
        (buttonIndex) => {
          if (buttonIndex < filters.length) {
            setActiveFilter(filters[buttonIndex]);
          }
        }
      );
    } else {
      Alert.alert(
        "Filter Users",
        "Select a filter",
        [
          ...filters.map((filter) => ({
            text: filter,
            onPress: () => setActiveFilter(filter),
          })),
          { text: "Cancel", style: "cancel" },
        ]
      );
    }
  };

  const stats = useMemo(() => {
    const creators = users.filter((item) => item.role === "Creator").length;
    const active = users.filter((item) => item.status === "Active").length;
    const flagged = users.filter((item) => item.status === "Flagged").length;
    const pending = users.filter((item) => item.status === "Pending").length;

    return [
      {
        id: "s1",
        label: "Total users",
        value: String(users.length),
        icon: "group",
      },
      {
        id: "s2",
        label: "Creators",
        value: String(creators),
        icon: "sports-esports",
      },
      {
        id: "s3",
        label: "Pending",
        value: String(pending),
        icon: "hourglass-top",
      },
      { id: "s4", label: "Flagged", value: String(flagged), icon: "gpp-bad" },
      {
        id: "s5",
        label: "Active",
        value: String(active),
        icon: "verified-user",
      },
    ];
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const normalizedSearch = searchText.trim().toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.email.toLowerCase().includes(normalizedSearch) ||
        item.role.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Creators" && item.role === "Creator") ||
        (activeFilter === "Customers" && item.role === "Customer") ||
        (activeFilter === "Admins" && item.role === "Admin") ||
        (activeFilter === "Flagged" && item.status === "Flagged");

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, searchText, users]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0f1430", "#090c17"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchCard}>
          <PlatformIcon materialName="search" size={20} color="#7f8aa8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email, or role"
            placeholderTextColor="#7f8aa8"
            value={searchText}
            onChangeText={setSearchText}
          />
          <Pressable style={styles.searchAction} onPress={handleFilterPress}>
            <PlatformIcon materialName="tune" size={18} color="#dfe7ff" />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map((filter) => {
            const isActive = filter === activeFilter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
        >
          {stats.map((item) => (
            <StatCard
              key={item.id}
              icon={item.icon}
              label={item.label}
              value={item.value}
            />
          ))}
        </ScrollView>

        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={fetchUsers}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Directory</Text>
          <Text style={styles.sectionNote}>{filteredUsers.length} users</Text>
        </View>

        <View style={styles.userList}>
          {filteredUsers.map((item) => (
            <UserCard
              key={item.id}
              item={item}
              onDelete={handleDeleteUser}
              onReject={handleRejectUser}
              onApprove={handleApproveUser}
              banningId={banningId}
            />
          ))}
        </View>
      </ScrollView>

      <BottomNav role="admin" activeTab="users" />
    </SafeAreaView>
  );
}

const MemoizedAdminUsersScreen = memo(AdminUsersScreen);
export default MemoizedAdminUsersScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 120,
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    color: "#f6f8ff",
    fontSize: 14,
  },
  searchAction: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29, 97, 231, 0.24)",
  },
  filterRow: {
    gap: 10,
    paddingBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  filterChipActive: {
    backgroundColor: "rgba(29, 97, 231, 0.25)",
    borderColor: "rgba(29, 97, 231, 0.55)",
  },
  filterChipText: {
    color: "#cbd4f1",
    fontSize: 12,
    fontWeight: "700",
  },
  filterChipTextActive: {
    color: "#f6f8ff",
  },
  statsRow: {
    gap: 10,
    paddingBottom: 18,
    paddingRight: 2,
  },
  statCard: {
    width: 130,
    borderRadius: 16,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 5,
  },
  statIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29, 97, 231, 0.26)",
  },
  statLabel: {
    color: "#9fb0d6",
    fontSize: 11,
  },
  statValue: {
    color: "#f6f8ff",
    fontSize: 20,
    fontWeight: "800",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(181,49,79,0.22)",
    borderWidth: 1,
    borderColor: "rgba(181,49,79,0.42)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    color: "#ffd2d8",
    fontSize: 13,
    flex: 1,
  },
  retryText: {
    color: "#7ba4ff",
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionNote: {
    color: "#7f8aa8",
    fontSize: 12,
  },
  userList: {
    gap: 12,
  },
  userCard: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 10,
  },
  userTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  userIdentity: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarFill: {
    ...StyleSheet.absoluteFillObject,
  },
  avatarText: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "800",
  },
  userTextCol: {
    flex: 1,
    gap: 2,
  },
  userName: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "700",
  },
  userEmail: {
    color: "#9fb0d6",
    fontSize: 12,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: "rgba(30,180,114,0.22)",
    borderWidth: 1,
    borderColor: "rgba(30,180,114,0.38)",
  },
  statusBadgeFlagged: {
    backgroundColor: "rgba(181,49,79,0.22)",
    borderColor: "rgba(181,49,79,0.42)",
  },
  statusBadgePending: {
    backgroundColor: "rgba(223,177,41,0.2)",
    borderColor: "rgba(223,177,41,0.38)",
  },
  statusText: {
    color: "#f6f8ff",
    fontSize: 11,
    fontWeight: "800",
  },
  userMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    color: "#cbd4f1",
    fontSize: 12,
  },
  userBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  userActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconOnlyAction: {
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
  },
  iconActionDisabled: {
    opacity: 0.4,
  },
});
