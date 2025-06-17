import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ReusableModalDP from "./ReusableModalDP";

// Mock icons - replace with your actual icon imports
const mockIcons = {
  close: { uri: "https://via.placeholder.com/24x24/000000/FFFFFF?text=X" },
  report: { uri: "https://via.placeholder.com/24x24/FF0000/FFFFFF?text=!" },
  banUser: { uri: "https://via.placeholder.com/24x24/FFA500/FFFFFF?text=B" },
  bin: { uri: "https://via.placeholder.com/24x24/FF0000/FFFFFF?text=D" },
  edit: { uri: "https://via.placeholder.com/24x24/0000FF/FFFFFF?text=E" },
  share: { uri: "https://via.placeholder.com/24x24/00FF00/FFFFFF?text=S" },
};

const ModalUsageDemo: React.FC = () => {
  // Modal visibility states
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);

  // Mock user data
  const currentUserId = "user123";
  const productOwnerId = "owner456";
  const messageOwnerId = "user789";
  const language: "ar" | "en" | "fr" = "en"; // Explicit type annotation

  // Demo functions for actions
  const handleReport = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        Alert.alert("Success", "Content reported successfully");
        resolve();
      }, 1500);
    });
  };

  const handleDelete = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        Alert.alert("Success", "Content deleted successfully");
        resolve();
      }, 1000);
    });
  };

  const handleBanUser = async (): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate occasional failure
        if (Math.random() > 0.8) {
          reject(new Error("Failed to ban user"));
        } else {
          Alert.alert("Success", "User banned successfully");
          resolve();
        }
      }, 2000);
    });
  };

  const handleEdit = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        Alert.alert("Success", "Edit mode activated");
        resolve();
      }, 800);
    });
  };

  const handleShare = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        Alert.alert("Success", "Content shared successfully");
        resolve();
      }, 1200);
    });
  };

  // SCENARIO 1: Message Actions Modal
  // User can report, delete (if owner), or ban (if product owner)
  const messageActions = [
    {
      key: "Report",
      onPress: handleReport,
      label: {
        ar: "الإبلاغ عن المحتوى",
        en: "Report Content",
        fr: "Signaler le contenu",
      },
      variant: "danger" as const,
    },
    {
      key: "Delete",
      onPress: handleDelete,
      label: {
        ar: "حذف الرسالة",
        en: "Delete Message",
        fr: "Supprimer le message",
      },
      variant: "danger" as const,
    },
    {
      key: "BanUser",
      onPress: handleBanUser,
      label: {
        ar: "حظر المستخدم",
        en: "Ban User",
        fr: "Bannir l'utilisateur",
      },
      variant: "warning" as const,
    },
  ];

  // SCENARIO 2: Product Actions Modal
  // Different user roles will see different actions
  const productActions = [
    {
      key: "Report",
      onPress: handleReport,
      label: {
        ar: "الإبلاغ عن المنتج",
        en: "Report Product",
        fr: "Signaler le produit",
      },
      variant: "danger" as const,
    },
    {
      key: "Share",
      onPress: handleShare,
      label: {
        ar: "مشاركة المنتج",
        en: "Share Product",
        fr: "Partager le produit",
      },
      icon: mockIcons.share,
    },
  ];

  // SCENARIO 3: Custom Actions Modal with Title
  const customActions = [
    {
      key: "Edit",
      onPress: handleEdit,
      label: {
        ar: "تعديل",
        en: "Edit",
        fr: "Modifier",
      },
      icon: mockIcons.edit,
    },
    {
      key: "Delete",
      onPress: handleDelete,
      label: {
        ar: "حذف",
        en: "Delete",
        fr: "Supprimer",
      },
      variant: "danger" as const,
    },
    {
      key: "Share",
      onPress: handleShare,
      label: {
        ar: "مشاركة",
        en: "Share",
        fr: "Partager",
      },
      icon: mockIcons.share,
    },
  ];

  const modalTitle = {
    ar: "خيارات إضافية",
    en: "Additional Options",
    fr: "Options supplémentaires",
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ReusableModalDP Demo</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current User Context:</Text>
        <Text style={styles.info}>Current User ID: {currentUserId}</Text>
        <Text style={styles.info}>Product Owner ID: {productOwnerId}</Text>
        <Text style={styles.info}>Message Owner ID: {messageOwnerId}</Text>
        <Text style={styles.info}>Language: {language}</Text>
      </View>

      <View style={styles.buttonContainer}>
        {/* DEMO 1: Message Actions */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => setShowMessageModal(true)}
        >
          <Text style={styles.buttonText}>Show Message Actions</Text>
          <Text style={styles.buttonSubtext}>
            (Report, Delete if owner, Ban if product owner)
          </Text>
        </TouchableOpacity>

        {/* DEMO 2: Product Actions */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => setShowProductModal(true)}
        >
          <Text style={styles.buttonText}>Show Product Actions</Text>
          <Text style={styles.buttonSubtext}>
            (Report, Share - different user context)
          </Text>
        </TouchableOpacity>

        {/* DEMO 3: Custom Actions with Title */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => setShowCustomModal(true)}
        >
          <Text style={styles.buttonText}>Show Custom Actions</Text>
          <Text style={styles.buttonSubtext}>
            (With title, custom icons, all actions visible)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Message Actions Modal */}
      <ReusableModalDP
        isVisible={showMessageModal}
        onClose={() => setShowMessageModal(false)}
        actions={messageActions}
        currentUserId={currentUserId}
        productOwnerId={productOwnerId}
        messageOwnerId={messageOwnerId}
        language={language}
      />

      {/* Product Actions Modal */}
      <ReusableModalDP
        isVisible={showProductModal}
        onClose={() => setShowProductModal(false)}
        actions={productActions}
        currentUserId={currentUserId}
        productOwnerId="differentOwner" // Different owner so ban won't show
        messageOwnerId="differentMessageOwner" // Different owner so delete won't show
        language={language}
        backdropOpacity={0.7}
      />

      {/* Custom Actions Modal with Title */}
      <ReusableModalDP
        isVisible={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        actions={customActions}
        currentUserId={currentUserId}
        productOwnerId={currentUserId} // Same as current user
        messageOwnerId={currentUserId} // Same as current user
        language={language}
        title={modalTitle}
        backdropOpacity={0.3}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  section: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: "#333",
  },
  info: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  buttonContainer: {
    flex: 1,
  },
  demoButton: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  buttonSubtext: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
});

export default ModalUsageDemo;
