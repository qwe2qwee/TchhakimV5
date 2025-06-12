import React from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";

type SavedForm = {
  id: string;
  name: string;
  date: string;
};

type SavedFormsModalProps = {
  visible: boolean;
  onClose: () => void;
  forms: SavedForm[];
};

const SavedFormsModal: React.FC<SavedFormsModalProps> = ({
  visible,
  onClose,
  forms,
}) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent
    onRequestClose={onClose}
  >
    <View
      style={{
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.3)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          backgroundColor: "white",
          borderRadius: 12,
          padding: 20,
          width: "80%",
          maxHeight: "60%",
        }}
      >
        <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 12 }}>
          Saved Forms
        </Text>
        <FlatList
          data={forms}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingVertical: 8 }}>
              <Text>
                {item.name} - {item.date}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text>No saved forms.</Text>}
        />
        <Pressable
          style={{
            marginTop: 16,
            backgroundColor: "#10B981",
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
          }}
          onPress={onClose}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>Close</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

export default SavedFormsModal;
